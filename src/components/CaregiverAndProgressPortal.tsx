import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Heart,
  Lock,
  MessageSquareHeart,
  Search,
  Send,
  Share2,
  ShieldCheck,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import {
  ConfidenceRating,
  DIFFICULTY_SPECS,
  GameType,
  MemoryDomain,
  THEMES,
  ThemeId,
} from '../data/themesAndPuzzles';
import { speakAffirmation } from '../utils/feedbackEngine';

export interface SessionRecord {
  id: string;
  gameType: GameType;
  memoryDomain: MemoryDomain;
  themeId: ThemeId;
  difficultyLevel: number;
  accuracy: number;
  durationSeconds: number;
  hintsUsed: number;
  confidenceRating: ConfidenceRating;
  dateLabel: string;
}

export interface CareNoteRecord {
  id: string;
  authorName: string;
  relationship: string;
  message: string;
  dateLabel: string;
}

export interface CareShareData {
  ownerId: string;
  patientName: string;
  shareCode: string;
  preferredTheme: ThemeId;
  difficultyLevel: number;
  shortTermScore: number;
  longTermScore: number;
  totalSessions: number;
  streakDays: number;
  recentGameType: GameType;
}

interface CaregiverAndProgressPortalProps {
  mode: 'progress' | 'caregiver';
  displayName: string;
  shareCode: string;
  difficultyLevel: number;
  shortTermScore: number;
  longTermScore: number;
  streakDays: number;
  totalSessions: number;
  sessions: SessionRecord[];
  careNotes: CareNoteRecord[];
  isSignedIn: boolean;
  voiceEnabled: boolean;
  onSignIn: () => void;
  onLookupCareShare: (code: string) => Promise<CareShareData | null>;
  onSendCareNote: (input: {
    recipientUid: string;
    shareCode: string;
    authorName: string;
    relationship: string;
    message: string;
  }) => Promise<boolean>;
}

const GAME_LABELS: Record<GameType, string> = {
  pairs: 'Visual Pair Sanctuary',
  sequence: 'Melody & Lantern Echo',
  story: 'Storybook Keepsake Recall',
  words: 'Word & Category Garden',
  mosaic: 'Firefly Pattern Mosaic',
  missing: "Keepsake Tray: What's Missing?",
};

