import React, { useMemo, useRef, useState } from 'react';
import {
  BookHeart,
  CheckCircle2,
  Download,
  Feather,
  HelpCircle,
  Mic,
  MicOff,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  FREE_WRITE_STARTERS,
  RECOVERY_JOURNAL_PROMPTS,
  THEMES,
  ThemeId,
} from '../data/themesAndPuzzles';
import {
  playGentleChime,
  speakAffirmation,
  triggerCelebrationConfetti,
} from '../utils/feedbackEngine';

export interface JournalEntryRecord {
  id: string;
  entryType: 'guided' | 'freewrite';
  title: string;
  promptQuestion: string;
  content: string;
  clarityLevel: number;
  progressRating: number;
  themeId: ThemeId;
  wordCount: number;
  dateLabel: string;
}

interface MemoryJournalProps {
  displayName: string;
  activeThemeId: ThemeId;
  entries: JournalEntryRecord[];
  soundEnabled: boolean;
  voiceEnabled: boolean;
  largeText: boolean;
  isSignedIn: boolean;
  onSaveEntry: (entry: Omit<JournalEntryRecord, 'id' | 'dateLabel'>) => Promise<void>;
  onDeleteEntry: (entryId: string) => Promise<void>;
  onSignIn: () => void;
}

const CLARITY_LABELS = [
  '1 · Resting',
  '2 · Warming Up',
  '3 · Steady',
  '4 · Clear',
  '5 · Sharp & Bright',
];

