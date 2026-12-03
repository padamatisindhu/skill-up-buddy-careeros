import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CareerMatch,
  CareerRoadmap,
  ProjectItem,
  SkillItem,
  StudentProfile,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_ID = 'gemini-4-hydrogen';
const FALLBACK_MODEL_ID = 'gemini-3.1-flash-lite';

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new ApiError(
      503,
      'Gemini API key is not configured. Please add GEMINI_API_KEY in the Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeHttpUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Fallback to verified learning hub if invalid URL
  }
  return 'https://www.freecodecamp.org/learn';
}

const VERIFIED_PLATFORM_FALLBACKS: Array<{ match: RegExp; url: string }> = [
  { match: /freecodecamp/i, url: 'https://www.freecodecamp.org/learn' },
  { match: /mdn|mozilla/i, url: 'https://developer.mozilla.org/en-US/docs/Learn' },
  { match: /python/i, url: 'https://docs.python.org/3/tutorial/' },
  { match: /cs50|harvard/i, url: 'https://cs50.harvard.edu/x/' },
  { match: /kaggle/i, url: 'https://www.kaggle.com/learn' },
  { match: /roadmap\.sh/i, url: 'https://roadmap.sh/' },
  { match: /react/i, url: 'https://react.dev/learn' },
  { match: /typescript/i, url: 'https://www.typescriptlang.org/docs/' },
  { match: /pytorch/i, url: 'https://pytorch.org/tutorials/' },
  { match: /scikit|sklearn/i, url: 'https://scikit-learn.org/stable/user_guide.html' },
  { match: /huggingface|hugging face/i, url: 'https://huggingface.co/learn' },
  { match: /fast\.ai|fastai/i, url: 'https://course.fast.ai/' },
  { match: /git|github/i, url: 'https://docs.github.com/en/get-started' },
  { match: /sql/i, url: 'https://sqlbolt.com/' },
  { match: /mit|ocw/i, url: 'https://missing.csail.mit.edu/' },
  { match: /javascript\.info/i, url: 'https://javascript.info/' },
  { match: /web\.dev/i, url: 'https://web.dev/learn' },
  { match: /node/i, url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs' },
  { match: /tailwind/i, url: 'https://tailwindcss.com/docs' },
  { match: /neetcode/i, url: 'https://neetcode.io/roadmap' },
];

function getPlatformFallbackUrl(platform: string, title: string): string {
  const combined = `${platform} ${title}`;
  for (const entry of VERIFIED_PLATFORM_FALLBACKS) {
    if (entry.match.test(combined)) {
      return entry.url;
    }
  }
  return 'https://www.freecodecamp.org/learn';
}

async function verifyResourceUrl(rawUrl: string, platform: string, title: string): Promise<string> {
  const cleaned = sanitizeHttpUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1600);
  try {
    const resp = await fetch(cleaned, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
    });
    if (resp.ok || resp.status === 403 || resp.status === 405) {
      // 403/405 often means bot-protected live site (e.g. Cloudflare) rather than 404
      return cleaned;
    }
    if (resp.status >= 404) {
      return getPlatformFallbackUrl(platform, title);
    }
    return cleaned;
  } catch {
    return getPlatformFallbackUrl(platform, title);
  } finally {
    clearTimeout(timer);
  }
}

