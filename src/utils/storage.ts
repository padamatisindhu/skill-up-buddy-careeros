import type {
  CareerMatch,
  CareerOSState,
  CareerRoadmap,
  ChatMessage,
  ProjectItem,
  SkillItem,
  StudentProfile,
  StudentYear,
  WeeklyGoal,
} from '../types.ts';

export const STORAGE_KEY = 'skillup_buddy_state_v1';

const VALID_YEARS: StudentYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
];

export const DEFAULT_PROFILE: StudentProfile = {
  name: 'Ananya Sharma',
  branch: 'Computer Science & Engineering',
  year: '1st Year',
  careerGoal: 'AI & Machine Learning Engineer',
  interests: ['Generative AI', 'Backend Systems', 'Problem Solving'],
  skills: ['Python Basics', 'HTML & CSS', 'Git & GitHub'],
  weeklyHours: 10,
  updatedAt: new Date().toISOString(),
};

export function createInitialState(): CareerOSState {
  return {
    profile: { ...DEFAULT_PROFILE, updatedAt: new Date().toISOString() },
    careerMatches: [],
    discoveryUpdatedAt: null,
    roadmap: null,
    skills: [],
    skillsUpdatedAt: null,
    projects: [],
    projectsUpdatedAt: null,
    weeklyGoals: [],
    chatHistory: [],
  };
}

