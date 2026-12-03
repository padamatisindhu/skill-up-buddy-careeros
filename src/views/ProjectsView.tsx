import React, { useState } from 'react';
import { FolderGit2, Sparkles, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import type {
  ProjectDifficulty,
  ProjectItem,
  ProjectStatus,
  StudentProfile,
} from '../types.ts';

interface ProjectsViewProps {
  profile: StudentProfile;
  projects: ProjectItem[];
  updatedAt: string | null;
  isLoading: boolean;
  error: string | null;
  onGenerateProjects: (focus: string) => void;
  onUpdateProjectStatus: (projectId: string, status: ProjectStatus) => void;
}

type ProjectFilter = 'All' | 'FirstYear' | ProjectDifficulty;

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  profile,
  projects,
  updatedAt,
  isLoading,
  error,
  onGenerateProjects,
  onUpdateProjectStatus,
}) => {
  const [filter, setFilter] = useState<ProjectFilter>(
    profile.year === '1st Year' ? 'FirstYear' : 'All'
  );
  const [focusInput, setFocusInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerateProjects(focusInput.trim());
  };

  const filteredProjects = projects.filter((p) => {
    if (filter === 'FirstYear') return p.firstYearFriendly;
    if (filter === 'All') return true;
    return p.difficulty === filter;
  });

  return (
    <div className="space-y-8">
      {/* Header & Generator */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-violet-700">
              Project Studio · {profile.year} · {profile.careerGoal}
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Project Studio — Practical Recommendations
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Resume-worthy engineering projects tailored to your goal, including accessible starter builds designed specifically for first-year students.
            </p>
            {updatedAt && (
              <p className="text-xs text-slate-500 tabular-nums">
                Updated {new Date(updatedAt).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 pt-5 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={focusInput}
            onChange={(e) => setFocusInput(e.target.value)}
            maxLength={120}
            placeholder="Optional theme (e.g. EdTech, Healthcare, FinTech, CLI Tools)..."
            className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            {isLoading
              ? 'Designing Projects...'
              : projects.length > 0
              ? 'Refresh Projects'
              : 'Recommend Practical Projects'}
          </button>
        </form>
      </section>

      {/* First-Year Highlight Notice */}
      {profile.year === '1st Year' && (
        <div className="rounded-xl border border-violet-200 bg-violet-50/70 px-5 py-3.5 text-sm text-violet-950">
          <span className="font-semibold">First-Year Student Mode:</span>{' '}
          Starter projects with manageable scope and minimal prerequisites are prioritized first so you can ship your first portfolio build quickly.
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-sm text-red-800">
            <p className="font-semibold">Unable to generate project recommendations</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse">
              <div className="h-4 w-36 bg-slate-200 rounded" />
              <div className="h-6 w-3/4 bg-slate-200 rounded" />
              <div className="h-20 bg-slate-100 rounded" />
              <div className="h-10 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && projects.length === 0 && !error && (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto">
            <FolderGit2 className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Generate Hands-On Portfolio Projects
            </h3>
            <p className="text-sm text-slate-600">
              Get practical project blueprints with tech stacks, deliverables, and beginner-friendly starter builds matched to {profile.careerGoal}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onGenerateProjects(focusInput.trim())}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Recommend Projects
          </button>
        </section>
      )}

      {/* Populated Projects */}
      {!isLoading && projects.length > 0 && (
        <div className="space-y-6">
          {/* Segmented Filter */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100">
            {(
              [
                { id: 'All', label: `All Projects (${projects.length})` },
                { id: 'FirstYear', label: '1st-Year Friendly' },
                { id: 'Beginner', label: 'Beginner' },
                { id: 'Intermediate', label: 'Intermediate' },
                { id: 'Advanced', label: 'Advanced' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              No projects match this filter. Try switching to All Projects.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                          {project.difficulty}
                          {project.firstYearFriendly ? ' · 1st-Year Friendly' : ''}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {project.estimatedDuration}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 mt-1.5">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {project.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100">
                      <h4 className="text-xs font-semibold text-slate-900">
                        Technologies
                      </h4>
                      <p className="mt-1 text-sm text-slate-700">
                        {project.technologies.join(' · ')}
                      </p>
                    </div>

                    {project.deliverables.length > 0 && (
                      <div className="pt-3 border-t border-slate-100">
                        <h4 className="text-xs font-semibold text-slate-900 mb-2">
                          Key Deliverables
                        </h4>
                        <ul className="space-y-1.5">
                          {project.deliverables.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Status Controls */}
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100">
                      {(
                        [
                          { id: 'recommended', label: 'Saved' },
                          { id: 'in_progress', label: 'Building' },
                          { id: 'completed', label: 'Completed' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onUpdateProjectStatus(project.id, st.id)}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                            project.status === st.id
                              ? st.id === 'completed'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : st.id === 'in_progress'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
