import type {
  CareerMatch,
  CareerRoadmap,
  ChatMessage,
  ProjectItem,
  SkillItem,
  StudentProfile,
} from '../types.ts';

const AI_REQUEST_TIMEOUT_MS = 60_000;

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errorMsg =
        typeof (data as { error?: unknown }).error === 'string'
          ? (data as { error: string }).error
          : `Request failed with status ${response.status}`;
      throw new Error(errorMsg);
    }
    return data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The AI request timed out. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generateCompleteCareerPlan(profile: StudentProfile): Promise<{
  careers: CareerMatch[];
  roadmap: CareerRoadmap;
  skills: SkillItem[];
  projects: ProjectItem[];
  generatedAt: string;
}> {
  return postJson('/api/ai/full-plan', { profile });
}

export async function generateCareerDiscovery(
  profile: StudentProfile,
  preferences?: string
): Promise<{ careers: CareerMatch[]; generatedAt: string }> {
  return postJson('/api/ai/career-discovery', { profile, preferences });
}

export async function generateCareerRoadmap(
  profile: StudentProfile
): Promise<{ roadmap: CareerRoadmap }> {
  return postJson('/api/ai/roadmap', { profile });
}

export async function generateSkillRecommendations(
  profile: StudentProfile
): Promise<{ skills: SkillItem[]; generatedAt: string }> {
  return postJson('/api/ai/skills', { profile });
}

export async function generateProjectRecommendations(
  profile: StudentProfile,
  focus?: string
): Promise<{ projects: ProjectItem[]; generatedAt: string }> {
  return postJson('/api/ai/projects', { profile, focus });
}

export async function sendAssistantMessage(params: {
  profile: StudentProfile;
  message: string;
  history: ChatMessage[];
  progressSummary: string;
}): Promise<{ reply: string; timestamp: string }> {
  return postJson('/api/ai/chat', {
    profile: params.profile,
    message: params.message,
    history: params.history.map((m) => ({ role: m.role, content: m.content })),
    progressSummary: params.progressSummary,
  });
}
