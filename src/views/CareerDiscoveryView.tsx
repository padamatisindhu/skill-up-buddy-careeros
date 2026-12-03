import React, { useState } from 'react';
import { Compass, Check, Sparkles, ArrowRight, AlertCircle } from 'lucide-react';
import type { CareerMatch, NavSection, StudentProfile } from '../types.ts';

interface CareerDiscoveryViewProps {
  profile: StudentProfile;
  careerMatches: CareerMatch[];
  updatedAt: string | null;
  isLoading: boolean;
  error: string | null;
  onRunDiscovery: (preferences: string) => void;
  onSelectCareerGoal: (careerTitle: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const CareerDiscoveryView: React.FC<CareerDiscoveryViewProps> = ({
  profile,
  careerMatches,
  updatedAt,
  isLoading,
  error,
  onRunDiscovery,
  onSelectCareerGoal,
  onNavigate,
}) => {
  const [preferences, setPreferences] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (preferences.length > 500) {
      setValidationError('Preferences note must be under 500 characters.');
      return;
    }
    setValidationError(null);
    onRunDiscovery(preferences.trim());
  };

  return (
    <div className="space-y-8">
      {/* Discovery Control Panel */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-xl font-bold text-slate-900">
              AI Career Discovery Engine
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Gemini analyzes your education ({profile.year}, {profile.branch}), current skills (
              {profile.skills.length > 0 ? profile.skills.join(', ') : 'Beginner'}), and interests (
              {profile.interests.length > 0 ? profile.interests.join(', ') : 'General Tech'}) to recommend three tailored career paths.
            </p>
          </div>
          {updatedAt && (
            <p className="text-xs text-slate-500 tabular-nums shrink-0">
              Last analyzed: {new Date(updatedAt).toLocaleDateString()}
            </p>
          )}
        </div>

        <form onSubmit={handleAnalyze} className="mt-5 pt-5 border-t border-slate-100 space-y-4">
          <div>
            <label htmlFor="career-preferences" className="block text-sm font-medium text-slate-700 mb-1.5">
              Optional Career Preferences (e.g. remote work, research vs product, startup vs enterprise)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="career-preferences"
                type="text"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                maxLength={500}
                placeholder="e.g. I enjoy building user-facing products and solving algorithmic puzzles..."
                className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                {isLoading ? 'Analyzing Profile...' : 'Recommend 3 Career Paths'}
              </button>
            </div>
            {validationError && (
              <p className="mt-2 text-xs text-red-600">{validationError}</p>
            )}
          </div>
        </form>
      </section>

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-sm text-red-800 flex-1">
            <p className="font-semibold">Unable to generate career recommendations</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse">
              <div className="h-4 w-20 bg-slate-200 rounded" />
              <div className="h-6 w-3/4 bg-slate-200 rounded" />
              <div className="space-y-2">
                <div className="h-3.5 w-full bg-slate-100 rounded" />
                <div className="h-3.5 w-5/6 bg-slate-100 rounded" />
              </div>
              <div className="h-24 w-full bg-slate-100 rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && careerMatches.length === 0 && !error && (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Discover Your Best-Fit Tech Careers
            </h3>
            <p className="text-sm text-slate-600">
              Run our Gemini-powered analysis to get three personalized career paths, match reasoning, and required skill sets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRunDiscovery(preferences.trim())}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Analyze My Profile
          </button>
        </section>
      )}

      {/* Populated 3 Career Matches */}
      {!isLoading && careerMatches.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {careerMatches.map((career, idx) => {
            const isSelectedGoal =
              profile.careerGoal.toLowerCase() === career.title.toLowerCase();
            return (
              <article
                key={career.id}
                className={`rounded-2xl border bg-white p-6 flex flex-col justify-between transition-all ${
                  isSelectedGoal
                    ? 'border-blue-500 ring-1 ring-blue-500/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-xs font-medium text-violet-700 tabular-nums">
                      0{idx + 1} · Career Match
                    </p>
                    <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                      {career.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {career.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Why This Matches You
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {career.whyItMatches}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Required Skills
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                      {career.requiredSkills.join(' · ')}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 grid grid-cols-1 gap-3">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900">
                        Target Entry Roles
                      </h4>
                      <p className="mt-1 text-xs text-slate-600">
                        {career.entryRoles.join(' / ')}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900">
                        Growth Outlook
                      </h4>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {career.growthOutlook}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCareerGoal(career.title)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      isSelectedGoal
                        ? 'bg-violet-50 text-violet-800 border border-violet-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isSelectedGoal ? (
                      <>
                        <Check className="w-4 h-4" /> Active Career Goal
                      </>
                    ) : (
                      'Set as My Career Goal'
                    )}
                  </button>
                  {isSelectedGoal && (
                    <button
                      type="button"
                      onClick={() => onNavigate('roadmap')}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      Build Roadmap for This Goal <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