const PROGRESS_LABELS = [
  '1 · Taking It Gentle',
  '2 · Growing',
  '3 · Hopeful',
  '4 · Confident',
  '5 · Thriving',
];

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const MemoryJournal: React.FC<MemoryJournalProps> = ({
  displayName,
  activeThemeId,
  entries,
  soundEnabled,
  voiceEnabled,
  largeText,
  isSignedIn,
  onSaveEntry,
  onDeleteEntry,
  onSignIn,
}) => {
  const [composeMode, setComposeMode] = useState<'guided' | 'freewrite'>('guided');
  const [promptIndex, setPromptIndex] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [clarityLevel, setClarityLevel] = useState(4);
  const [progressRating, setProgressRating] = useState(4);
  const [isSaving, setIsSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string>('');

  // Voice dictation state
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // Timeline filter & search
  const [filterType, setFilterType] = useState<'all' | 'guided' | 'freewrite'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const currentPrompt = RECOVERY_JOURNAL_PROMPTS[promptIndex] || RECOVERY_JOURNAL_PROMPTS[0];
  const currentTheme = THEMES[activeThemeId] || THEMES.botanical;
  const wordCount = useMemo(() => countWords(content), [content]);

  const avgProgressRating = useMemo(() => {
    if (entries.length === 0) return 4.0;
    const sum = entries.reduce((acc, e) => acc + e.progressRating, 0);
    return Number((sum / entries.length).toFixed(1));
  }, [entries]);

  const totalWordsWritten = useMemo(
    () => entries.reduce((acc, e) => acc + e.wordCount, 0),
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filterType !== 'all' && entry.entryType !== filterType) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        entry.promptQuestion.toLowerCase().includes(q)
      );
    });
  }, [entries, filterType, searchQuery]);

  const handleShufflePrompt = () => {
    playGentleChime('flip', soundEnabled);
    setPromptIndex((prev) => (prev + 1) % RECOVERY_JOURNAL_PROMPTS.length);
  };

  const handleToggleDictation = () => {
    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (event: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (event: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSaveBanner('Voice dictation is not supported in this browser — feel free to type at your own pace!');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.onresult = (event) => {
        let finalChunk = '';
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalChunk += event.results[i][0].transcript + ' ';
          }
        }
        if (finalChunk.trim()) {
          setContent((prev) => `${prev}${prev.trim() ? ' ' : ''}${finalChunk.trim()}`.slice(0, 5000));
        }
      };
      recognition.onerror = () => setIsDictating(false);
      recognition.onend = () => setIsDictating(false);
      recognition.start();
      recognitionRef.current = recognition;
      setIsDictating(true);
    } catch {
      setIsDictating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedContent = content.trim().slice(0, 5000);
    if (!cleanedContent) {
      setSaveBanner('Write a few words about your day or memory progress before saving.');
      return;
    }

    const fallbackTitle =
      composeMode === 'guided'
        ? currentPrompt.category
        : `Free Writing Reflection · ${new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
          }).format(new Date())}`;

    const cleanedTitle = (title.trim() || fallbackTitle).slice(0, 120);

    setIsSaving(true);
    await onSaveEntry({
      entryType: composeMode,
      title: cleanedTitle,
      promptQuestion: composeMode === 'guided' ? currentPrompt.question : '',
      content: cleanedContent,
      clarityLevel,
      progressRating,
      themeId: activeThemeId,
      wordCount: Math.min(2000, countWords(cleanedContent)),
    });
    setIsSaving(false);

    setTitle('');
    setContent('');
    const successMsg = `Great job, ${displayName}! You've got this — your memory journal reflection is saved. You're doing wonderful!`;
    setSaveBanner(successMsg);
    playGentleChime('victory', soundEnabled);
    triggerCelebrationConfetti();
    speakAffirmation(successMsg, voiceEnabled);
  };

  const handleExportJournal = () => {
    const lines = [
      `BRIGHTMIND MEMORY & RECOVERY JOURNAL — ${displayName.toUpperCase()}`,
      `Exported on ${new Date().toLocaleDateString()}`,
      `Total Reflections: ${entries.length} | Total Words Written: ${totalWordsWritten}`,
      '====================================================================',
      '',
    ];

    entries.forEach((entry, idx) => {
      lines.push(`${idx + 1}. ${entry.title} (${entry.dateLabel})`);
      lines.push(
        `Type: ${entry.entryType === 'guided' ? 'Recovery Reflection' : 'Free Writing'} | Clarity: ${entry.clarityLevel}/5 | Progress Feeling: ${entry.progressRating}/5`
      );
      if (entry.promptQuestion) {
        lines.push(`Question: ${entry.promptQuestion}`);
      }
      lines.push('');
      lines.push(entry.content);
      lines.push('');
      lines.push('--------------------------------------------------------------------');
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `brightmind-memory-journal-${displayName.toLowerCase().replace(/[^a-z0-9]/g, '-')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner + Journal KPI Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              Personal Memory &amp; Recovery Journal · Private Sanctuary
            </div>
            <h1
              className={`font-display font-bold text-slate-900 dark:text-white tracking-tight ${
                largeText ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'
              }`}
            >
              Reflect on Your Progress &amp; Celebrate Every Memory
            </h1>
            <p
              className={`text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl ${
                largeText ? 'text-lg' : 'text-sm sm:text-base'
              }`}
            >
              Answer gentle memory-recovery questions or open the Free Writing Sanctuary to capture thoughts, cherished stories, and how much stronger your recall feels each week.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Switcher */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setComposeMode('guided');
                  playGentleChime('flip', soundEnabled);
                }}
                className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  composeMode === 'guided'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>Recovery Questions</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setComposeMode('freewrite');
                  playGentleChime('flip', soundEnabled);
                }}
                className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  composeMode === 'freewrite'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Feather className="w-4 h-4" />
                <span>Free Writing Sanctuary</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportJournal}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download Keepsake Journal</span>
            </button>
          </div>
        </div>

        {/* Right: Quick Stats Card */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-emerald-900 text-white flex flex-col justify-between space-y-5">
          <div>
            <div className="text-xs font-medium text-emerald-200">
              Your Writing Journey · {isSignedIn ? 'Cloud Synced' : 'Saved on Device'}
            </div>
            <h2 className="text-2xl font-display font-bold mt-1">
              Great Job, {displayName}!
            </h2>
            <p className="text-sm text-emerald-100 mt-1.5 leading-relaxed">
              Writing activates both language and long-term episodic memory. You&apos;ve got this — you&apos;re doing wonderful!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-emerald-800 font-mono tabular-nums">
            <div>
              <div className="text-xs font-sans text-emerald-200">Entries</div>
              <div className="text-2xl font-bold mt-0.5">{entries.length}</div>
            </div>
            <div>
              <div className="text-xs font-sans text-emerald-200">Words</div>
              <div className="text-2xl font-bold mt-0.5">{totalWordsWritten}</div>
            </div>
            <div>
              <div className="text-xs font-sans text-emerald-200">Feeling</div>
              <div className="text-2xl font-bold mt-0.5">{avgProgressRating}/5</div>
            </div>
          </div>

          {!isSignedIn && (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors"
            >
              Sign In with Google to Back Up Your Journal
            </button>
          )}
        </div>
      </div>

      {/* Main Writing Desk */}
      <form
        onSubmit={handleSave}
        className={`p-6 sm:p-8 rounded-3xl ${currentTheme.arenaBgLight} ${currentTheme.arenaBgDark} border border-slate-200 dark:border-slate-800 space-y-6`}
      >
        {composeMode === 'guided' ? (
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                Guided Recovery Question {promptIndex + 1} of {RECOVERY_JOURNAL_PROMPTS.length} · {currentPrompt.category}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakAffirmation(currentPrompt.question, true)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Read Question</span>
                </button>
                <button
                  type="button"
                  onClick={handleShufflePrompt}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Next Recovery Question</span>
                </button>
              </div>
            </div>

            <h3
              className={`font-display font-bold text-slate-900 dark:text-white ${
                largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {currentPrompt.question}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {currentPrompt.helperTip}
            </p>

            {/* Quick Prompt Picker Strip */}
            <div className="pt-2 flex flex-wrap items-center gap-1.5">
              {RECOVERY_JOURNAL_PROMPTS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPromptIndex(idx);
                    playGentleChime('flip', soundEnabled);
                  }}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    idx === promptIndex
                      ? 'bg-emerald-800 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}. {p.category}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              Open Free Writing Desk · Write Anything on Your Heart or Mind
            </div>
            <h3
              className={`font-display font-bold text-slate-900 dark:text-white ${
                largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
            >
              Your Open Page — Stories, Daily Progress, Lists, or Memories
            </h3>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Need a gentle spark?</span>
              {FREE_WRITE_STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => {
                    setContent((prev) => `${prev}${prev.trim() ? '\n\n' : ''}${starter} `.slice(0, 5000));
                    playGentleChime('flip', soundEnabled);
                  }}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 border border-amber-200 dark:border-amber-800 text-xs font-medium text-amber-950 dark:text-amber-200 transition-colors"
                >
                  + &ldquo;{starter}&rdquo;
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Self-Rated Clarity & Recovery Progress Sliders / Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 dark:text-slate-200">Memory Clarity Today</span>
              <span className="text-emerald-800 dark:text-emerald-400">
                {CLARITY_LABELS[clarityLevel - 1]}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setClarityLevel(lvl)}
                  className={`min-h-[44px] rounded-xl font-mono font-bold text-sm transition-colors ${
                    clarityLevel === lvl
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 dark:text-slate-200">How Much Progress I Feel</span>
              <span className="text-amber-700 dark:text-amber-400">
                {PROGRESS_LABELS[progressRating - 1]}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setProgressRating(lvl)}
                  className={`min-h-[44px] rounded-xl font-mono font-bold text-sm transition-colors ${
                    progressRating === lvl
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Title & Generous Writing Area */}
        <div className="space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 120))}
            maxLength={120}
            placeholder={
              composeMode === 'guided'
                ? `Optional Headline (default: ${currentPrompt.category})`
                : 'Give your page a title (e.g., A Bright Morning Memory)...'
            }
            className={`w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-display font-semibold text-slate-900 dark:text-white focus:outline-2 focus:outline-emerald-600 ${
              largeText ? 'text-xl' : 'text-base'
            }`}
          />

          <div className="relative">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, 5000))}
              rows={7}
              maxLength={5000}
              placeholder={
                composeMode === 'guided'
                  ? 'Write your answer here at your own pace... Every thought and memory counts!'
                  : 'Write freely about your day, your memory recovery progress, a favorite story, or anything you want to remember...'
              }
              className={`w-full p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-2 focus:outline-emerald-600 resize-y ${
                largeText ? 'text-xl' : 'text-base'
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleDictation}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                  isDictating
                    ? 'bg-rose-600 border-rose-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100'
                }`}
              >
                {isDictating ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}
                <span>{isDictating ? 'Stop Voice Typing' : 'Speak to Write'}</span>
              </button>

              {content.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => speakAffirmation(content, true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Read My Words Aloud</span>
                </button>
              )}

              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSaving || !content.trim()}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 disabled:opacity-45 text-white font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{isSaving ? 'Saving Reflection...' : 'Save to My Memory Journal'}</span>
            </button>
          </div>

          {saveBanner && (
            <div
              role="status"
              className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100 text-sm font-semibold flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{saveBanner}</span>
            </div>
          )}
        </div>
      </form>

      {/* Personal Journal Timeline */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Saved Reflections &amp; Free Writing Pages
            </div>
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white mt-0.5">
              {displayName}&apos;s Memory Recovery Timeline
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memories..."
                aria-label="Search journal entries"
                className="min-h-[42px] pl-9 pr-4 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(['all', 'guided', 'freewrite'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterType(tab)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    filterType === tab
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'guided' ? 'Recovery Q&A' : 'Free Writing'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center space-y-2">
            <BookHeart className="w-8 h-8 text-emerald-700 dark:text-emerald-400 mx-auto" />
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              No journal entries match your filter yet.
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Answer a recovery question or write freely above to begin your keepsake timeline!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="p-5 sm:p-6 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-emerald-800 dark:text-emerald-400">
                        {entry.entryType === 'guided' ? 'Recovery Question' : 'Free Writing'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">Clarity {entry.clarityLevel}/5</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">Progress {entry.progressRating}/5</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{entry.wordCount} words</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white">
                      {entry.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        speakAffirmation(
                          `${entry.title}. ${entry.promptQuestion ? entry.promptQuestion + ' ' : ''}${entry.content}`,
                          true
                        )
                      }
                      aria-label={`Read aloud ${entry.title}`}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Listen</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Delete ${entry.title}`}
                      className="min-h-[40px] min-w-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {entry.promptQuestion && (
                  <p className="text-xs sm:text-sm font-medium italic text-slate-600 dark:text-slate-300">
                    Prompt: &ldquo;{entry.promptQuestion}&rdquo;
                  </p>
                )}

                <p
                  className={`text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed ${
                    largeText ? 'text-lg' : 'text-sm sm:text-base'
                  }`}
                >
                  {entry.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
