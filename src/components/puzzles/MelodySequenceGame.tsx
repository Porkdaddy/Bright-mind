import React, { useEffect, useState } from 'react';
import { HelpCircle, Play, RotateCcw, Sparkles, TrendingUp, Volume2 } from 'lucide-react';
import {
  buildDifficultyCardPool,
  ConfidenceRating,
  DIFFICULTY_SPECS,
  ThemeConfig,
} from '../../data/themesAndPuzzles';
import {
  getRandomAffirmation,
  playGentleChime,
  speakAffirmation,
  triggerCelebrationConfetti,
} from '../../utils/feedbackEngine';

interface MelodySequenceGameProps {
  theme: ThemeConfig;
  difficultyLevel: number;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  largeText: boolean;
  onChangeDifficulty: (newLevel: number) => void;
  onCompleteSession: (result: {
    gameType: 'sequence';
    memoryDomain: 'short-term';
    accuracy: number;
    durationSeconds: number;
    hintsUsed: number;
    confidenceRating: ConfidenceRating;
  }) => void;
}

export const MelodySequenceGame: React.FC<MelodySequenceGameProps> = ({
  theme,
  difficultyLevel,
  soundEnabled,
  voiceEnabled,
  largeText,
  onChangeDifficulty,
  onCompleteSession,
}) => {
  const spec = DIFFICULTY_SPECS[difficultyLevel] || DIFFICULTY_SPECS[2];
  const padCount = difficultyLevel >= 4 ? 8 : 6;
  const padItems = buildDifficultyCardPool(theme, padCount, difficultyLevel >= 3 ? 2 : 0);

  const [sequence, setSequence] = useState<number[]>([]);
  const [userStep, setUserStep] = useState<number>(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [hintPad, setHintPad] = useState<number | null>(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState<boolean>(false);
  const [mistakes, setMistakes] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Watch and listen as each chime illuminates in order, then tap them back at your own pace.'
  );
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [finalAccuracy, setFinalAccuracy] = useState<number>(100);

  const playSequenceDemo = (seqToPlay: number[]) => {
    setIsPlayingDemo(true);
    setHintPad(null);
    setStatusMessage('Listening to the melody pattern... Watch the glowing tiles! You\'ve got this!');

    const stepMs = spec.sequenceSpeedMs;
    seqToPlay.forEach((padIdx, stepIdx) => {
      window.setTimeout(() => {
        setActivePad(padIdx);
        playGentleChime('note', soundEnabled, padIdx);
      }, stepIdx * stepMs + 280);

      window.setTimeout(() => {
        setActivePad(null);
        if (stepIdx === seqToPlay.length - 1) {
          setIsPlayingDemo(false);
          setStatusMessage(
            `Your turn! Tap the ${seqToPlay.length} ${theme.name} chimes in the same order — you're doing wonderful!`
          );
        }
      }, stepIdx * stepMs + Math.round(stepMs * 0.92));
    });
  };

  const startNewRound = () => {
    const newSeq: number[] = [];
    for (let i = 0; i < spec.sequenceLength; i++) {
      newSeq.push(Math.floor(Math.random() * padItems.length));
    }
    setSequence(newSeq);
    setUserStep(0);
    setMistakes(0);
    setHintsUsed(0);
    setIsCompleted(false);
    setStartTime(Date.now());
    playSequenceDemo(newSeq);
  };

  useEffect(() => {
    startNewRound();
  }, [theme.id, difficultyLevel]);

  const handlePadTap = (padIdx: number) => {
    if (isPlayingDemo || isCompleted || sequence.length === 0) return;

    setActivePad(padIdx);
    setHintPad(null);
    playGentleChime('note', soundEnabled, padIdx);
    window.setTimeout(() => setActivePad(null), 260);

    const expectedIdx = sequence[userStep];
    if (padIdx === expectedIdx) {
      const nextStep = userStep + 1;
      setUserStep(nextStep);

      if (nextStep === sequence.length) {
        // Sequence completed!
        const elapsed = Math.max(5, Math.round((Date.now() - startTime) / 1000));
        const computedAcc = Math.max(70, Math.min(100, 100 - mistakes * 8));
        const confidence: ConfidenceRating =
          computedAcc >= 90 ? 'thriving' : computedAcc >= 80 ? 'confident' : 'steady';

        setFinalAccuracy(computedAcc);
        setIsCompleted(true);
        const victoryMsg = getRandomAffirmation('victory');
        setStatusMessage(victoryMsg);
        playGentleChime('victory', soundEnabled);
        triggerCelebrationConfetti();
        speakAffirmation(victoryMsg, voiceEnabled);

        onCompleteSession({
          gameType: 'sequence',
          memoryDomain: 'short-term',
          accuracy: computedAcc,
          durationSeconds: elapsed,
          hintsUsed,
          confidenceRating: confidence,
        });
      } else {
        setStatusMessage(
          `Great note! (${nextStep} of ${sequence.length} complete) — keep going!`
        );
      }
    } else {
      setMistakes((m) => m + 1);
      playGentleChime('gentle-try', soundEnabled);
      const expectedItem = padItems[expectedIdx];
      const msg = `Gentle try! Let's look for "${expectedItem.label}" (${expectedItem.symbol}) for step ${
        userStep + 1
      }, or tap "Replay Pattern" to watch again.`;
      setStatusMessage(msg);
      speakAffirmation(`Let's try ${expectedItem.label} next.`, voiceEnabled);
    }
  };

  const handleShowNextNoteHint = () => {
    if (isPlayingDemo || isCompleted || sequence.length === 0) return;
    const nextPadIdx = sequence[userStep];
    setHintsUsed((h) => h + 1);
    setHintPad(nextPadIdx);
    playGentleChime('note', soundEnabled, nextPadIdx);
    const item = padItems[nextPadIdx];
    const msg = `Supportive Hint: Step ${userStep + 1} is "${item.label}" (${item.symbol}) — highlighted in gold below!`;
    setStatusMessage(msg);
    speakAffirmation(msg, voiceEnabled);
  };

  return (
    <div className="space-y-6">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Short-Term Sequential Working Memory · {spec.title} · Step {Math.min(userStep + 1, sequence.length)} of {sequence.length}
          </div>
          <p
            className={`mt-1 font-medium text-slate-900 dark:text-slate-100 ${
              largeText ? 'text-lg' : 'text-sm sm:text-base'
            }`}
          >
            {statusMessage}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => playSequenceDemo(sequence)}
            disabled={isPlayingDemo || isCompleted}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Play className="w-4 h-4" />
            <span>Replay Pattern</span>
          </button>

          <button
            type="button"
            onClick={handleShowNextNoteHint}
            disabled={isPlayingDemo || isCompleted}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Illuminate Next Step</span>
          </button>

          <button
            type="button"
            onClick={startNewRound}
            disabled={isPlayingDemo}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Melody</span>
          </button>
        </div>
      </div>

      {/* Sequence Step Progress Bar */}
      <div className="flex items-center gap-2">
        {sequence.map((_, idx) => {
          const isDone = idx < userStep;
          const isCurrent = idx === userStep && !isCompleted;
          return (
            <div
              key={idx}
              className={`h-3 flex-1 rounded-full transition-colors ${
                isDone
                  ? 'bg-emerald-600'
                  : isCurrent
                  ? 'bg-amber-400'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          );
        })}
      </div>

      {/* 6 or 8 Musical Lantern / Theme Pads */}
      <div
        className={`p-5 sm:p-7 rounded-3xl ${theme.arenaBgLight} ${theme.arenaBgDark} border border-slate-200/80 dark:border-slate-800`}
      >
        <div className={`grid gap-4 sm:gap-5 ${padCount === 8 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {padItems.map((item, idx) => {
            const isLit = activePad === idx;
            const isHinted = hintPad === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePadTap(idx)}
                disabled={isPlayingDemo || isCompleted}
                className={`min-h-[132px] sm:min-h-[150px] rounded-2xl p-4 flex flex-col items-center justify-center text-center transition-all duration-150 ${
                  isLit
                    ? 'bg-amber-300 dark:bg-amber-500 text-slate-950 border-2 border-slate-950 scale-[1.03] shadow-lg'
                    : isHinted
                    ? 'bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-500 shadow-md'
                    : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 shadow-sm active:scale-[0.98]'
                }`}
              >
                <span className="text-4xl sm:text-5xl mb-2 select-none" role="img" aria-hidden="true">
                  {item.symbol}
                </span>
                <span
                  className={`font-bold text-slate-900 dark:text-white ${
                    largeText ? 'text-lg' : 'text-sm sm:text-base'
                  }`}
                >
                  {item.label}
                </span>
                <span className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Chime Note {idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Victory Summary */}
      {isCompleted && (
        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-900 text-white shadow-lg space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-emerald-200">
                Session Complete · Sequential Working Memory · {finalAccuracy}% Accuracy
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold">
                Bravo! You Echoed All {sequence.length} Musical Steps
              </h3>
              <p className="text-emerald-100 text-sm sm:text-base max-w-2xl">
                Auditory and visual sequence recall strengthens short-term focus for daily conversations and multi-step routines.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakAffirmation(
                  `Bravo! You echoed all ${sequence.length} musical steps with ${finalAccuracy} percent accuracy.`,
                  true
                )
              }
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-emerald-100 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>Read Aloud</span>
            </button>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={startNewRound}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Play New Melody ({spec.title})</span>
            </button>

            {difficultyLevel < 5 && (
              <button
                type="button"
                onClick={() => onChangeDifficulty(difficultyLevel + 1)}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Scale Up to Level {difficultyLevel + 1} ({DIFFICULTY_SPECS[difficultyLevel + 1].sequenceLength} Notes)</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
