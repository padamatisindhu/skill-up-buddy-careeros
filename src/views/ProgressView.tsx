import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Award,
  FolderGit2,
  CheckSquare,
  Clock,
} from 'lucide-react';
import type { CareerOSState, GoalCategory } from '../types.ts';
import type { ProgressStats } from '../utils/storage.ts';

interface ProgressViewProps {
  state: CareerOSState;
  stats: ProgressStats;
  onAddWeeklyGoal: (title: string, category: GoalCategory, targetDate: string) => void;
  onToggleWeeklyGoal: (goalId: string) => void;
  onDeleteWeeklyGoal: (goalId: string) => void;
  onToggleTask: (monthNumber: number, taskId: string) => void;
}

const CATEGORIES: GoalCategory[] = ['Learning', 'Project', 'Practice', 'Career'];

export const ProgressView: React.FC<ProgressViewProps> = ({
  state,
  stats,
  onAddWeeklyGoal,
  onToggleWeeklyGoal,
  onDeleteWeeklyGoal,
  onToggleTask,
}) => {
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCategory, setGoalCategory] = useState<GoalCategory>('Learning');
  const [targetDate, setTargetDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [historyTab, setHistoryTab] = useState<'pending' | 'completed' | 'projects'>('pending');

  const allRoadmapTasks =
    state.roadmap?.months.flatMap((m) =>
      m.tasks.map((t) => ({ ...t, monthNumber: m.monthNumber }))
    ) ?? [];
  const pendingTasks = allRoadmapTasks.filter((t) => !t.completed);
  const completedTasks = allRoadmapTasks.filter((t) => t.completed);

  const completedProjects = state.projects.filter((p) => p.status === 'completed');
  const toLearnSkills = state.skills.filter((s) => s.status === 'not_started').length;

  const achievements = [
    {
      id: 'profile',
      title: 'Career Profile Configured',
      detail: `${state.profile.year} · ${state.profile.branch}`,
      unlocked: Boolean(state.profile.name && state.profile.careerGoal),
    },
    {
      id: 'discovery',
      title: 'Career Paths Explored',
      detail: `${state.careerMatches.length}/3 AI career matches analyzed`,
      unlocked: state.careerMatches.length >= 3,
    },
    {
      id: 'first-task',
      title: 'First Milestone Task Done',
      detail: `${stats.completedTasks} roadmap task(s) completed`,
      unlocked: stats.completedTasks >= 1,
    },
    {
      id: 'momentum',
      title: 'Consistent Learner (5+ Tasks)',
      detail: `${stats.completedTasks}/5 roadmap tasks completed`,
      unlocked: stats.completedTasks >= 5,
    },
    {
      id: 'skills',
      title: 'Skill Mastery Track',
      detail: `${stats.masteredSkills}/3 technical skills mastered`,
      unlocked: stats.masteredSkills >= 3,
    },
    {
      id: 'project',
      title: 'Portfolio Builder',
      detail: `${stats.completedProjects}/1 practical project shipped`,
      unlocked: stats.completedProjects >= 1,
    },
  ];

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = goalTitle.trim();
    if (clean.length < 3 || clean.length > 140) {
      setFormError('Weekly goal must be between 3 and 140 characters.');
      return;
    }
    setFormError(null);
    onAddWeeklyGoal(clean, goalCategory, targetDate);
    setGoalTitle('');
  };

  return (
    <div className="space-y-8">
      {/* Progress Breakdown Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Overall Readiness</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.overallScorePercent}%
          </p>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${stats.overallScorePercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Roadmap Tasks Completed</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.completedTasks}
            <span className="text-base font-normal text-slate-400">
              {' '}
              / {stats.totalTasks}
            </span>
          </p>
          <p className="mt-3 text-xs text-slate-500 tabular-nums">
            {stats.roadmapPercent}% milestone completion
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Projects Completed</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.completedProjects}
            <span className="text-base font-normal text-slate-400">
              {' '}
              / {stats.totalProjects}
            </span>
          </p>
          <p className="mt-3 text-xs text-slate-500 tabular-nums">
            {stats.inProgressProjects} currently in progress
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Skill Development</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.masteredSkills}
            <span className="text-base font-normal text-slate-400">
              {' '}
              / {stats.totalSkills}
            </span>
          </p>
          <p className="mt-3 text-xs text-slate-500 tabular-nums">
            {stats.learningSkills} learning · {toLearnSkills} to learn
          </p>
        </div>
      </section>

      {/* Weekly Goals & Achievement Indicators Split */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Weekly Goals (3 columns) */}
        <section className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Weekly Study Goals
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Set concrete targets for this week and track completion.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
              {stats.completedGoals}/{stats.totalGoals} done
            </span>
          </div>

          <form onSubmit={handleAddGoal} className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                maxLength={140}
                placeholder="e.g. Solve 10 array problems on LeetCode"
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={goalCategory}
                onChange={(e) => setGoalCategory(e.target.value as GoalCategory)}
                aria-label="Goal category"
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                aria-label="Target completion date"
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 font-mono"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" /> Add Goal
              </button>
            </div>
            {formError && <p className="text-xs text-red-600">{formError}</p>}
          </form>

          {state.weeklyGoals.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No weekly goals added yet. Add your first weekly target above.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {state.weeklyGoals.map((goal) => (
                <li
                  key={goal.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleWeeklyGoal(goal.id)}
                      className="mt-0.5 text-slate-400 hover:text-blue-600 shrink-0"
                      aria-label={`Toggle ${goal.title}`}
                    >
                      {goal.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          goal.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {goal.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {goal.category} · Due {goal.targetDate}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteWeeklyGoal(goal.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                    aria-label={`Delete ${goal.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Achievement Indicators (2 columns) */}
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Achievement Milestones
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {achievements.filter((a) => a.unlocked).length} of {achievements.length} unlocked
            </p>
          </div>

          <div className="space-y-3">
            {achievements.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                  item.unlocked
                    ? 'border-violet-200 bg-violet-50/50'
                    : 'border-slate-200 bg-slate-50/50 opacity-75'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    item.unlocked
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                    {item.unlocked ? 'Unlocked · ' : 'In Progress · '}
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Pending Tasks, Completed Tasks & Completed Projects Log */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Task & Project Tracker
          </h2>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 self-start">
            <button
              type="button"
              onClick={() => setHistoryTab('pending')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                historyTab === 'pending'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Pending Tasks ({pendingTasks.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('completed')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                historyTab === 'completed'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              Completed Tasks ({completedTasks.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('projects')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                historyTab === 'projects'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              Completed Projects ({completedProjects.length})
            </button>
          </div>
        </div>

        {historyTab === 'pending' ? (
          pendingTasks.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              {state.roadmap
                ? 'All roadmap tasks are completed.'
                : 'Generate your 6-month AI roadmap to view and check off pending learning tasks.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingTasks.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTask(t.monthNumber, t.id)}
                      className="mt-0.5 text-slate-400 hover:text-blue-600 shrink-0"
                      aria-label={`Mark ${t.title} as completed`}
                    >
                      <Circle className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">{t.title}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Month {t.monthNumber} · {t.weekLabel} · {t.estimatedHours} hrs
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-amber-700 shrink-0">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          )
        ) : historyTab === 'completed' ? (
          completedTasks.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              No roadmap tasks marked as completed yet. Check off tasks in the AI Career Roadmap tab.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {completedTasks.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTask(t.monthNumber, t.id)}
                      className="mt-0.5 text-emerald-600 hover:text-slate-400 shrink-0"
                      aria-label={`Mark ${t.title} as pending`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">{t.title}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Month {t.monthNumber} · {t.weekLabel} · {t.estimatedHours} hrs
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-emerald-700 shrink-0">
                    Completed
                  </span>
                </div>
              ))}
            </div>
          )
        ) : completedProjects.length === 0 ? (
          <p className="py-6 text-sm text-slate-500">
            No projects marked as completed yet. Mark finished builds in Project Studio.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {completedProjects.map((p) => (
              <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{p.title}</p>
                  <p className="text-xs text-slate-500">
                    {p.difficulty} · {p.technologies.join(', ')}
                  </p>
                </div>
                <span className="text-xs font-medium text-emerald-700 shrink-0">
                  Shipped
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