function validateProfile(input: unknown): StudentProfile {
  if (!input || typeof input !== 'object') {
    throw new ApiError(400, 'Student profile payload is required.');
  }
  const raw = input as Record<string, unknown>;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const branch = typeof raw.branch === 'string' ? raw.branch.trim() : '';
  const year = typeof raw.year === 'string' ? raw.year.trim() : '';
  const careerGoal = typeof raw.careerGoal === 'string' ? raw.careerGoal.trim() : '';
  const weeklyHours = typeof raw.weeklyHours === 'number' && Number.isFinite(raw.weeklyHours)
    ? Math.max(1, Math.min(80, Math.round(raw.weeklyHours)))
    : 10;

  if (!name || name.length > 100) {
    throw new ApiError(400, 'Please provide a valid student name (1-100 characters).');
  }
  if (!branch || branch.length > 120) {
    throw new ApiError(400, 'Please provide a valid academic branch or major.');
  }
  const validYears = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'];
  if (!validYears.includes(year)) {
    throw new ApiError(400, 'Please select a valid academic year.');
  }
  if (!careerGoal || careerGoal.length > 160) {
    throw new ApiError(400, 'Please specify a target career goal (1-160 characters).');
  }

  const normalizeTags = (val: unknown): string[] => {
    if (!Array.isArray(val)) return [];
    return val
      .filter((item): item is string => typeof item === 'string')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 60)
      .slice(0, 20);
  };

  return {
    name,
    branch,
    year: year as StudentProfile['year'],
    careerGoal,
    interests: normalizeTags(raw.interests),
    skills: normalizeTags(raw.skills),
    weeklyHours,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

function formatProfileContext(profile: StudentProfile): string {
  return [
    `Student Name: ${profile.name}`,
    `Academic Branch / Major: ${profile.branch}`,
    `Current Year of Study: ${profile.year}`,
    `Target Career Goal: ${profile.careerGoal}`,
    `Weekly Study Availability: ${profile.weeklyHours} hours/week`,
    `Interests: ${profile.interests.length > 0 ? profile.interests.join(', ') : 'Not specified yet'}`,
    `Current Skills: ${profile.skills.length > 0 ? profile.skills.join(', ') : 'Beginner / exploring'}`,
  ].join('\n');
}

async function withRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        status === 503 ||
        status === 429 ||
        msg.includes('503') ||
        msg.includes('429') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('ECONNRESET');
      if (!isTransient || attempt === retries) {
        break;
      }
      await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function runWithModelFallback<T>(
  runner: (model: string, isFallback: boolean) => Promise<T>
): Promise<T> {
  try {
    return await withRetry(() => runner(MODEL_ID, false), 1);
  } catch (primaryErr) {
    const status = (primaryErr as { status?: number })?.status;
    const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
    const shouldFallback =
      status === 429 ||
      status === 503 ||
      msg.includes('429') ||
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.includes('503') ||
      msg.includes('UNAVAILABLE');
    if (!shouldFallback) {
      throw primaryErr;
    }
    try {
      return await runner(FALLBACK_MODEL_ID, true);
    } catch {
      // Preserve the primary model's accurate error (e.g. 429 quota) if fallback also fails
      throw primaryErr;
    }
  }
}

function handleGeminiError(res: Response, error: unknown): void {
  if (error instanceof ApiError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  const status = (error as { status?: number })?.status;
  const message = error instanceof Error ? error.message : 'Unexpected server error';
  if (
    status === 403 ||
    message.includes('API_KEY_INVALID') ||
    message.includes('PERMISSION_DENIED') ||
    message.includes('403')
  ) {
    res.status(403).json({
      error: 'Gemini API key is invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  if (status === 429 || message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    res.status(429).json({
      error: 'AI request quota reached temporarily. Please wait a moment and try again, or check your Gemini API key quota in Settings > Secrets.',
    });
    return;
  }
  if (status === 404 || message.includes('NOT_FOUND') || message.includes('404')) {
    res.status(502).json({
      error: 'Configured Gemini model is currently unavailable for this API key. Please check Settings > Secrets or retry.',
    });
    return;
  }
  console.error('[Gemini API Error]', status ?? '', message);
  res.status(500).json({
    error: 'Unable to complete AI generation right now. Please try again.',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // 1. Career Discovery: Recommend 3 tailored career paths
  app.post('/api/ai/career-discovery', async (req: Request, res: Response) => {
    try {
      const profile = validateProfile(req.body?.profile);
      const preferences =
        typeof req.body?.preferences === 'string'
          ? req.body.preferences.trim().slice(0, 500)
          : '';

      const ai = getAiClient();
      const prompt = [
        'Analyze this university student profile and recommend exactly 3 distinct, realistic, high-growth career paths tailored to their education, year, interests, and current skills.',
        '',
        formatProfileContext(profile),
        preferences ? `Additional Career Preferences: ${preferences}` : '',
        '',
        'For each career path:',
        '- Explain concretely why it fits this student (referencing their branch, academic year, skills, and interests).',
        '- List 5 to 7 specific required technical and foundational skills.',
        '- List 2 to 3 typical entry-level roles or internship titles.',
        '- Provide a concise, grounded market & growth outlook.',
      ].join('\n');

      const response = await runWithModelFallback((model, isFallback) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: isFallback ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            systemInstruction:
              'You are a senior university career strategist and industry engineering mentor. Give practical, specific, honest career recommendations grounded in real technical hiring criteria.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      summary: { type: Type.STRING },
                      whyItMatches: { type: Type.STRING },
                      requiredSkills: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      entryRoles: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      growthOutlook: { type: Type.STRING },
                    },
                    required: [
                      'title',
                      'summary',
                      'whyItMatches',
                      'requiredSkills',
                      'entryRoles',
                      'growthOutlook',
                    ],
                  },
                },
              },
              required: ['careers'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{"careers":[]}').trim()) as {
        careers?: Array<Omit<CareerMatch, 'id'>>;
      };

      const careers: CareerMatch[] = (parsed.careers ?? []).slice(0, 3).map((c, idx) => ({
        id: `career-${Date.now()}-${idx}`,
        title: c.title || 'Technology Specialist',
        summary: c.summary || '',
        whyItMatches: c.whyItMatches || '',
        requiredSkills: Array.isArray(c.requiredSkills) ? c.requiredSkills.slice(0, 8) : [],
        entryRoles: Array.isArray(c.entryRoles) ? c.entryRoles.slice(0, 4) : [],
        growthOutlook: c.growthOutlook || '',
      }));

      if (careers.length === 0) {
        throw new ApiError(502, 'AI returned an empty career analysis. Please try again.');
      }

      res.json({ careers, generatedAt: new Date().toISOString() });
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  // 2. AI Career Roadmap: Personalized 6-month roadmap with monthly milestones & weekly tasks
  app.post('/api/ai/roadmap', async (req: Request, res: Response) => {
    try {
      const profile = validateProfile(req.body?.profile);
      const ai = getAiClient();

      const prompt = [
        'Create a personalized 6-month career preparation roadmap for this student.',
        '',
        formatProfileContext(profile),
        '',
        'Requirements:',
        '- Structure into exactly 6 sequential months (Month 1 to Month 6).',
        '- Respect the student’s current academic year and weekly study hours so tasks are realistic.',
        '- Include beginner-friendly learning activities (clear hands-on exercises, mini-builds, and foundational practice) especially in the early months.',
        '- Each month must have a clear milestone title, focusArea, concrete milestoneOutcome, and exactly 4 actionable weekly learning tasks (Week 1 through Week 4).',
        '- Tasks must specify concrete topics, exercises, or mini-deliverables—never vague advice.',
      ].join('\n');

      const response = await runWithModelFallback((model, isFallback) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: isFallback ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            systemInstruction:
              'You are an expert technical curriculum architect designing realistic, progressive 6-month roadmaps for college students aiming for top internships and placements.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overview: { type: Type.STRING },
                months: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      monthNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      focusArea: { type: Type.STRING },
                      milestoneOutcome: { type: Type.STRING },
                      tasks: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            weekLabel: { type: Type.STRING },
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                            estimatedHours: { type: Type.INTEGER },
                          },
                          required: ['weekLabel', 'title', 'description', 'estimatedHours'],
                        },
                      },
                    },
                    required: ['monthNumber', 'title', 'focusArea', 'milestoneOutcome', 'tasks'],
                  },
                },
              },
              required: ['overview', 'months'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        overview?: string;
        months?: Array<{
          monthNumber: number;
          title: string;
          focusArea: string;
          milestoneOutcome: string;
          tasks: Array<{
            weekLabel: string;
            title: string;
            description: string;
            estimatedHours: number;
          }>;
        }>;
      };

      const months = (parsed.months ?? []).slice(0, 6).map((m, mIdx) => ({
        monthNumber: m.monthNumber || mIdx + 1,
        title: m.title || `Month ${mIdx + 1}`,
        focusArea: m.focusArea || 'Core Foundations',
        milestoneOutcome: m.milestoneOutcome || '',
        tasks: (m.tasks ?? []).slice(0, 5).map((t, tIdx) => ({
          id: `task-m${mIdx + 1}-w${tIdx + 1}-${Date.now()}`,
          weekLabel: t.weekLabel || `Week ${tIdx + 1}`,
          title: t.title || 'Weekly Milestone Task',
          description: t.description || '',
          estimatedHours: Math.max(1, Math.min(40, Math.round(t.estimatedHours || 4))),
          completed: false,
        })),
      }));

      if (months.length === 0) {
        throw new ApiError(502, 'AI returned an incomplete roadmap. Please try again.');
      }

      const roadmap: CareerRoadmap = {
        careerGoal: profile.careerGoal,
        generatedAt: new Date().toISOString(),
        overview: parsed.overview || `A 6-month structured plan toward ${profile.careerGoal}.`,
        months,
      };

      res.json({ roadmap });
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  // 3. Skill Development: Recommend languages/skills grouped by Beginner, Intermediate, Advanced + free resources
  app.post('/api/ai/skills', async (req: Request, res: Response) => {
    try {
      const profile = validateProfile(req.body?.profile);
      const ai = getAiClient();

      const prompt = [
        'Recommend 9 essential technical and professional skills (programming languages, frameworks, core CS, and career/communication skills) for this student to reach their career goal.',
        '',
        formatProfileContext(profile),
        '',
        'Requirements:',
        '- Provide exactly 3 Beginner skills, 3 Intermediate skills, and 3 Advanced skills.',
        '- Include programming languages, frameworks/tools, AND at least 2 professional skills (such as technical writing, Git collaboration/code reviews, or structured problem-solving communication).',
        '- For each skill, explain why it matters for their goal and include 2 completely FREE, reputable learning resources (e.g. freeCodeCamp, MDN Web Docs, docs.python.org, CS50, Kaggle Learn, roadmap.sh, react.dev, pytorch.org, huggingface.co/learn, missing.csail.mit.edu) with accurate top-level https:// URLs.',
      ].join('\n');

      const response = await runWithModelFallback((model, isFallback) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: isFallback ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            systemInstruction:
              'You are a technical mentor recommending structured technical and professional skills and genuinely free, reputable educational resources with accurate https:// URLs.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                skills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      category: { type: Type.STRING },
                      level: { type: Type.STRING },
                      reason: { type: Type.STRING },
                      resources: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            platform: { type: Type.STRING },
                            type: { type: Type.STRING },
                            url: { type: Type.STRING },
                          },
                          required: ['title', 'platform', 'type', 'url'],
                        },
                      },
                    },
                    required: ['name', 'category', 'level', 'reason', 'resources'],
                  },
                },
              },
              required: ['skills'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{"skills":[]}').trim()) as {
        skills?: Array<{
          name: string;
          category: string;
          level: string;
          reason: string;
          resources: Array<{ title: string; platform: string; type: string; url: string }>;
        }>;
      };

      const normalizeLevel = (lvl: string): SkillItem['level'] => {
        const lower = lvl.toLowerCase();
        if (lower.includes('adv')) return 'Advanced';
        if (lower.includes('inter')) return 'Intermediate';
        return 'Beginner';
      };

      const rawSkills = (parsed.skills ?? []).slice(0, 12);
      const skills: SkillItem[] = await Promise.all(
        rawSkills.map(async (s, idx) => {
          const verifiedResources = await Promise.all(
            (s.resources ?? []).slice(0, 3).map(async (r) => {
              const title = r.title || 'Free Learning Guide';
              const platform = r.platform || 'Web Resource';
              return {
                title,
                platform,
                type: r.type || 'Guide',
                url: await verifyResourceUrl(
                  r.url || getPlatformFallbackUrl(platform, title),
                  platform,
                  title
                ),
              };
            })
          );

          return {
            id: `skill-${Date.now()}-${idx}`,
            name: s.name || 'Core Technical Skill',
            category: s.category || 'Technical Skill',
            level: normalizeLevel(s.level || 'Beginner'),
            reason: s.reason || '',
            resources: verifiedResources,
            status: profile.skills.some(
              (existing) => existing.toLowerCase() === (s.name || '').toLowerCase()
            )
              ? 'learning'
              : 'not_started',
          };
        })
      );

      if (skills.length === 0) {
        throw new ApiError(502, 'AI returned an empty skill tree. Please try again.');
      }

      res.json({ skills, generatedAt: new Date().toISOString() });
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  // 4. Project Recommendations: Practical projects tailored to goal & year (including 1st-year beginner projects)
  app.post('/api/ai/projects', async (req: Request, res: Response) => {
    try {
      const profile = validateProfile(req.body?.profile);
      const focusFilter =
        typeof req.body?.focus === 'string' ? req.body.focus.trim().slice(0, 120) : '';

      const ai = getAiClient();
      const prompt = [
        'Recommend 6 practical portfolio projects tailored to this student’s interests, career goal, academic branch, and current year of study.',
        '',
        formatProfileContext(profile),
        focusFilter ? `Requested Focus: ${focusFilter}` : '',
        '',
        'Requirements:',
        '- Include 2 Beginner (firstYearFriendly=true), 2 Intermediate, and 2 Advanced projects (or 3 Beginner firstYearFriendly=true, 2 Intermediate, 1 Advanced if the student is in 1st Year).',
        '- Beginner projects marked firstYearFriendly=true must be specifically designed for first-year college students with clear starter scope and zero heavy prerequisites.',
        '- Connect projects directly to the student’s listed interests and career goal.',
        '- Each project must have a sharp title, detailed practical description, difficulty ("Beginner", "Intermediate", or "Advanced"), boolean firstYearFriendly, 3-6 specific technologies, 3-4 concrete deliverables, and realistic estimatedDuration (e.g. "2 weeks").',
      ].join('\n');

      const response = await runWithModelFallback((model, isFallback) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: isFallback ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            systemInstruction:
              'You are an engineering hiring manager and hackathon mentor who recommends high-signal, resume-worthy student projects with realistic scope.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                projects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      firstYearFriendly: { type: Type.BOOLEAN },
                      technologies: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      deliverables: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      estimatedDuration: { type: Type.STRING },
                    },
                    required: [
                      'title',
                      'description',
                      'difficulty',
                      'firstYearFriendly',
                      'technologies',
                      'deliverables',
                      'estimatedDuration',
                    ],
                  },
                },
              },
              required: ['projects'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{"projects":[]}').trim()) as {
        projects?: Array<{
          title: string;
          description: string;
          difficulty: string;
          firstYearFriendly: boolean;
          technologies: string[];
          deliverables: string[];
          estimatedDuration: string;
        }>;
      };

      const normalizeDiff = (d: string): ProjectItem['difficulty'] => {
        const lower = d.toLowerCase();
        if (lower.includes('adv')) return 'Advanced';
        if (lower.includes('inter')) return 'Intermediate';
        return 'Beginner';
      };

      const projects: ProjectItem[] = (parsed.projects ?? []).slice(0, 8).map((p, idx) => {
        const difficulty = normalizeDiff(p.difficulty || 'Beginner');
        return {
          id: `proj-${Date.now()}-${idx}`,
          title: p.title || 'Portfolio Project',
          description: p.description || '',
          difficulty,
          firstYearFriendly: Boolean(p.firstYearFriendly) || difficulty === 'Beginner',
          technologies: Array.isArray(p.technologies) ? p.technologies.slice(0, 7) : [],
          deliverables: Array.isArray(p.deliverables) ? p.deliverables.slice(0, 5) : [],
          estimatedDuration: p.estimatedDuration || '2-3 weeks',
          status: 'recommended',
        };
      });

      if (projects.length === 0) {
        throw new ApiError(502, 'AI returned no projects. Please try again.');
      }

      res.json({ projects, generatedAt: new Date().toISOString() });
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  // 5. AI Career Assistant: Personalized multi-turn chat using student profile & progress
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const profile = validateProfile(req.body?.profile);
      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      if (!message || message.length > 2000) {
        throw new ApiError(400, 'Please enter a message between 1 and 2000 characters.');
      }

      const progressSummary =
        typeof req.body?.progressSummary === 'string'
          ? req.body.progressSummary.trim().slice(0, 600)
          : '';

      const rawHistory: unknown[] = Array.isArray(req.body?.history) ? req.body.history : [];
      const history = rawHistory
        .filter(
          (item: unknown): item is { role: string; content: string } =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as { role?: unknown }).role === 'string' &&
            typeof (item as { content?: unknown }).content === 'string'
        )
        .slice(-10)
        .map((item: { role: string; content: string }) => ({
          role: item.role === 'assistant' ? ('model' as const) : ('user' as const),
          parts: [{ text: item.content.slice(0, 2000) }],
        }));

      const ai = getAiClient();

      const systemInstruction = [
        'You are Skill-Up Buddy, a dedicated AI Career Companion for university students.',
        'Always personalize your guidance directly to the student below—reference their academic year, branch, current skills, and career goal naturally.',
        '',
        'Student Profile:',
        formatProfileContext(profile),
        progressSummary ? `\nCurrent Learning Progress:\n${progressSummary}` : '',
        '',
        'Guidelines:',
        '- Answer questions about careers, programming, DSA, internships, resumes, hackathons, and campus placements clearly and practically.',
        '- Use structured formatting with concise headings, bullet points, and concrete next actions.',
        '- Keep tone encouraging, grounded, and honest—never invent fake statistics or guaranteed job offers.',
        '- Keep responses focused and actionable (typically 150-350 words unless a detailed study plan is asked).',
      ].join('\n');

      const response = await runWithModelFallback((model, isFallback) => {
        const chat = ai.chats.create({
          model,
          history,
          config: {
            ...(isFallback ? {} : { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }),
            systemInstruction,
          },
        });
        return chat.sendMessage({ message });
      });
      const reply = (response.text ?? '').trim();

      if (!reply) {
        throw new ApiError(502, 'AI assistant returned an empty response. Please try again.');
      }

      res.json({ reply, timestamp: new Date().toISOString() });
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  // 6. Generate Complete AI Career Plan in ONE atomic Gemini call (saves quota & eliminates race conditions)
  app.post('/api/ai/full-plan', async (req: Request, res: Response) => {
    try {
      const profile = validateProfile(req.body?.profile);
      const ai = getAiClient();

      const prompt = [
        'Generate a complete, cohesive CareerOS plan for this university student in one structured JSON response.',
        '',
        formatProfileContext(profile),
        '',
        'Include ALL four sections:',
        '1. careers: Exactly 3 tailored career paths (title, summary, whyItMatches referencing their profile, 5-6 requiredSkills, 2-3 entryRoles, growthOutlook).',
        '2. roadmapOverview & months: A 6-month roadmap (Month 1 to Month 6). Each month has monthNumber, title, focusArea, milestoneOutcome, and 4 actionable weekly learning tasks (Week 1..4) with beginner-friendly activities and estimatedHours.',
        '3. skills: 9 skills (3 Beginner, 3 Intermediate, 3 Advanced) covering both technical and professional skills, each with 2 free learning resources (title, platform, type, accurate top-level https:// url).',
        '4. projects: 6 practical projects aligned with their interests & career goal (at least 2 Beginner projects with firstYearFriendly=true for 1st-year college students, plus Intermediate & Advanced), with technologies, deliverables, and estimatedDuration.',
      ].join('\n');

      const response = await runWithModelFallback((model, isFallback) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            thinkingConfig: {
              thinkingLevel: isFallback ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
            },
            systemInstruction:
              'You are Skill-Up Buddy CareerOS architect. Produce practical, personalized, honest student career plans as clean JSON.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      summary: { type: Type.STRING },
                      whyItMatches: { type: Type.STRING },
                      requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                      entryRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
                      growthOutlook: { type: Type.STRING },
                    },
                    required: [
                      'title',
                      'summary',
                      'whyItMatches',
                      'requiredSkills',
                      'entryRoles',
                      'growthOutlook',
                    ],
                  },
                },
                roadmapOverview: { type: Type.STRING },
                months: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      monthNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      focusArea: { type: Type.STRING },
                      milestoneOutcome: { type: Type.STRING },
                      tasks: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            weekLabel: { type: Type.STRING },
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                            estimatedHours: { type: Type.INTEGER },
                          },
                          required: ['weekLabel', 'title', 'description', 'estimatedHours'],
                        },
                      },
                    },
                    required: ['monthNumber', 'title', 'focusArea', 'milestoneOutcome', 'tasks'],
                  },
                },
                skills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      category: { type: Type.STRING },
                      level: { type: Type.STRING },
                      reason: { type: Type.STRING },
                      resources: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            platform: { type: Type.STRING },
                            type: { type: Type.STRING },
                            url: { type: Type.STRING },
                          },
                          required: ['title', 'platform', 'type', 'url'],
                        },
                      },
                    },
                    required: ['name', 'category', 'level', 'reason', 'resources'],
                  },
                },
                projects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      firstYearFriendly: { type: Type.BOOLEAN },
                      technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                      deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                      estimatedDuration: { type: Type.STRING },
                    },
                    required: [
                      'title',
                      'description',
                      'difficulty',
                      'firstYearFriendly',
                      'technologies',
                      'deliverables',
                      'estimatedDuration',
                    ],
                  },
                },
              },
              required: ['careers', 'roadmapOverview', 'months', 'skills', 'projects'],
            },
          },
        })
      );

      const now = Date.now();
      const generatedAt = new Date(now).toISOString();
      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        careers?: Array<Omit<CareerMatch, 'id'>>;
        roadmapOverview?: string;
        months?: Array<{
          monthNumber: number;
          title: string;
          focusArea: string;
          milestoneOutcome: string;
          tasks: Array<{
            weekLabel: string;
            title: string;
            description: string;
            estimatedHours: number;
          }>;
        }>;
        skills?: Array<{
          name: string;
          category: string;
          level: string;
          reason: string;
          resources: Array<{ title: string; platform: string; type: string; url: string }>;
        }>;
        projects?: Array<{
          title: string;
          description: string;
          difficulty: string;
          firstYearFriendly: boolean;
          technologies: string[];
          deliverables: string[];
          estimatedDuration: string;
        }>;
      };

      const careers: CareerMatch[] = (parsed.careers ?? []).slice(0, 3).map((c, idx) => ({
        id: `career-${now}-${idx}`,
        title: c.title || 'Technology Specialist',
        summary: c.summary || '',
        whyItMatches: c.whyItMatches || '',
        requiredSkills: Array.isArray(c.requiredSkills) ? c.requiredSkills.slice(0, 8) : [],
        entryRoles: Array.isArray(c.entryRoles) ? c.entryRoles.slice(0, 4) : [],
        growthOutlook: c.growthOutlook || '',
      }));

      const months = (parsed.months ?? []).slice(0, 6).map((m, mIdx) => ({
        monthNumber: m.monthNumber || mIdx + 1,
        title: m.title || `Month ${mIdx + 1}`,
        focusArea: m.focusArea || 'Core Foundations',
        milestoneOutcome: m.milestoneOutcome || '',
        tasks: (m.tasks ?? []).slice(0, 5).map((t, tIdx) => ({
          id: `task-m${mIdx + 1}-w${tIdx + 1}-${now}`,
          weekLabel: t.weekLabel || `Week ${tIdx + 1}`,
          title: t.title || 'Weekly Milestone Task',
          description: t.description || '',
          estimatedHours: Math.max(1, Math.min(40, Math.round(t.estimatedHours || 4))),
          completed: false,
        })),
      }));

      const roadmap: CareerRoadmap = {
        careerGoal: profile.careerGoal,
        generatedAt,
        overview: parsed.roadmapOverview || `A 6-month structured plan toward ${profile.careerGoal}.`,
        months,
      };

      const normalizeSkillLevel = (lvl: string): SkillItem['level'] => {
        const lower = lvl.toLowerCase();
        if (lower.includes('adv')) return 'Advanced';
        if (lower.includes('inter')) return 'Intermediate';
        return 'Beginner';
      };

      const skills: SkillItem[] = await Promise.all(
        (parsed.skills ?? []).slice(0, 12).map(async (s, idx) => {
          const verifiedResources = await Promise.all(
            (s.resources ?? []).slice(0, 2).map(async (r) => {
              const title = r.title || 'Free Learning Guide';
              const platform = r.platform || 'Web Resource';
              return {
                title,
                platform,
                type: r.type || 'Guide',
                url: await verifyResourceUrl(
                  r.url || getPlatformFallbackUrl(platform, title),
                  platform,
                  title
                ),
              };
            })
          );
          return {
            id: `skill-${now}-${idx}`,
            name: s.name || 'Core Technical Skill',
            category: s.category || 'Technical Skill',
            level: normalizeSkillLevel(s.level || 'Beginner'),
            reason: s.reason || '',
            resources: verifiedResources,
            status: profile.skills.some(
              (existing) => existing.toLowerCase() === (s.name || '').toLowerCase()
            )
              ? 'learning'
              : 'not_started',
          };
        })
      );

      const normalizeProjectDiff = (d: string): ProjectItem['difficulty'] => {
        const lower = d.toLowerCase();
        if (lower.includes('adv')) return 'Advanced';
        if (lower.includes('inter')) return 'Intermediate';
        return 'Beginner';
      };

      const projects: ProjectItem[] = (parsed.projects ?? []).slice(0, 8).map((p, idx) => {
        const difficulty = normalizeProjectDiff(p.difficulty || 'Beginner');
        return {
          id: `proj-${now}-${idx}`,
          title: p.title || 'Portfolio Project',
          description: p.description || '',
          difficulty,
          firstYearFriendly: Boolean(p.firstYearFriendly) || difficulty === 'Beginner',
          technologies: Array.isArray(p.technologies) ? p.technologies.slice(0, 7) : [],
          deliverables: Array.isArray(p.deliverables) ? p.deliverables.slice(0, 5) : [],
          estimatedDuration: p.estimatedDuration || '2-3 weeks',
          status: 'recommended',
        };
      });

      if (careers.length === 0 || months.length === 0) {
        throw new ApiError(502, 'AI returned an incomplete career plan. Please try again.');
      }

      res.json({ careers, roadmap, skills, projects, generatedAt });
    } catch (error) {
      handleGeminiError(res, error);
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Skill-Up Buddy server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
