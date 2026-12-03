import { useState, useEffect, useMemo, useRef } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import type {
  CareerOSState,
  GoalCategory,
  NavSection,
  ProjectStatus,
  SkillStatus,
  StudentProfile,
} from './types.ts';
import {
  computeProgressStats,
  createInitialState,
  loadState,
  normalizeState,
  saveState,
} from './utils/storage.ts';
import {
  generateCareerDiscovery,
  generateCareerRoadmap,
  generateCompleteCareerPlan,
  generateProjectRecommendations,
  generateSkillRecommendations,
  sendAssistantMessage,
} from './services/aiClient.ts';
import { Sidebar } from './components/Sidebar.tsx';
import { TopBar } from './components/TopBar.tsx';
import { ProfileModal } from './components/ProfileModal.tsx';
import { DashboardView } from './views/DashboardView.tsx';
import { CareerDiscoveryView } from './views/CareerDiscoveryView.tsx';
import { RoadmapView } from './views/RoadmapView.tsx';
import { SkillDevelopmentView } from './views/SkillDevelopmentView.tsx';
import { ProjectsView } from './views/ProjectsView.tsx';
import { AssistantView } from './views/AssistantView.tsx';
import { ProgressView } from './views/ProgressView.tsx';

export default function App() {
  const [state, setState] = useState<CareerOSState>(() => loadState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [loadingDiscovery, setLoadingDiscovery] = useState(false);
  const [errorDiscovery, setErrorDiscovery] = useState<string | null>(null);

  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  const [errorRoadmap, setErrorRoadmap] = useState<string | null>(null);

  const [loadingSkills, setLoadingSkills] = useState(false);
  const [errorSkills, setErrorSkills] = useState<string | null>(null);

  const [loadingProjects, setLoadingProjects] = useState(false);
  const [errorProjects, setErrorProjects] = useState<string | null>(null);

  const [loadingChat, setLoadingChat] = useState(false);
  const [errorChat, setErrorChat] = useState<string | null>(null);

  const [isGeneratingFullPlan, setIsGeneratingFullPlan] = useState(false);
  const [fullPlanStatus, setFullPlanStatus] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const inFlightRef = useRef({
    discovery: false,
    roadmap: false,
    skills: false,
    projects: false,
    chat: false,
    fullPlan: false,
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  const stats = useMemo(() => computeProgressStats(state), [state]);

  const showBanner = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
  };

  const runDiscovery = async (profileToUse: StudentProfile, preferences = ''): Promise<boolean> => {
    if (inFlightRef.current.discovery) return false;
    inFlightRef.current.discovery = true;
    setLoadingDiscovery(true);
    setErrorDiscovery(null);
    try {
      const res = await generateCareerDiscovery(profileToUse, preferences);
      setState((prev) => ({
        ...prev,
        careerMatches: res.careers,
        discoveryUpdatedAt: res.generatedAt,
      }));
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Career discovery failed.';
      setErrorDiscovery(msg);
      return false;
    } finally {
      inFlightRef.current.discovery = false;
      setLoadingDiscovery(false);
    }
  };

  const runRoadmap = async (profileToUse: StudentProfile): Promise<boolean> => {
    if (inFlightRef.current.roadmap) return false;
    inFlightRef.current.roadmap = true;
    setLoadingRoadmap(true);
    setErrorRoadmap(null);
    try {
      const res = await generateCareerRoadmap(profileToUse);
      setState((prev) => ({
        ...prev,
        roadmap: res.roadmap,
      }));
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Roadmap generation failed.';
      setErrorRoadmap(msg);
      return false;
    } finally {
      inFlightRef.current.roadmap = false;
      setLoadingRoadmap(false);
    }
  };

  const runSkills = async (profileToUse: StudentProfile): Promise<boolean> => {
    if (inFlightRef.current.skills) return false;
    inFlightRef.current.skills = true;
    setLoadingSkills(true);
    setErrorSkills(null);
    try {
      const res = await generateSkillRecommendations(profileToUse);
      setState((prev) => ({
        ...prev,
        skills: res.skills,
        skillsUpdatedAt: res.generatedAt,
      }));
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Skill recommendation failed.';
      setErrorSkills(msg);
      return false;
    } finally {
      inFlightRef.current.skills = false;
      setLoadingSkills(false);
    }
  };

  const runProjects = async (profileToUse: StudentProfile, focus = ''): Promise<boolean> => {
    if (inFlightRef.current.projects) return false;
    inFlightRef.current.projects = true;
    setLoadingProjects(true);
    setErrorProjects(null);
    try {
      const res = await generateProjectRecommendations(profileToUse, focus);
      setState((prev) => ({
        ...prev,
        projects: res.projects,
        projectsUpdatedAt: res.generatedAt,
      }));
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Project recommendation failed.';
      setErrorProjects(msg);
      return false;
    } finally {
      inFlightRef.current.projects = false;
      setLoadingProjects(false);
    }
  };

  const handleGenerateFullPlan = async (profileOverride?: StudentProfile) => {
    if (
      inFlightRef.current.fullPlan ||
      inFlightRef.current.discovery ||
      inFlightRef.current.roadmap ||
      inFlightRef.current.skills ||
      inFlightRef.current.projects
    ) {
      return;
    }

    inFlightRef.current.fullPlan = true;
    const targetProfile = profileOverride ?? state.profile;
    setIsGeneratingFullPlan(true);
    setFullPlanStatus('Generating Complete AI Plan...');
    setErrorDiscovery(null);
    setErrorRoadmap(null);
    setErrorSkills(null);
    setErrorProjects(null);
    setBanner(null);

    try {
      const res = await generateCompleteCareerPlan(targetProfile);
      setState((prev) => ({
        ...prev,
        careerMatches: res.careers,
        discoveryUpdatedAt: res.generatedAt,
        roadmap: res.roadmap,
        skills: res.skills,
        skillsUpdatedAt: res.generatedAt,
        projects: res.projects,
        projectsUpdatedAt: res.generatedAt,
      }));
      showBanner('success', `Complete AI Career Plan generated for ${targetProfile.name}.`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach Gemini AI service. Please try again.';
      setErrorDiscovery(msg);
      setErrorRoadmap(msg);
      setErrorSkills(msg);
      setErrorProjects(msg);
      showBanner('error', msg);
    } finally {
      inFlightRef.current.fullPlan = false;
      setIsGeneratingFullPlan(false);
      setFullPlanStatus(null);
    }
  };

  const handleSaveProfile = (updated: StudentProfile, triggerRegenerate: boolean) => {
    setState((prev) => ({
      ...prev,
      profile: updated,
    }));
    showBanner('success', 'Student profile saved.');
    if (triggerRegenerate) {
      void handleGenerateFullPlan(updated);
    }
  };

  const handleSelectCareerGoal = (careerTitle: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        careerGoal: careerTitle,
        updatedAt: new Date().toISOString(),
      },
    }));
    showBanner('success', `Career goal updated to "${careerTitle}".`);
  };

  const handleToggleTask = (monthNumber: number, taskId: string) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          months: prev.roadmap.months.map((m) =>
            m.monthNumber === monthNumber
              ? {
                  ...m,
                  tasks: m.tasks.map((t) =>
                    t.id === taskId
                      ? {
                          ...t,
                          completed: !t.completed,
                          completedAt: !t.completed ? new Date().toISOString() : undefined,
                        }
                      : t
                  ),
                }
              : m
          ),
        },
      };
    });
  };

  const handleAddCustomTask = (monthNumber: number, title: string, hours: number) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          months: prev.roadmap.months.map((m) =>
            m.monthNumber === monthNumber
              ? {
                  ...m,
                  tasks: [
                    ...m.tasks,
                    {
                      id: `custom-${Date.now()}`,
                      weekLabel: 'Custom',
                      title,
                      description: 'Added by student',
                      estimatedHours: hours,
                      completed: false,
                    },
                  ],
                }
              : m
          ),
        },
      };
    });
  };

  const handleUpdateSkillStatus = (skillId: string, status: SkillStatus) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === skillId ? { ...s, status } : s)),
    }));
  };

  const handleUpdateProjectStatus = (projectId: string, status: ProjectStatus) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              status,
              completedAt: status === 'completed' ? new Date().toISOString() : undefined,
            }
          : p
      ),
    }));
  };

  const handleSendChatMessage = async (text: string) => {
    if (inFlightRef.current.chat) return;
    inFlightRef.current.chat = true;

    const priorHistory = state.chatHistory;
    const userMsg = {
      id: `msg-user-${Date.now()}`,
      role: 'user' as const,
      content: text,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      chatHistory: [...prev.chatHistory, userMsg],
    }));
    setLoadingChat(true);
    setErrorChat(null);

    try {
      const progressSummary = [
        `Roadmap tasks completed: ${stats.completedTasks}/${stats.totalTasks} (${stats.roadmapPercent}%)`,
        `Skills mastered: ${stats.masteredSkills}/${stats.totalSkills}`,
        `Projects completed: ${stats.completedProjects}/${stats.totalProjects}`,
        `Weekly goals completed: ${stats.completedGoals}/${stats.totalGoals}`,
      ].join('; ');

      const res = await sendAssistantMessage({
        profile: state.profile,
        message: text,
        history: priorHistory,
        progressSummary,
      });

      const assistantMsg = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant' as const,
        content: res.reply,
        timestamp: res.timestamp,
      };
      setState((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, assistantMsg],
      }));
    } catch (err) {
      setErrorChat(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      inFlightRef.current.chat = false;
      setLoadingChat(false);
    }
  };

  const handleAddWeeklyGoal = (title: string, category: GoalCategory, targetDate: string) => {
    setState((prev) => ({
      ...prev,
      weeklyGoals: [
        {
          id: `goal-${Date.now()}`,
          title,
          category,
          targetDate,
          completed: false,
        },
        ...prev.weeklyGoals,
      ],
    }));
  };

  const handleToggleWeeklyGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      weeklyGoals: prev.weeklyGoals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              completed: !g.completed,
              completedAt: !g.completed ? new Date().toISOString() : undefined,
            }
          : g
      ),
    }));
  };

  const handleDeleteWeeklyGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      weeklyGoals: prev.weeklyGoals.filter((g) => g.id !== goalId),
    }));
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        profile={state.profile}
        onEditProfile={() => setProfileModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onEditProfile={() => setProfileModalOpen(true)}
          onGenerateFullPlan={() => void handleGenerateFullPlan()}
          isGeneratingFullPlan={isGeneratingFullPlan}
          fullPlanStatus={fullPlanStatus}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1280px] w-full mx-auto">
          {banner && (
            <div
              className={`mb-6 rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-sm ${
                banner.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
              role="status"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {banner.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span className="truncate">{banner.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="p-1 rounded hover:bg-black/5 shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              stats={stats}
              onNavigate={setActiveSection}
              onEditProfile={() => setProfileModalOpen(true)}
              onGenerateFullPlan={() => void handleGenerateFullPlan()}
              isGeneratingFullPlan={isGeneratingFullPlan}
              fullPlanStatus={fullPlanStatus}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeSection === 'discovery' && (
            <CareerDiscoveryView
              profile={state.profile}
              careerMatches={state.careerMatches}
              updatedAt={state.discoveryUpdatedAt}
              isLoading={loadingDiscovery || isGeneratingFullPlan}
              error={errorDiscovery}
              onRunDiscovery={(prefs) => {
                if (!isGeneratingFullPlan) void runDiscovery(state.profile, prefs);
              }}
              onSelectCareerGoal={handleSelectCareerGoal}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'roadmap' && (
            <RoadmapView
              profile={state.profile}
              roadmap={state.roadmap}
              isLoading={loadingRoadmap || isGeneratingFullPlan}
              error={errorRoadmap}
              onGenerateRoadmap={() => {
                if (!isGeneratingFullPlan) void runRoadmap(state.profile);
              }}
              onToggleTask={handleToggleTask}
              onAddCustomTask={handleAddCustomTask}
            />
          )}

          {activeSection === 'skills' && (
            <SkillDevelopmentView
              profile={state.profile}
              skills={state.skills}
              updatedAt={state.skillsUpdatedAt}
              isLoading={loadingSkills || isGeneratingFullPlan}
              error={errorSkills}
              onGenerateSkills={() => {
                if (!isGeneratingFullPlan) void runSkills(state.profile);
              }}
              onUpdateSkillStatus={handleUpdateSkillStatus}
            />
          )}

          {activeSection === 'projects' && (
            <ProjectsView
              profile={state.profile}
              projects={state.projects}
              updatedAt={state.projectsUpdatedAt}
              isLoading={loadingProjects || isGeneratingFullPlan}
              error={errorProjects}
              onGenerateProjects={(focus) => {
                if (!isGeneratingFullPlan) void runProjects(state.profile, focus);
              }}
              onUpdateProjectStatus={handleUpdateProjectStatus}
            />
          )}

          {activeSection === 'assistant' && (
            <AssistantView
              profile={state.profile}
              messages={state.chatHistory}
              isLoading={loadingChat}
              error={errorChat}
              onSendMessage={(msg) => void handleSendChatMessage(msg)}
              onClearChat={() => setState((prev) => ({ ...prev, chatHistory: [] }))}
            />
          )}

          {activeSection === 'progress' && (
            <ProgressView
              state={state}
              stats={stats}
              onAddWeeklyGoal={handleAddWeeklyGoal}
              onToggleWeeklyGoal={handleToggleWeeklyGoal}
              onDeleteWeeklyGoal={handleDeleteWeeklyGoal}
              onToggleTask={handleToggleTask}
            />
          )}
        </main>
      </div>

      <ProfileModal
        key={state.profile.updatedAt}
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profile={state.profile}
        fullState={state}
        onSaveProfile={handleSaveProfile}
        onImportState={(imported) => {
          setState(normalizeState(imported));
          showBanner('success', 'Workspace backup imported successfully.');
        }}
        onResetWorkspace={() => {
          setState(createInitialState());
          showBanner('success', 'Workspace reset to default student profile.');
        }}
      />
    </div>
  );
}
