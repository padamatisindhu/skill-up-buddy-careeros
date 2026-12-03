import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Trash2,
  Copy,
  Check,
  MessageSquareText,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import type { ChatMessage, StudentProfile } from '../types.ts';
import { MarkdownText } from '../components/MarkdownText.tsx';

interface AssistantViewProps {
  profile: StudentProfile;
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  onSendMessage: (message: string) => void;
  onClearChat: () => void;
}

const BEGINNER_SUGGESTIONS = [
  'How should I prepare for summer internships starting from my current academic year?',
  'Which programming language and core topics should I focus on first for my career goal?',
  'What DSA topics matter most for campus placements and coding interviews?',
  'How can I build a strong GitHub portfolio as a beginner college student?',
  'Review what projects and skills would make my resume stand out for entry-level roles.',
];

export const AssistantView: React.FC<AssistantViewProps> = ({
  profile,
  messages,
  isLoading,
  error,
  onSendMessage,
  onClearChat,
}) => {
  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading]);

  const submitMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) {
      setValidationError('Please enter a question before sending.');
      return;
    }
    if (clean.length > 2000) {
      setValidationError('Messages must be 2000 characters or fewer.');
      return;
    }
    setValidationError(null);
    setInput('');
    onSendMessage(clean);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMessage(input);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] min-h-[540px] rounded-2xl border border-slate-200 bg-white overflow-hidden">
      {/* Context Bar */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-slate-900">
            AI Career Assistant
          </h2>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            Personalizing answers for {profile.name} · {profile.year} {profile.branch} · Goal: {profile.careerGoal}
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearChat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Thread
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <MessageSquareText className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Ask Anything About Careers, Coding & Placements
              </h3>
              <p className="text-sm text-slate-600">
                Every answer is personalized using your student profile, current skills, and progress. Pick a starter question below or ask your own.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500">
                Suggested Questions for Beginners
              </p>
              <div className="grid grid-cols-1 gap-2">
                {BEGINNER_SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => submitMessage(q)}
                    className="text-left px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-blue-50/60 hover:border-blue-300 text-sm text-slate-800 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-900'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        <MarkdownText content={msg.content} />
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-[11px] text-slate-400">
                          <span className="tabular-nums">
                            {new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-3.5 justify-start">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="rounded-2xl px-4 py-3 bg-slate-50 border border-slate-200 text-sm text-slate-500">
                  Thinking through your profile and career context...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Error Notice */}
      {error && (
        <div className="mx-6 mb-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 flex items-center gap-2 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 bg-white space-y-2"
      >
        {messages.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {BEGINNER_SUGGESTIONS.slice(0, 3).map((q) => (
              <button
                key={q}
                type="button"
                disabled={isLoading}
                onClick={() => submitMessage(q)}
                className="px-3 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-blue-50 text-xs text-slate-700 whitespace-nowrap shrink-0 transition-colors"
              >
                {q.length > 52 ? `${q.slice(0, 52)}...` : q}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-end gap-3">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitMessage(input);
              }
            }}
            maxLength={2000}
            placeholder={`Ask Skill-Up Buddy about ${profile.careerGoal}, internships, coding prep, or placements...`}
            className="flex-1 resize-none px-4 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-3 text-sm font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </div>
        {validationError && (
          <p className="text-xs text-red-600">{validationError}</p>
        )}
      </form>
    </div>
  );
};
