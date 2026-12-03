import React from 'react';
import { Menu, UserCog, Sparkles } from 'lucide-react';
import type { NavSection } from '../types.ts';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onEditProfile: () => void;
  onGenerateFullPlan: () => void;
  isGeneratingFullPlan: boolean;
  fullPlanStatus?: string | null;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Student Dashboard',
  discovery: 'Career Discovery',
  roadmap: '6-Month AI Career Roadmap',
  skills: 'Skill Development',
  projects: 'Project Studio',
  assistant: 'AI Career Assistant',
  progress: 'Progress Tracker',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onOpenMobileMenu,
  onEditProfile,
  onGenerateFullPlan,
  isGeneratingFullPlan,
  fullPlanStatus,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8 h-16">
        {/* Zone 1: Mobile Menu Trigger + Breadcrumb Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="hidden sm:inline text-slate-400 whitespace-nowrap shrink-0">
              CareerOS
            </span>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">
              /
            </span>
            <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
              {SECTION_TITLES[activeSection]}
            </h1>
          </div>
        </div>

        {/* Zone 2 & 3: Single-line Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onEditProfile}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <UserCog className="w-3.5 h-3.5 text-slate-500" />
            Edit Profile
          </button>
          <button
            type="button"
            onClick={onGenerateFullPlan}
            disabled={isGeneratingFullPlan}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isGeneratingFullPlan ? (fullPlanStatus || 'Building AI Plan...') : 'Generate Complete AI Plan'}
          </button>
        </div>
      </div>
    </header>
  );
};
