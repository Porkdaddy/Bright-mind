import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, HelpCircle, RotateCcw, Sparkles, TrendingUp, Volume2 } from 'lucide-react';
import {
  buildDifficultyCardPool,
  ConfidenceRating,
  DIFFICULTY_SPECS,
  ThemeCardItem,
  ThemeConfig,
} from '../../data/themesAndPuzzles';
import {
  getRandomAffirmation,
  playGentleChime,
  speakAffirmation,
  triggerCelebrationConfetti,
} from '../../utils/feedbackEngine';

interface WhatsMissingGameProps {
  theme: ThemeConfig;
  difficultyLevel: number;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  largeText: boolean;
  onChangeDifficulty: (newLevel: number) => void;
  onCompleteSession: (result: {
    gameType: 'missing';
    memoryDomain: 'long-term';
    accuracy: number;
    durationSeconds: number;
    hintsUsed: number;
    confidenceRating: ConfidenceRating;
  }) => void;
}

const TOTAL_ROUNDS = 3;

export const WhatsMissingGame: React.FC<WhatsMissingGameProps> = ({
  theme,
  difficultyLevel,
  soundEnabled,
  voiceEnabled,
  largeText,
  onChangeDifficulty,
  onCompleteSession,
}) => {
  const spec = DIFFICULTY_SPECS[difficultyLevel] || DIFFICULTY_SPECS[2];
  const trayCount = spec.missingTrayCount;
  const hiddenCount = spec.missingHiddenCount;

  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<'STUDY' | 'GUESS' | 'COMPLETED'>('STUDY');
  const [trayItems, setTrayItems] = useState<ThemeCardItem[]>([]);
  const [missingItems, setMissingItems] = useState<ThemeCardItem[]>([]);
  const [foundMissingIds, setFoundMissingIds] = useState<string[]>([]);
  const [choicePool, setChoicePool] = useState<ThemeCardItem[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    `Look over the ${trayCount} keepsakes on the tray! When you're ready, tap "Hide a Treasure" to play.`
  );
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [finalAccuracy, setFinalAccuracy] = useState(100);

  const setupRound = (nextRound: number) => {
    const basePool = buildDifficultyCardPool(
      theme,
      trayCount,
      difficultyLevel >= 3 ? Math.min(2, spec.lookAlikePairCount) : 0
    );
    const shuffledTray = [...basePool];
    for (let i = shuffledTray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledTray[i], shuffledTray[j]] = [shuffledTray[j], shuffledTray[i]];
    }

    const onTray = shuffledTray.slice(0, trayCount);
    const hidden = onTray.slice(0, hiddenCount);
    const onTrayIds = new Set(onTray.map((t) => t.id));

    // On Levels 2+, include visually similar look-alike cousins of the hidden item(s) as clever distractors!
    const allRemaining = [...theme.lookAlikeCards, ...theme.cards].filter((c) => !onTrayIds.has(c.id));
    const lookAlikeDistractors =
      difficultyLevel >= 2
        ? allRemaining.filter((c) =>
            hidden.some((h) => h.similarGroup && c.similarGroup === h.similarGroup)
          )
        : [];

    const distractors: ThemeCardItem[] = [];
    const seenChoiceIds = new Set(hidden.map((h) => h.id));
    for (const d of [...lookAlikeDistractors, ...allRemaining]) {
      if (distractors.length >= 3) break;
      if (!seenChoiceIds.has(d.id)) {
        distractors.push(d);
        seenChoiceIds.add(d.id);
      }
    }

    const choices = [...hidden, ...distractors];
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }

    setRound(nextRound);
    setTrayItems(onTray);
    setMissingItems(hidden);
    setFoundMissingIds([]);
    setChoicePool(choices);
    setShowClue(false);
    setPhase('STUDY');
    setStatusMessage(
      difficultyLevel >= 3
        ? `Round ${nextRound} of ${TOTAL_ROUNDS}: Look closely at each keepsake's exact details — similar look-alike decoys will appear when you guess! You've got this!`
        : `Round ${nextRound} of ${TOTAL_ROUNDS}: Take a calm look at the ${trayCount} keepsakes on the tray — you've got this!`
    );
  };

  const resetAll = () => {
    setHintsUsed(0);
    setMistakes(0);
    setStartTime(Date.now());
    setupRound(1);
  };

  useEffect(() => {
    resetAll();
  }, [theme.id, difficultyLevel]);

  const handleStartGuessing = () => {
    playGentleChime('flip', soundEnabled);
    setPhase('GUESS');
    setStatusMessage(
      hiddenCount === 1
        ? "One treasure playfully vanished from the tray! Which keepsake is missing? You've got this!"
        : `${hiddenCount} treasures playfully vanished from the tray! Spot all ${hiddenCount} missing keepsakes — you're doing wonderful!`
    );
  };

  const handleSelectChoice = (item: ThemeCardItem) => {
    if (phase !== 'GUESS' || foundMissingIds.includes(item.id)) return;

    const isMissing = missingItems.some((m) => m.id === item.id);
    if (isMissing) {
      playGentleChime('match', soundEnabled);
      const nextFound = [...foundMissingIds, item.id];
      setFoundMissingIds(nextFound);
      setShowClue(false);

      if (nextFound.length === missingItems.length) {
        if (round < TOTAL_ROUNDS) {
          const msg = `Great job! You spotted ${item.label} — you're doing wonderful! Getting Round ${round + 1} ready.`;
          setStatusMessage(msg);
          speakAffirmation(msg, voiceEnabled);
          window.setTimeout(() => setupRound(round + 1), 1000);
        } else {
          const elapsed = Math.max(6, Math.round((Date.now() - startTime) / 1000));
          const computedAcc = Math.max(72, Math.min(100, 100 - mistakes * 9));
          const confidence: ConfidenceRating =
            computedAcc >= 90 ? 'thriving' : computedAcc >= 80 ? 'confident' : 'steady';

          setFinalAccuracy(computedAcc);
          setPhase('COMPLETED');
          const victoryMsg = getRandomAffirmation('victory');
          setStatusMessage(victoryMsg);
          playGentleChime('victory', soundEnabled);
          triggerCelebrationConfetti();
          speakAffirmation(victoryMsg, voiceEnabled);

          onCompleteSession({
            gameType: 'missing',
            memoryDomain: 'long-term',
            accuracy: computedAcc,
            durationSeconds: elapsed,
            hintsUsed,
            confidenceRating: confidence,
          });
        }
      } else {
        setStatusMessage(
          `Great job spotting ${item.label}! Find ${missingItems.length - nextFound.length} more missing keepsake — you've got this!`
        );
      }
    } else {
      setMistakes((m) => m + 1);
      playGentleChime('gentle-try', soundEnabled);
      setShowClue(true);
      const nextUnfound = missingItems.find((m) => !foundMissingIds.includes(m.id));
      const msg = nextUnfound
        ? `You've got this! "${item.label}" wasn't on the tray — clue for a missing item: ${nextUnfound.clue}.`
        : getRandomAffirmation('gentleTry');
      setStatusMessage(msg);
    }
  };

  const remainingMissing = missingItems.find((m) => !foundMissingIds.includes(m.id));
  const visibleTrayOnGuess = trayItems.filter(
    (item) => !missingItems.some((m) => m.id === item.id) || foundMissingIds.includes(item.id)
  );

  return (
    <div className="space-y-6">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            All-Ages Family Game · What&apos;s Missing? · {spec.title} · Round {round} of {TOTAL_ROUNDS}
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
          {phase === 'GUESS' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setShowClue(true);
                  setHintsUsed((h) => h + 1);
                  playGentleChime('flip', soundEnabled);
                  if (remainingMissing) {
                    const msg = `Supportive Clue: Look for a ${remainingMissing.category} — ${remainingMissing.clue}.`;
                    setStatusMessage(msg);
                    speakAffirmation(msg, voiceEnabled);
                  }
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Gentle Clue</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHintsUsed((h) => h + 1);
                  setPhase('STUDY');
                  setStatusMessage('Take another calm look at the full tray — no rush at all!');
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" />
                <span>Peek Full Tray</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={resetAll}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Keepsake Tray */}
      {phase !== 'COMPLETED' && (
        <div
          className={`p-5 sm:p-7 rounded-3xl ${theme.arenaBgLight} ${theme.arenaBgDark} border border-slate-200 dark:border-slate-800 space-y-6`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              {phase === 'STUDY'
                ? `Step 1 · Study the ${trayItems.length} Keepsakes on the ${theme.name} Tray`
                : `Step 2 · ${missingItems.length - foundMissingIds.length} Treasure(s) Vanished from the Tray`}
            </span>
            {phase === 'STUDY' && (
              <button
                type="button"
                onClick={handleStartGuessing}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                I&apos;m Ready — Hide {hiddenCount === 1 ? 'a Treasure' : `${hiddenCount} Treasures`}!
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
            {(phase === 'STUDY' ? trayItems : visibleTrayOnGuess).map((item) => {
              const wasJustFound = foundMissingIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center transition-all ${
                    wasJustFound
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-600'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm'
                  }`}
                >
                  <span className="text-4xl sm:text-5xl mb-2 select-none" role="img" aria-hidden="true">
                    {item.symbol}
                  </span>
                  <span
                    className={`font-bold text-slate-900 dark:text-white ${
                      largeText ? 'text-base' : 'text-xs sm:text-sm'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {wasJustFound ? 'Found!' : item.category}
                  </span>
                </div>
              );
            })}

            {phase === 'GUESS' &&
              Array.from({ length: missingItems.length - foundMissingIds.length }, (_, idx) => (
                <div
                  key={`mystery-${idx}`}
                  className="p-4 rounded-2xl border-2 border-dashed border-amber-400 dark:border-amber-600 bg-amber-50/70 dark:bg-amber-950/30 flex flex-col items-center justify-center text-center min-h-[124px]"
                >
                  <span className="text-3xl font-display font-bold text-amber-600 dark:text-amber-400">
                    ?
                  </span>
                  <span className="text-xs font-semibold text-amber-800 dark:text-amber-200 mt-1">
                    Missing Keepsake
                  </span>
                </div>
              ))}
          </div>

          {/* Choice Picker during GUESS Phase */}
          {phase === 'GUESS' && (
            <div className="pt-5 border-t border-slate-200/80 dark:border-slate-700 space-y-4">
              {showClue && remainingMissing && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200 text-sm font-medium">
                  <strong>Gentle Clue:</strong> It is a {remainingMissing.category} — {remainingMissing.clue}.
                </div>
              )}

              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Tap the Keepsake That Vanished from the Tray:
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {choicePool.map((choice) => {
                  const isFound = foundMissingIds.includes(choice.id);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleSelectChoice(choice)}
                      disabled={isFound}
                      className={`min-h-[92px] p-4 rounded-2xl flex flex-col items-center justify-center text-center transition-all ${
                        isFound
                          ? 'bg-emerald-700 text-white border-2 border-emerald-900'
                          : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 hover:border-emerald-600 shadow-sm active:scale-[0.98]'
                      }`}
                    >
                      <span className="text-3xl mb-1.5" role="img" aria-hidden="true">
                        {choice.symbol}
                      </span>
                      <span className={`font-bold ${largeText ? 'text-base' : 'text-xs sm:text-sm'}`}>
                        {choice.label}
                      </span>
                      {isFound && <CheckCircle2 className="w-4 h-4 mt-1" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Victory Banner */}
      {phase === 'COMPLETED' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-900 text-white shadow-lg space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-emerald-200">
                Session Complete · Keepsake Tray Observation · {finalAccuracy}% Accuracy
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold">
                Great Job! You&apos;ve Got This — You&apos;re Doing Wonderful!
              </h3>
              <p className="text-emerald-100 text-sm sm:text-base max-w-2xl">
                Sharp observation and playful curiosity! You spotted every missing keepsake across all {TOTAL_ROUNDS} rounds.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakAffirmation(
                  `Great job! You've got this! You're doing wonderful — you spotted every missing keepsake with ${finalAccuracy} percent accuracy!`,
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
              onClick={resetAll}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Play Again ({spec.title})</span>
            </button>

            {difficultyLevel < 5 && (
              <button
                type="button"
                onClick={() => onChangeDifficulty(difficultyLevel + 1)}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <TrendingUp className="w-4 h-4" />
                <span>Scale Up to Level {difficultyLevel + 1}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