export function normalizeState(rawInput: unknown): CareerOSState {
  const base = createInitialState();
  if (!rawInput || typeof rawInput !== 'object') {
    return base;
  }

  const parsed = rawInput as Partial<CareerOSState>;
  const rawProfile = parsed.profile as Partial<StudentProfile> | undefined;

  const yearCandidate = rawProfile?.year;
  const validYear: StudentYear =
    typeof yearCandidate === 'string' && VALID_YEARS.includes(yearCandidate as StudentYear)
      ? (yearCandidate as StudentYear)
      : base.profile.year;

  const profile: StudentProfile = {
    name:
      typeof rawProfile?.name === 'string' && rawProfile.name.trim()
        ? rawProfile.name.trim()
        : base.profile.name,
    branch:
      typeof rawProfile?.branch === 'string' && rawProfile.branch.trim()
        ? rawProfile.branch.trim()
        : base.profile.branch,
    year: validYear,
    careerGoal:
      typeof rawProfile?.careerGoal === 'string' && rawProfile.careerGoal.trim()
        ? rawProfile.careerGoal.trim()
        : base.profile.careerGoal,
    interests: Array.isArray(rawProfile?.interests)
      ? rawProfile.interests.filter((x): x is string => typeof x === 'string')
      : base.profile.interests,
    skills: Array.isArray(rawProfile?.skills)
      ? rawProfile.skills.filter((x): x is string => typeof x === 'string')
      : base.profile.skills,
    weeklyHours:
      typeof rawProfile?.weeklyHours === 'number' &&
      Number.isFinite(rawProfile.weeklyHours) &&
      rawProfile.weeklyHours > 0
        ? rawProfile.weeklyHours
        : base.profile.weeklyHours,
    updatedAt:
      typeof rawProfile?.updatedAt === 'string'
        ? rawProfile.updatedAt
        : base.profile.updatedAt,
  };

  const careerMatches: CareerMatch[] = Array.isArray(parsed.careerMatches)
    ? parsed.careerMatches
        .filter((c): c is CareerMatch => Boolean(c) && typeof c === 'object')
        .map((c, idx) => ({
          id: typeof c.id === 'string' ? c.id : `career-${idx}`,
          title: typeof c.title === 'string' ? c.title : 'Career Path',
          summary: typeof c.summary === 'string' ? c.summary : '',
          whyItMatches: typeof c.whyItMatches === 'string' ? c.whyItMatches : '',
          requiredSkills: Array.isArray(c.requiredSkills) ? c.requiredSkills : [],
          entryRoles: Array.isArray(c.entryRoles) ? c.entryRoles : [],
          growthOutlook: typeof c.growthOutlook === 'string' ? c.growthOutlook : '',
        }))
    : [];

  let roadmap: CareerRoadmap | null = null;
  if (parsed.roadmap && typeof parsed.roadmap === 'object' && Array.isArray(parsed.roadmap.months)) {
    roadmap = {
      careerGoal:
        typeof parsed.roadmap.careerGoal === 'string'
          ? parsed.roadmap.careerGoal
          : profile.careerGoal,
      generatedAt:
        typeof parsed.roadmap.generatedAt === 'string'
          ? parsed.roadmap.generatedAt
          : new Date().toISOString(),
      overview: typeof parsed.roadmap.overview === 'string' ? parsed.roadmap.overview : '',
      months: parsed.roadmap.months
        .filter((m) => Boolean(m) && typeof m === 'object')
        .map((m, mIdx) => ({
          monthNumber: typeof m.monthNumber === 'number' ? m.monthNumber : mIdx + 1,
          title: typeof m.title === 'string' ? m.title : `Month ${mIdx + 1}`,
          milestoneOutcome: typeof m.milestoneOutcome === 'string' ? m.milestoneOutcome : '',
          focusArea: typeof m.focusArea === 'string' ? m.focusArea : 'Core Foundations',
          tasks: Array.isArray(m.tasks)
            ? m.tasks
                .filter((t) => Boolean(t) && typeof t === 'object')
                .map((t, tIdx) => ({
                  id: typeof t.id === 'string' ? t.id : `task-${mIdx}-${tIdx}`,
                  weekLabel: typeof t.weekLabel === 'string' ? t.weekLabel : `Week ${tIdx + 1}`,
                  title: typeof t.title === 'string' ? t.title : 'Learning Task',
                  description: typeof t.description === 'string' ? t.description : '',
                  estimatedHours:
                    typeof t.estimatedHours === 'number' && Number.isFinite(t.estimatedHours)
                      ? t.estimatedHours
                      : 4,
                  completed: Boolean(t.completed),
                  completedAt: typeof t.completedAt === 'string' ? t.completedAt : undefined,
                }))
            : [],
        })),
    };
  }

  const skills: SkillItem[] = Array.isArray(parsed.skills)
    ? parsed.skills
        .filter((s): s is SkillItem => Boolean(s) && typeof s === 'object')
        .map((s, idx) => ({
          id: typeof s.id === 'string' ? s.id : `skill-${idx}`,
          name: typeof s.name === 'string' ? s.name : 'Skill',
          category: typeof s.category === 'string' ? s.category : 'Technical',
          level:
            s.level === 'Beginner' || s.level === 'Intermediate' || s.level === 'Advanced'
              ? s.level
              : 'Beginner',
          reason: typeof s.reason === 'string' ? s.reason : '',
          resources: Array.isArray(s.resources) ? s.resources : [],
          status:
            s.status === 'not_started' || s.status === 'learning' || s.status === 'mastered'
              ? s.status
              : 'not_started',
        }))
    : [];

  const projects: ProjectItem[] = Array.isArray(parsed.projects)
    ? parsed.projects
        .filter((p): p is ProjectItem => Boolean(p) && typeof p === 'object')
        .map((p, idx) => ({
          id: typeof p.id === 'string' ? p.id : `proj-${idx}`,
          title: typeof p.title === 'string' ? p.title : 'Project',
          description: typeof p.description === 'string' ? p.description : '',
          difficulty:
            p.difficulty === 'Beginner' ||
            p.difficulty === 'Intermediate' ||
            p.difficulty === 'Advanced'
              ? p.difficulty
              : 'Beginner',
          firstYearFriendly: Boolean(p.firstYearFriendly),
          technologies: Array.isArray(p.technologies) ? p.technologies : [],
          deliverables: Array.isArray(p.deliverables) ? p.deliverables : [],
          estimatedDuration:
            typeof p.estimatedDuration === 'string' ? p.estimatedDuration : '2 weeks',
          status:
            p.status === 'recommended' || p.status === 'in_progress' || p.status === 'completed'
              ? p.status
              : 'recommended',
          completedAt: typeof p.completedAt === 'string' ? p.completedAt : undefined,
        }))
    : [];

  const weeklyGoals: WeeklyGoal[] = Array.isArray(parsed.weeklyGoals)
    ? parsed.weeklyGoals.filter((g): g is WeeklyGoal => Boolean(g) && typeof g === 'object')
    : [];

  const chatHistory: ChatMessage[] = Array.isArray(parsed.chatHistory)
    ? parsed.chatHistory.filter((m): m is ChatMessage => Boolean(m) && typeof m === 'object')
    : [];

  return {
    profile,
    careerMatches,
    discoveryUpdatedAt:
      typeof parsed.discoveryUpdatedAt === 'string' ? parsed.discoveryUpdatedAt : null,
    roadmap,
    skills,
    skillsUpdatedAt: typeof parsed.skillsUpdatedAt === 'string' ? parsed.skillsUpdatedAt : null,
    projects,
    projectsUpdatedAt:
      typeof parsed.projectsUpdatedAt === 'string' ? parsed.projectsUpdatedAt : null,
    weeklyGoals,
    chatHistory,
  };
}

