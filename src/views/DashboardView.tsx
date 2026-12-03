import React, { useState } from 'react';
import {
  Compass,
  Map,
  Code2,
  FolderGit2,
  MessageSquareText,
  TrendingUp,
  ArrowRight,
  Sparkles,
  UserCog,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import type { CareerOSState, NavSection } from '../types.ts';
import type { ProgressStats } from '../utils/storage.ts';

interface DashboardViewProps {
  state: CareerOSState;
  stats: ProgressStats;
  onNavigate: (section: NavSection) => void;
  onEditProfile: () => void;
  onGenerateFullPlan: () => void;
  isGeneratingFullPlan: boolean;
  fullPlanStatus?: string | null;
  onToggleTask: (monthNumber: number, taskId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  stats,
  onNavigate,
  onEditProfile,
  onGenerateFullPlan,
  isGeneratingFullPlan,
  fullPlanStatus,
  onToggleTask,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const { profile } = state;

  const pendingTasks =
    state.roadmap?.months.flatMap((m) =>
      m.tasks
        .filter((t) => !t.completed)
        .map((t) => ({ ...t, monthNumber: m.monthNumber, monthTitle: m.title }))
    ) ?? [];

  const featureCards: Array<{
    section: NavSection;
    title: string;
    description: string;
    metric: string;
    icon: React.ComponentType<{ className?: string }>;
    accentClass: string;
  }> = [
    {
      section: 'discovery',
      title: 'Career Discovery',
      description: 'AI analysis matching your branch, year, and interests to 3 high-fit paths.',
      metric:
        state.careerMatches.length > 0
          ? `${state.careerMatches.length} career matches ready`
          : 'Not generated yet',
      icon: Compass,
      accentClass: 'bg-blue-50 text-blue-600',
    },
    {
      section: 'roadmap',
      title: '6-Month Roadmap',
      description: 'Monthly milestones and weekly learning tasks tailored to your schedule.',
      metric:
        stats.totalTasks > 0
          ? `${stats.completedTasks}/${stats.totalTasks} tasks completed`
          : 'Not generated yet',
      icon: Map,
      accentClass: 'bg-violet-50 text-violet-600',
    },
    {
      section: 'skills',
      title: 'Skill Development',
      description: 'Beginner to advanced technical tracks paired with free learning resources.',
      metric:
        stats.totalSkills > 0
          ? `${stats.masteredSkills} mastered · ${stats.learningSkills} learning`
          : 'Not generated yet',
      icon: Code2,
      accentClass: 'bg-blue-50 text-blue-600',
    },
    {
      section: 'projects',
      title: 'Project Studio',
      description: 'Practical portfolio builds including beginner-friendly first-year projects.',
      metric:
        stats.totalProjects > 0
          ? `${stats.completedProjects}/${stats.totalProjects} completed`
          : 'Not generated yet',
      icon: FolderGit2,
      accentClass: 'bg-violet-50 text-violet-600',
    },
    {
      section: 'assistant',
      title: 'AI Career Assistant',
      description: 'Ask Gemini anything about internships, coding prep, or campus placements.',
      metric:
        state.chatHistory.length > 0
          ? `${state.chatHistory.length} messages in thread`
          : 'Ready for questions',
      icon: MessageSquareText,
      accentClass: 'bg-blue-50 text-blue-600',
    },
    {
      section: 'progress',
      title: 'Progress Tracker',
      description: 'Manage weekly study goals, completed projects, and unlocked milestones.',
      metric:
        stats.totalGoals > 0
          ? `${stats.completedGoals}/${stats.totalGoals} weekly goals done`
          : 'Add your weekly goals',
      icon: TrendingUp,
      accentClass: 'bg-violet-50 text-violet-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Student Overview Card */}
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50/60 via-white to-violet-50/70 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5 min-w-0">
            {!avatarFailed ? (
              <img
                src="/src/assets/images/avatar_student_profile_1796288712785.jpg"
                alt={`${profile.name} portrait`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-violet-100 text-violet-700 font-display font-bold text-xl flex items-center justify-center shrink-0">
                {profile.name.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <p className="text-xs font-medium text-blue-700">
                {profile.year} · {profile.branch} · {profile.weeklyHours} hrs/week
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Welcome back, {profile.name}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                Target Goal:{' '}
                <span className="font-semibold text-slate-900">{profile.careerGoal}</span>
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span>
                  <strong className="font-medium text-slate-700">Skills:</strong>{' '}
                  {profile.skills.length > 0 ? profile.skills.join(' · ') : 'Exploring fundamentals'}
                </span>
                <span aria-hidden="true" className="text-slate-300">|</span>
                <span>
                  <strong className="font-medium text-slate-700">Interests:</strong>{' '}
                  {profile.interests.length > 0 ? profile.interests.join(' · ') : 'Open to explore'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onEditProfile}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <UserCog className="w-4 h-4 text-slate-500" />
              Edit Profile
            </button>
            <button
              type="button"
              onClick={onGenerateFullPlan}
              disabled={isGeneratingFullPlan}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              {isGeneratingFullPlan ? (fullPlanStatus || 'Generating AI Career Plan...') : 'Generate Complete AI Plan'}
            </button>
          </div>
        </div>

        {/* Career Readiness & Roadmap Summary Strip inside Hero */}
        <div className="mt-6 pt-5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">Overall Career Readiness</p>
              <p className="text-xs text-slate-600 mt-0.5">
                Combined progress across roadmap, skills, projects, and weekly goals
              </p>
            </div>
            <span className="font-display text-2xl font-bold text-blue-700 tabular-nums shrink-0">
              {stats.overallScorePercent}%
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Roadmap Completion Progress</span>
              <span className="font-mono font-semibold text-violet-700 tabular-nums">
                {stats.roadmapPercent}% ({stats.completedTasks}/{stats.totalTasks})
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white border border-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                style={{ width: `${stats.roadmapPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Learning Progress Metrics Row */}
      <section aria-label="Learning Progress Summary">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Learning Progress Overview
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
          >
            View full progress <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Card 1: Roadmap */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Roadmap Tasks</span>
              <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                {stats.roadmapPercent}%
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {stats.completedTasks} / {stats.totalTasks}
            </p>
            <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${stats.roadmapPercent}%` }}
              />
            </div>
          </div>

          {/* Card 2: Skills */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Skills Mastered</span>
              <span className="font-mono text-xs font-semibold text-violet-700 tabular-nums">
                {stats.skillsPercent}%
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {stats.masteredSkills} / {stats.totalSkills}
            </p>
            <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-600 transition-all duration-300"
                style={{ width: `${stats.skillsPercent}%` }}
              />
            </div>
          </div>

          {/* Card 3: Projects */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Projects Completed</span>
              <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                {stats.projectsPercent}%
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {stats.completedProjects} / {stats.totalProjects}
            </p>
            <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${stats.projectsPercent}%` }}
              />
            </div>
          </div>

          {/* Card 4: Weekly Goals */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">Weekly Goals</span>
              <span className="font-mono text-xs font-semibold text-violet-700 tabular-nums">
                {stats.goalsPercent}%
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {stats.completedGoals} / {stats.totalGoals}
            </p>
            <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-600 transition-all duration-300"
                style={{ width: `${stats.goalsPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Navigation & Upcoming Tasks Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Feature Modules */}
        <section className="xl:col-span-2 space-y-4">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Career Companion Modules
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.section}
                  type="button"
                  onClick={() => onNavigate(card.section)}
                  className="group text-left rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.accentClass}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <h4 className="mt-4 font-display text-base font-semibold text-slate-900">
                      {card.title}
                    </h4>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-slate-100 text-xs font-medium text-slate-500 tabular-nums">
                    {card.metric}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Column: Immediate Next Tasks */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Next Up on Your Roadmap
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              Open Roadmap
            </button>
          </div>

          {pendingTasks.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {pendingTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.monthNumber, task.id)}
                    className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors shrink-0"
                    aria-label={`Mark ${task.title} as completed`}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500">
                      Month {task.monthNumber} · {task.weekLabel} · {task.estimatedHours}h
                    </p>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">
                      {task.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {state.roadmap
                  ? 'All roadmap tasks are completed!'
                  : 'Generate your 6-month AI roadmap to unlock personalized weekly action items.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
              >
                Go to AI Roadmap <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
