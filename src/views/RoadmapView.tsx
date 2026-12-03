import React, { useState } from 'react';
import {
  Map,
  Sparkles,
  CheckCircle2,
  Circle,
  Plus,
  AlertCircle,
  Clock,
} from 'lucide-react';
import type { CareerRoadmap, StudentProfile } from '../types.ts';

interface RoadmapViewProps {
  profile: StudentProfile;
  roadmap: CareerRoadmap | null;
  isLoading: boolean;
  error: string | null;
  onGenerateRoadmap: () => void;
  onToggleTask: (monthNumber: number, taskId: string) => void;
  onAddCustomTask: (monthNumber: number, title: string, hours: number) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  profile,
  roadmap,
  isLoading,
  error,
  onGenerateRoadmap,
  onToggleTask,
  onAddCustomTask,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>('all');
  const [addingMonth, setAddingMonth] = useState<number | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customHours, setCustomHours] = useState(3);

  const allTasks = roadmap?.months.flatMap((m) => m.tasks) ?? [];
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.completed).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleSaveCustomTask = (monthNumber: number) => {
    const clean = customTitle.trim();
    if (!clean) return;
    onAddCustomTask(monthNumber, clean, Math.max(1, Math.min(20, customHours)));
    setCustomTitle('');
    setCustomHours(3);
    setAddingMonth(null);
  };

  return (
    <div className="space-y-8">
      {/* Header & Progress Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-violet-700">
              Target Track · {profile.careerGoal} · {profile.weeklyHours} hrs/week
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Personalised 6-Month Career Roadmap
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {roadmap
                ? roadmap.overview
                : `Generate a structured 6-month plan with monthly milestones and weekly learning tasks customized for ${profile.name} (${profile.year}).`}
            </p>
          </div>

          <button
            type="button"
            onClick={onGenerateRoadmap}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            {isLoading
              ? 'Generating 6-Month Plan...'
              : roadmap
              ? 'Regenerate Roadmap'
              : 'Generate 6-Month Roadmap'}
          </button>
        </div>

        {roadmap && (
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-slate-700">
                Overall Roadmap Completion
              </span>
              <span className="font-mono font-semibold text-blue-700 tabular-nums">
                {completedTasks} / {totalTasks} tasks completed ({progressPercent}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-sm text-red-800">
            <p className="font-semibold">Roadmap generation failed</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse">
              <div className="h-5 w-48 bg-slate-200 rounded" />
              <div className="h-4 w-full bg-slate-100 rounded" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="h-16 bg-slate-100 rounded-lg" />
                <div className="h-16 bg-slate-100 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !roadmap && !error && (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto">
            <Map className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Your 6-Month Roadmap Awaits
            </h3>
            <p className="text-sm text-slate-600">
              Create a clear month-by-month learning schedule with checkable weekly tasks aligned to your {profile.careerGoal} goal.
            </p>
          </div>
          <button
            type="button"
            onClick={onGenerateRoadmap}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Generate My Roadmap
          </button>
        </section>
      )}

      {/* Populated Roadmap */}
      {!isLoading && roadmap && (
        <div className="space-y-6">
          {/* Interactive Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Status Filter */}
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start">
              {(
                [
                  { id: 'all', label: `All Tasks (${totalTasks})` },
                  { id: 'pending', label: `Pending (${totalTasks - completedTasks})` },
                  { id: 'completed', label: `Completed (${completedTasks})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    statusFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Month Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  selectedMonth === 'all'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                All 6 Months
              </button>
              {roadmap.months.map((m) => (
                <button
                  key={m.monthNumber}
                  type="button"
                  onClick={() => setSelectedMonth(m.monthNumber)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap tabular-nums ${
                    selectedMonth === m.monthNumber
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Month {m.monthNumber}
                </button>
              ))}
            </div>
          </div>

          {/* Monthly Milestone Sections */}
          <div className="space-y-6">
            {roadmap.months
              .filter((m) => selectedMonth === 'all' || m.monthNumber === selectedMonth)
              .map((month) => {
                const monthCompleted = month.tasks.filter((t) => t.completed).length;
                const monthTotal = month.tasks.length;
                const monthPct = monthTotal > 0 ? Math.round((monthCompleted / monthTotal) * 100) : 0;

                const visibleTasks = month.tasks.filter((t) => {
                  if (statusFilter === 'pending') return !t.completed;
                  if (statusFilter === 'completed') return t.completed;
                  return true;
                });

                return (
                  <section
                    key={month.monthNumber}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                  >
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                            Month 0{month.monthNumber} · {month.focusArea}
                          </p>
                          <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
                            {month.title}
                          </h3>
                          <p className="text-sm text-slate-600 mt-1">
                            Milestone Outcome: {month.milestoneOutcome}
                          </p>
                        </div>

                        <div className="sm:text-right shrink-0 space-y-1.5">
                          <p className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                            {monthCompleted}/{monthTotal} tasks ({monthPct}%)
                          </p>
                          <div className="w-36 h-2 rounded-full bg-slate-200 overflow-hidden sm:ml-auto">
                            <div
                              className="h-full rounded-full bg-violet-600 transition-all duration-300"
                              style={{ width: `${monthPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {visibleTasks.length > 0 ? (
                        visibleTasks.map((task) => (
                          <div
                            key={task.id}
                            className={`px-6 py-4 flex items-start gap-4 transition-colors ${
                              task.completed ? 'bg-slate-50/40' : 'hover:bg-slate-50/60'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onToggleTask(month.monthNumber, task.id)}
                              className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-600 transition-colors"
                              aria-label={
                                task.completed
                                  ? `Mark ${task.title} as pending`
                                  : `Mark ${task.title} as completed`
                              }
                            >
                              {task.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </button>

                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-medium text-violet-700">
                                  {task.weekLabel}
                                </span>
                                <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono tabular-nums">
                                  <Clock className="w-3.5 h-3.5" />
                                  {task.estimatedHours} hrs
                                </span>
                              </div>
                              <p
                                className={`text-sm font-semibold mt-1 ${
                                  task.completed
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-900'
                                }`}
                              >
                                {task.title}
                              </p>
                              {task.description && (
                                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                                  {task.description}
                                </p>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="px-6 py-6 text-sm text-slate-500">
                          No {statusFilter} tasks in Month {month.monthNumber}.
                        </div>
                      )}
                    </div>

                    {/* Add Custom Weekly Task */}
                    <div className="px-6 py-3.5 bg-slate-50/60 border-t border-slate-100">
                      {addingMonth === month.monthNumber ? (
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="text"
                            value={customTitle}
                            onChange={(e) => setCustomTitle(e.target.value)}
                            placeholder="Enter custom weekly task..."
                            className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={customHours}
                            onChange={(e) => setCustomHours(Number(e.target.value) || 2)}
                            className="w-24 px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white font-mono tabular-nums"
                            aria-label="Estimated hours"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveCustomTask(month.monthNumber)}
                            className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
                          >
                            Save Task
                          </button>
                          <button
                            type="button"
                            onClick={() => setAddingMonth(null)}
                            className="px-3 py-2 text-xs font-medium rounded-lg text-slate-600 hover:bg-slate-200 whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingMonth(month.monthNumber)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add custom task to Month {month.monthNumber}
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};
