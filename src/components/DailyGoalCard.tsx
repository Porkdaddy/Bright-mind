import React from 'react';
import { motion } from 'motion/react';
import { Check, Sparkles, Volume2 } from 'lucide-react';
import { speakAffirmation } from '../utils/feedbackEngine';

interface DailyGoalCardProps {
  displayName: string;
  todaySessionsCount: number;
  streakDays: number;
  largeText: boolean;
  onStartQuickPlay?: () => void;
}

export const DailyGoalCard: React.FC<DailyGoalCardProps> = ({
  displayName,
  todaySessionsCount,
  streakDays,
  largeText,
  onStartQuickPlay,
}) => {
  const isAchieved = todaySessionsCount >= 1;
  const progressPercent = isAchieved ? 100 : 0;

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  const encouragementLine = isAchieved
    ? `Great job, ${displayName}! You've got this — you're doing wonderful today!`
    : `You've got this, ${displayName}! Complete 1 playful memory puzzle today — you're doing wonderful.`;

  return (
    <section
      aria-label="Daily Memory Goal"
      className={`p-5 sm:p-6 rounded-3xl border transition-colors ${
        isAchieved
          ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Left: Checkmark Ring + Status Copy */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="relative shrink-0">
            <motion.div
              key={isAchieved ? 'achieved' : 'pending'}
              initial={isAchieved ? { scale: 0.7, rotate: -10 } : { scale: 1 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              aria-hidden="true"
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-colors ${
                isAchieved
                  ? 'bg-emerald-700 text-white shadow-md shadow-emerald-900/15'
                  : 'bg-amber-50 dark:bg-amber-950/50 border-2 border-dashed border-amber-400 dark:border-amber-600 text-amber-700 dark:text-amber-300'
              }`}
            >
              {isAchieved ? (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.08, type: 'spring', stiffness: 420, damping: 18 }}
                >
                  <Check className="w-8 h-8 stroke-[3]" />
                </motion.div>
              ) : (
                <span className="font-mono font-bold text-lg tabular-nums">0/1</span>
              )}
            </motion.div>
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-emerald-800 dark:text-emerald-400">
                Daily Goal
              </span>
              <span aria-hidden="true">·</span>
              <span>{todayFormatted}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {todaySessionsCount} {todaySessionsCount === 1 ? 'Session' : 'Sessions'} Today
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{streakDays}-Day Streak</span>
            </div>

            <h2
              className={`font-display font-bold text-slate-900 dark:text-white ${
                largeText ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
              }`}
            >
              {isAchieved
                ? 'Daily Goal Achieved — Checkmark Earned!'
                : 'Today’s Daily Goal: Complete 1 Memory Session'}
            </h2>

            <p
              className={`font-medium ${
                isAchieved
                  ? 'text-emerald-900 dark:text-emerald-200'
                  : 'text-slate-600 dark:text-slate-300'
              } ${largeText ? 'text-base sm:text-lg' : 'text-sm'}`}
            >
              {encouragementLine}
            </p>
          </div>
        </div>

        {/* Right: Progress Indicator + Supportive Action */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
          <div className="w-full sm:w-36 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              <span>{isAchieved ? 'Complete' : 'In Progress'}</span>
              <span className="font-bold">{progressPercent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-emerald-600"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              speakAffirmation(
                `Great job ${displayName}! You've got this! You're doing wonderful!`,
                true
              )
            }
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/70 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-4 h-4" />
            <span>Cheer Me On</span>
          </button>

          {!isAchieved && onStartQuickPlay && (
            <button
              type="button"
              onClick={onStartQuickPlay}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Start Today&apos;s Puzzle</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