export const CaregiverAndProgressPortal: React.FC<CaregiverAndProgressPortalProps> = ({
  mode,
  displayName,
  shareCode,
  difficultyLevel,
  shortTermScore,
  longTermScore,
  streakDays,
  totalSessions,
  sessions,
  careNotes,
  isSignedIn,
  voiceEnabled,
  onSignIn,
  onLookupCareShare,
  onSendCareNote,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [domainFilter, setDomainFilter] = useState<'all' | 'short-term' | 'long-term'>('all');

  // Caregiver lookup state
  const [lookupInput, setLookupInput] = useState(shareCode);
  const [lookedUpSnapshot, setLookedUpSnapshot] = useState<CareShareData | null>(null);
  const [lookupStatus, setLookupStatus] = useState<string>('');
  const [isLookingUp, setIsLookingUp] = useState(false);

  // Caregiver note form state
  const [authorName, setAuthorName] = useState('');
  const [relationship, setRelationship] = useState('Family Caregiver');
  const [noteMessage, setNoteMessage] = useState('');
  const [noteStatus, setNoteStatus] = useState<string>('');
  const [isSendingNote, setIsSendingNote] = useState(false);

  const filteredSessions = sessions.filter((s) =>
    domainFilter === 'all' ? true : s.memoryDomain === domainFilter
  );

  const handleCopyShareCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareCode).catch(() => {});
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleExportCSV = () => {
    const headers = [
      'Session ID',
      'Activity',
      'Memory Domain',
      'Theme',
      'Difficulty Level',
      'Accuracy (%)',
      'Duration (s)',
      'Supportive Hints',
      'Confidence Outcome',
      'Recorded Time',
    ];
    const rows = sessions.map((s) => [
      s.id,
      GAME_LABELS[s.gameType],
      s.memoryDomain,
      THEMES[s.themeId]?.name || s.themeId,
      `Level ${s.difficultyLevel}`,
      `${s.accuracy}%`,
      `${s.durationSeconds}s`,
      `${s.hintsUsed}`,
      s.confidenceRating,
      s.dateLabel,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.map((v) => `"${v}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `brightmind-cognitive-progress-${shareCode}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSearchShareCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (cleaned.length < 6) {
      setLookupStatus('Please enter a valid 6 to 16 character Share Code (for example: BM-849201).');
      return;
    }
    setIsLookingUp(true);
    setLookupStatus('Looking up shared cognitive summary...');
    const found = await onLookupCareShare(cleaned);
    setIsLookingUp(false);
    if (found) {
      setLookedUpSnapshot(found);
      setLookupStatus(`Connected to ${found.patientName}'s live cognitive summary.`);
    } else {
      setLookupStatus(
        'No cloud snapshot found for that code yet, or showing local preview for your current device.'
      );
    }
  };

  const handleSubmitEncouragement = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAuthor = authorName.trim().slice(0, 80);
    const trimmedRel = relationship.trim().slice(0, 40);
    const trimmedMsg = noteMessage.trim().slice(0, 280);

    if (!trimmedAuthor || !trimmedMsg) {
      setNoteStatus('Please enter your name and an encouraging message.');
      return;
    }

    setIsSendingNote(true);
    const targetUid = lookedUpSnapshot?.ownerId || 'local-user';
    const targetCode = lookedUpSnapshot?.shareCode || shareCode;
    const ok = await onSendCareNote({
      recipientUid: targetUid,
      shareCode: targetCode,
      authorName: trimmedAuthor,
      relationship: trimmedRel || 'Caregiver',
      message: trimmedMsg,
    });
    setIsSendingNote(false);

    if (ok) {
      setNoteMessage('');
      setNoteStatus('Encouragement note delivered! It will appear on their BrightMind dashboard.');
    } else {
      setNoteStatus('Saved locally. Sign in with Google to send cloud caregiver notes across devices.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Short-Term Working Memory
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-mono font-bold tabular-nums text-emerald-800 dark:text-emerald-400">
              {shortTermScore}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Spatial &amp; Sequence</span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all"
              style={{ width: `${shortTermScore}%` }}
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Long-Term Associative Recall
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
              {longTermScore}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Story &amp; Semantic</span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all"
              style={{ width: `${longTermScore}%` }}
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Current Adaptive Tier
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-mono font-bold tabular-nums text-slate-900 dark:text-white">
              Level {difficultyLevel}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">of 5 Tiers</span>
          </div>
          <div className="mt-3 text-xs text-slate-600 dark:text-slate-300 truncate">
            {DIFFICULTY_SPECS[difficultyLevel]?.title}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Consistency &amp; Completed Sessions
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-mono font-bold tabular-nums text-slate-900 dark:text-white">
              {streakDays} Days
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {totalSessions} Total
            </span>
          </div>
          <div className="mt-3 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            Steady daily practice active
          </div>
        </div>
      </div>

      {/* Secure Caregiver Data Sharing & Lookup Section */}
      {mode === 'caregiver' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Patient's Secure Share Code Card */}
          <div className="lg:col-span-5 p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero-PII Encrypted Caregiver Sharing</span>
              </div>
              <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                Share Progress with a Loved One or Clinician
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Share this private Caregiver Code with a family member or care partner. It shares only cognitive scores, difficulty progress, and favorite themes — never private emails, phone numbers, or addresses.
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {displayName}&apos;s Caregiver Share Code
                  </div>
                  <div className="text-2xl font-mono font-bold tracking-wider text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {shareCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyShareCode}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleExportCSV}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download CSV Clinical Log</span>
              </button>

              {!isSignedIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Sign In to Sync Cloud Code</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Caregiver Lookup & Encouragement Note Sender */}
          <div className="lg:col-span-7 p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Share2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Caregiver Companion Lookup &amp; Encouragement</span>
              </div>
              <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mt-1">
                Connect to a Loved One&apos;s Share Code
              </h3>
            </div>

            <form onSubmit={handleSearchShareCode} className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
                  placeholder="Enter Share Code (e.g. BM-849201)"
                  maxLength={16}
                  aria-label="Caregiver Share Code"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-emerald-600"
                />
              </div>
              <button
                type="submit"
                disabled={isLookingUp}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs hover:opacity-90 transition-opacity flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>{isLookingUp ? 'Checking...' : 'View Shared Summary'}</span>
              </button>
            </form>

            {lookupStatus && (
              <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                {lookupStatus}
              </p>
            )}

            {lookedUpSnapshot && (
              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-2">
                <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  Live Shared Snapshot · {lookedUpSnapshot.patientName} ({lookedUpSnapshot.shareCode})
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 font-mono tabular-nums">
                  Short-Term Recall: {lookedUpSnapshot.shortTermScore}% · Long-Term Recall: {lookedUpSnapshot.longTermScore}% · Tier: Level {lookedUpSnapshot.difficultyLevel} · Streak: {lookedUpSnapshot.streakDays} Days
                </div>
              </div>
            )}

            {/* Send Positive Encouragement Note */}
            <form
              onSubmit={handleSubmitEncouragement}
              className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <MessageSquareHeart className="w-4 h-4 text-rose-600" />
                <span>Send a Warm Encouragement Note to Their Dashboard</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your Name (e.g. Sarah)"
                  maxLength={80}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="Relationship (e.g. Daughter, Care Partner)"
                  maxLength={40}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={noteMessage}
                  onChange={(e) => setNoteMessage(e.target.value)}
                  placeholder="Write an uplifting note (e.g. So proud of your 4-day memory streak, Dad!)"
                  maxLength={280}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={isSendingNote}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSendingNote ? 'Sending...' : 'Send Note'}</span>
                </button>
              </div>

              {noteStatus && (
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {noteStatus}
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Family & Caregiver Encouragement Notes Wall */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Circle of Support · Family &amp; Caregiver Notes
            </div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mt-0.5">
              Words of Encouragement for {displayName}
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {careNotes.map((note) => (
            <div
              key={note.id}
              className="p-4 sm:p-5 rounded-2xl bg-amber-50/60 dark:bg-slate-800/70 border border-amber-200/80 dark:border-slate-700 flex flex-col justify-between gap-3"
            >
              <p className="text-slate-900 dark:text-slate-100 font-medium text-sm sm:text-base leading-relaxed">
                &ldquo;{note.message}&rdquo;
              </p>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber-200/60 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                  <Heart className="w-3.5 h-3.5 text-rose-600" />
                  <span>
                    {note.authorName} · {note.relationship} · {note.dateLabel}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakAffirmation(
                      `Note from ${note.authorName}, your ${note.relationship}: ${note.message}`,
                      voiceEnabled || true
                    )
                  }
                  className="min-h-[36px] px-2.5 py-1 rounded-lg hover:bg-amber-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Longitudinal Session History Table / Log */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Cognitive Session Journal · Short-Term &amp; Long-Term Domains
            </div>
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mt-0.5">
              Recent Memory Exercise Log
            </h3>
          </div>

          {/* Interactive Filter Controls (Segmented Buttons) */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setDomainFilter('all')}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                domainFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All Domains ({sessions.length})
            </button>
            <button
              type="button"
              onClick={() => setDomainFilter('short-term')}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                domainFilter === 'short-term'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Short-Term Memory
            </button>
            <button
              type="button"
              onClick={() => setDomainFilter('long-term')}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                domainFilter === 'long-term'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Long-Term Recall
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredSessions.map((session) => {
            const themeObj = THEMES[session.themeId] || THEMES.botanical;
            return (
              <div
                key={session.id}
                className="py-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    {GAME_LABELS[session.gameType]}
                  </div>
                  {/* Zero-Pill Metadata Discipline: Clean unboxed text with · separators */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {session.memoryDomain === 'short-term'
                        ? 'Short-Term Working Memory'
                        : 'Long-Term Associative Recall'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{themeObj.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>Level {session.difficultyLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{session.dateLabel}</span>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-right font-mono tabular-nums">
                  <div>
                    <div className="text-xs font-sans text-slate-500 dark:text-slate-400">
                      Accuracy
                    </div>
                    <div className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                      {session.accuracy}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-sans text-slate-500 dark:text-slate-400">
                      Duration
                    </div>
                    <div className="text-base font-semibold text-slate-800 dark:text-slate-200">
                      {session.durationSeconds}s
                    </div>
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-xs font-sans text-slate-500 dark:text-slate-400">
                      Confidence
                    </div>
                    <div className="text-xs font-sans font-semibold capitalize text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{session.confidenceRating}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
