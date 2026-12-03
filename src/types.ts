export type StudentYear =
  | '1st Year'
  | '2nd Year'
  | '3rd Year'
  | '4th Year'
  | 'Postgraduate';

export interface StudentProfile {
  name: string;
  branch: string;
  year: StudentYear;
  careerGoal: string;
  interests: string[];
  skills: string[];
  weeklyHours: number;
  updatedAt: string;
}

export interface CareerMatch {
  id: string;
  title: string;
  summary: string;
  whyItMatches: string;
  requiredSkills: string[];
  entryRoles: string[];
  growthOutlook: string;
}

export interface RoadmapTask {
  id: string;
  weekLabel: string;
  title: string;
  description: string;
  estimatedHours: number;
  completed: boolean;
  completedAt?: string;
}

export interface RoadmapMonth {
  monthNumber: number;
  title: string;
  milestoneOutcome: string;
  focusArea: string;
  tasks: RoadmapTask[];
}

export interface CareerRoadmap {
  careerGoal: string;
  generatedAt: string;
  overview: string;
  months: RoadmapMonth[];
}

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type SkillStatus = 'not_started' | 'learning' | 'mastered';

export interface SkillResource {
  title: string;
  platform: string;
  type: string;
  url: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: SkillLevel;
  reason: string;
  resources: SkillResource[];
  status: SkillStatus;
}

export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type ProjectStatus = 'recommended' | 'in_progress' | 'completed';

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  difficulty: ProjectDifficulty;
  firstYearFriendly: boolean;
  technologies: string[];
  deliverables: string[];
  estimatedDuration: string;
  status: ProjectStatus;
  completedAt?: string;
}

export type GoalCategory = 'Learning' | 'Project' | 'Practice' | 'Career';

export interface WeeklyGoal {
  id: string;
  title: string;
  category: GoalCategory;
  targetDate: string;
  completed: boolean;
  completedAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface CareerOSState {
  profile: StudentProfile;
  careerMatches: CareerMatch[];
  discoveryUpdatedAt: string | null;
  roadmap: CareerRoadmap | null;
  skills: SkillItem[];
  skillsUpdatedAt: string | null;
  projects: ProjectItem[];
  projectsUpdatedAt: string | null;
  weeklyGoals: WeeklyGoal[];
  chatHistory: ChatMessage[];
}

export type NavSection =
  | 'dashboard'
  | 'discovery'
  | 'roadmap'
  | 'skills'
  | 'projects'
  | 'assistant'
  | 'progress';
