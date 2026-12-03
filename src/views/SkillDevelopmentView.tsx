import React, { useState } from 'react';
import { Code2, Sparkles, ExternalLink, AlertCircle, Search } from 'lucide-react';
import type { SkillItem, SkillLevel, SkillStatus, StudentProfile } from '../types.ts';
import { isSafeExternalUrl } from '../utils/storage.ts';

interface SkillDevelopmentViewProps {
  profile: StudentProfile;
  skills: SkillItem[];
  updatedAt: string | null;
  isLoading: boolean;
  error: string | null;
  onGenerateSkills: () => void;
  onUpdateSkillStatus: (skillId: string, status: SkillStatus) => void;
}

const LEVELS: Array<'All' | SkillLevel> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const SkillDevelopmentView: React.FC<SkillDevelopmentViewProps> = ({
  profile,
  skills,
  updatedAt,
  isLoading,
  error,
  onGenerateSkills,
  onUpdateSkillStatus,
}) => {
  const [levelFilter, setLevelFilter] = useState<'All' | SkillLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSkills = skills.filter((s) => {
    const matchesLevel = levelFilter === 'All' || s.level === levelFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.reason.toLowerCase().includes(q);
    return matchesLevel && matchesSearch;
  });

  const groupedLevels: SkillLevel[] =
    levelFilter === 'All' ? ['Beginner', 'Intermediate', 'Advanced'] : [levelFilter];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-blue-700">
              Curated Curriculum · {profile.careerGoal}
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Skill Development & Free Learning Resources
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Structured programming languages, core CS foundations, and engineering tools organized into Beginner, Intermediate, and Advanced tiers with free resources.
            </p>
            {updatedAt && (
              <p className="text-xs text-slate-500 tabular-nums">
                Updated {new Date(updatedAt).toLocaleDateString()}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onGenerateSkills}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            {isLoading
              ? 'Curating Skill Tracks...'
              : skills.length > 0
              ? 'Refresh Skill Tracks'
              : 'Recommend Skills & Resources'}
          </button>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-sm text-red-800">
            <p className="font-semibold">Unable to generate skill recommendations</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 animate-pulse">
              <div className="h-4 w-24 bg-slate-200 rounded" />
              <div className="h-6 w-2/3 bg-slate-200 rounded" />
              <div className="h-16 bg-slate-100 rounded" />
              <div className="h-12 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && skills.length === 0 && !error && (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Code2 className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Build Your Technical Skill Tree
            </h3>
            <p className="text-sm text-slate-600">
              Get Gemini-recommended languages, frameworks, and free courses sorted from Beginner to Advanced for {profile.careerGoal}.
            </p>
          </div>
          <button
            type="button"
            onClick={onGenerateSkills}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Generate Skill Recommendations
          </button>
        </section>
      )}

      {/* Populated Skills */}
      {!isLoading && skills.length > 0 && (
        <div className="space-y-8">
          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    levelFilter === lvl
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter skills or categories..."
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {groupedLevels.map((lvl) => {
            const levelSkills = filteredSkills.filter((s) => s.level === lvl);
            if (levelSkills.length === 0) return null;

            return (
              <section key={lvl} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {lvl} Level
                  </h3>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {levelSkills.length} skills
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {levelSkills.map((skill) => (
                    <article
                      key={skill.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            {skill.category} · {skill.level}
                          </p>
                          <h4 className="font-display text-lg font-bold text-slate-900 mt-1">
                            {skill.name}
                          </h4>
                          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                            {skill.reason}
                          </p>
                        </div>

                        {/* Free Resources */}
                        <div className="pt-3 border-t border-slate-100 space-y-2">
                          <p className="text-xs font-semibold text-slate-900">
                            Free Learning Resources
                          </p>
                          <ul className="space-y-2">
                            {skill.resources.map((res, idx) => {
                              const validUrl = isSafeExternalUrl(res.url);
                              return (
                                <li key={idx}>
                                  {validUrl ? (
                                    <a
                                      href={res.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="group flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 transition-colors"
                                    >
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 truncate">
                                          {res.title}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                          {res.platform} · {res.type}
                                        </p>
                                      </div>
                                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                                    </a>
                                  ) : (
                                    <div className="p-2.5 rounded-lg bg-slate-50">
                                      <p className="text-xs font-semibold text-slate-900">
                                        {res.title}
                                      </p>
                                      <p className="text-[11px] text-slate-500">
                                        {res.platform} · {res.type}
                                      </p>
                                    </div>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>

                      {/* Skill Progress Selector */}
                      <div className="mt-5 pt-3 border-t border-slate-100">
                        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100">
                          {(
                            [
                              { id: 'not_started', label: 'To Learn' },
                              { id: 'learning', label: 'Learning' },
                              { id: 'mastered', label: 'Mastered' },
                            ] as const
                          ).map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => onUpdateSkillStatus(skill.id, st.id)}
                              className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                                skill.status === st.id
                                  ? st.id === 'mastered'
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : st.id === 'learning'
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
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