export function loadState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export function saveState(state: CareerOSState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface ProgressStats {
  totalTasks: number;
  completedTasks: number;
  roadmapPercent: number;
  totalSkills: number;
  masteredSkills: number;
  learningSkills: number;
  skillsPercent: number;
  totalProjects: number;
  completedProjects: number;
  inProgressProjects: number;
  projectsPercent: number;
  totalGoals: number;
  completedGoals: number;
  goalsPercent: number;
  overallScorePercent: number;
}

export function computeProgressStats(state: CareerOSState): ProgressStats {
  const months = Array.isArray(state?.roadmap?.months) ? state.roadmap.months : [];
  const allTasks = months.flatMap((m) => (Array.isArray(m?.tasks) ? m.tasks : []));
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => Boolean(t?.completed)).length;
  const roadmapPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const skills = Array.isArray(state?.skills) ? state.skills : [];
  const totalSkills = skills.length;
  const masteredSkills = skills.filter((s) => s?.status === 'mastered').length;
  const learningSkills = skills.filter((s) => s?.status === 'learning').length;
  const skillsPercent =
    totalSkills > 0
      ? Math.round(((masteredSkills + learningSkills * 0.5) / totalSkills) * 100)
      : 0;

  const projects = Array.isArray(state?.projects) ? state.projects : [];
  const totalProjects = projects.length;
  const completedProjects = projects.filter((p) => p?.status === 'completed').length;
  const inProgressProjects = projects.filter((p) => p?.status === 'in_progress').length;
  const projectsPercent =
    totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;

  const weeklyGoals = Array.isArray(state?.weeklyGoals) ? state.weeklyGoals : [];
  const totalGoals = weeklyGoals.length;
  const completedGoals = weeklyGoals.filter((g) => Boolean(g?.completed)).length;
  const goalsPercent = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

  const activeBuckets: number[] = [];
  if (totalTasks > 0) activeBuckets.push(roadmapPercent);
  if (totalSkills > 0) activeBuckets.push(skillsPercent);
  if (totalProjects > 0) activeBuckets.push(projectsPercent);
  if (totalGoals > 0) activeBuckets.push(goalsPercent);

  const overallScorePercent =
    activeBuckets.length > 0
      ? Math.round(activeBuckets.reduce((acc, v) => acc + v, 0) / activeBuckets.length)
      : 0;

  return {
    totalTasks,
    completedTasks,
    roadmapPercent,
    totalSkills,
    masteredSkills,
    learningSkills,
    skillsPercent,
    totalProjects,
    completedProjects,
    inProgressProjects,
    projectsPercent,
    totalGoals,
    completedGoals,
    goalsPercent,
    overallScorePercent,
  };
}
