import React, { useState, useRef } from 'react';
import { X, Plus, Download, Upload, RotateCcw } from 'lucide-react';
import type { CareerOSState, StudentProfile, StudentYear } from '../types.ts';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  fullState: CareerOSState;
  onSaveProfile: (updated: StudentProfile, triggerRegenerate: boolean) => void;
  onImportState: (imported: CareerOSState) => void;
  onResetWorkspace: () => void;
}

const YEARS: StudentYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  fullState,
  onSaveProfile,
  onImportState,
  onResetWorkspace,
}) => {
  const [name, setName] = useState(profile.name);
  const [branch, setBranch] = useState(profile.branch);
  const [year, setYear] = useState<StudentYear>(profile.year);
  const [careerGoal, setCareerGoal] = useState(profile.careerGoal);
  const [weeklyHours, setWeeklyHours] = useState(profile.weeklyHours);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [skills, setSkills] = useState<string[]>(profile.skills);
  const [interestInput, setInterestInput] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [regenerateAfterSave, setRegenerateAfterSave] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const addInterest = () => {
    const clean = interestInput.trim();
    if (!clean) return;
    if (clean.length > 50) {
      setError('Interest labels must be under 50 characters.');
      return;
    }
    if (!interests.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      setInterests([...interests, clean]);
    }
    setInterestInput('');
    setError(null);
  };

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    if (clean.length > 50) {
      setError('Skill names must be under 50 characters.');
      return;
    }
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkills([...skills, clean]);
    }
    setSkillInput('');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanBranch = branch.trim();
    const cleanGoal = careerGoal.trim();

    if (!cleanName || cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!cleanBranch) {
      setError('Please enter your branch or degree major.');
      return;
    }
    if (!cleanGoal) {
      setError('Please enter your target career goal.');
      return;
    }
    if (weeklyHours < 1 || weeklyHours > 80) {
      setError('Weekly study hours must be between 1 and 80.');
      return;
    }

    onSaveProfile(
      {
        name: cleanName,
        branch: cleanBranch,
        year,
        careerGoal: cleanGoal,
        interests,
        skills,
        weeklyHours,
        updatedAt: new Date().toISOString(),
      },
      regenerateAfterSave
    );
    onClose();
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(fullState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillup-buddy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as CareerOSState;
        if (!parsed.profile || !parsed.profile.name) {
          setError('Invalid backup file: student profile missing.');
          return;
        }
        onImportState(parsed);
        onClose();
      } catch {
        setError('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div>
            <h2 id="profile-modal-title" className="text-lg font-semibold text-slate-900">
              Student Profile & Workspace Settings
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Personalize your academic background so Gemini tailors every plan to you.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="student-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. Ananya Sharma"
              />
            </div>

            <div>
              <label htmlFor="student-year" className="block text-sm font-medium text-slate-700 mb-1.5">
                Academic Year
              </label>
              <select
                id="student-year"
                value={year}
                onChange={(e) => setYear(e.target.value as StudentYear)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="student-branch" className="block text-sm font-medium text-slate-700 mb-1.5">
                Branch / Major
              </label>
              <input
                id="student-branch"
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                maxLength={120}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. Computer Science & Engineering"
              />
            </div>

            <div>
              <label htmlFor="weekly-hours" className="block text-sm font-medium text-slate-700 mb-1.5">
                Weekly Study Hours
              </label>
              <input
                id="weekly-hours"
                type="number"
                min={1}
                max={80}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value) || 1)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="career-goal" className="block text-sm font-medium text-slate-700 mb-1.5">
              Target Career Goal
            </label>
            <input
              id="career-goal"
              type="text"
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              maxLength={160}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Full-Stack Software Engineer, Data Scientist, Cloud Architect"
            />
          </div>

          {/* Interests */}
          <div>
            <label htmlFor="interest-input" className="block text-sm font-medium text-slate-700 mb-1.5">
              Areas of Interest
            </label>
            <div className="flex gap-2">
              <input
                id="interest-input"
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addInterest();
                  }
                }}
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Add an interest (e.g. Generative AI, Robotics)"
              />
              <button
                type="button"
                onClick={addInterest}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            {interests.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {interests.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setInterests(interests.filter((x) => x !== item))}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 text-xs font-medium hover:bg-blue-100 transition-colors"
                    title="Remove interest"
                  >
                    <span>{item}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Skills */}
          <div>
            <label htmlFor="skill-input" className="block text-sm font-medium text-slate-700 mb-1.5">
              Current Technical Skills
            </label>
            <div className="flex gap-2">
              <input
                id="skill-input"
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Add a skill (e.g. Python, React, C++)"
              />
              <button
                type="button"
                onClick={addSkill}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            {skills.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {skills.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSkills(skills.filter((x) => x !== item))}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-violet-50 text-violet-800 text-xs font-medium hover:bg-violet-100 transition-colors"
                    title="Remove skill"
                  >
                    <span>{item}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={regenerateAfterSave}
              onChange={(e) => setRegenerateAfterSave(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-slate-700">
              Automatically refresh Career Discovery, Roadmap, Skills, and Projects using my updated profile
            </span>
          </label>

          {/* Data Backup & Reset */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> Export Backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" /> Import Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-red-200 text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Data
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetWorkspace();
                      setConfirmReset(false);
                      onClose();
                    }}
                    className="px-3 py-2 text-xs font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 whitespace-nowrap"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-2 text-xs font-medium rounded-lg text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium rounded-lg text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
