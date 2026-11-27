import React, { useEffect, useState } from 'react';
import { Eye, HelpCircle, RotateCcw, Sparkles, TrendingUp, Volume2 } from 'lucide-react';
import {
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

interface PatternMosaicGameProps {
  theme: ThemeConfig;
  difficultyLevel: number;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  largeText: boolean;
  onChangeDifficulty: (newLevel: number) => void;
  onCompleteSession: (result: {
    gameType: 'mosaic';
    memoryDomain: 'short-term';
    accuracy: number;
    durationSeconds: number;
    hintsUsed: number;
    confidenceRating: ConfidenceRating;
  }) => void;
}

export const PatternMosaicGame: React.FC<PatternMosaicGameProps> = ({
  theme,
  difficultyLevel,
  soundEnabled,
  voiceEnabled,
  largeText,
  onChangeDifficulty,
  onCompleteSession,
}) => {
  const spec = DIFFICULTY_SPECS[difficultyLevel] || DIFFICULTY_SPECS[2];
  const gridSize = spec.mosaicGridSize;
  const totalCells = gridSize * gridSize;
  const targetCount = spec.mosaicLitCount;
  const totalRounds = spec.mosaicRounds;
  const decoyCount = difficultyLevel >= 5 ? 3 : difficultyLevel >= 3 ? 2 : 0;
  const featuredSymbol = theme.cards[0]?.symbol || '🌻';
  const featuredLabel = theme.cards[0]?.label || 'Sunbeam';
  const decoyCard = theme.lookAlikeCards[0] || theme.cards[1];
  const decoySymbol = decoyCard?.symbol || '🌼';
  const decoyLabel = decoyCard?.label || 'Look-Alike Cousin';

  const [round, setRound] = useState(1);
  const [targetCells, setTargetCells] = useState<number[]>([]);
  const [decoyCells, setDecoyCells] = useState<number[]>([]);
  const [foundCells, setFoundCells] = useState<number[]>([]);
  const [gentleMissCell, setGentleMissCell] = useState<number | null>(null);
  const [hintCell, setHintCell] = useState<number | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(true);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [encouragement, setEncouragement] = useState<string>(
    `Watch where the ${targetCount} glowing ${featuredLabel} tiles light up! You've got this!`
  );
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [isCompleted, setIsCompleted] = useState(false);
  const [finalAccuracy, setFinalAccuracy] = useState(100);

  const generateRound = (nextRoundNumber: number) => {
    const indices = Array.from({ length: totalCells }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const chosen = indices.slice(0, targetCount);
    const decoys = decoyCount > 0 ? indices.slice(targetCount, targetCount + decoyCount) : [];

    setRound(nextRoundNumber);
    setTargetCells(chosen);
    setDecoyCells(decoys);
    setFoundCells([]);
    setGentleMissCell(null);
    setHintCell(null);
    setIsPreviewing(true);
    setEncouragement(
      decoyCount > 0
        ? `Round ${nextRoundNumber} of ${totalRounds}: Remember ONLY the ${targetCount} ${featuredLabel} (${featuredSymbol}) tiles — ignore the look-alike ${decoyLabel} (${decoySymbol}) decoys! You've got this!`
        : `Round ${nextRoundNumber} of ${totalRounds}: Picture the ${targetCount} glowing ${featuredLabel} spots — you're doing wonderful!`
    );
  };

  const resetGame = () => {
    setMistakes(0);
    setHintsUsed(0);
    setIsCompleted(false);
    setStartTime(Date.now());
    generateRound(1);
  };

  useEffect(() => {
    resetGame();
  }, [theme.id, difficultyLevel]);

  useEffect(() => {
    if (!isPreviewing || targetCells.length === 0) return;
    const timer = window.setTimeout(() => {
      setIsPreviewing(false);
      setEncouragement(
        `Your turn! Tap the ${targetCount} glowing spots you remember. You've got this!`
      );
    }, spec.previewSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [isPreviewing, targetCells, spec.previewSeconds, targetCount]);

  const handleCellTap = (cellIndex: number) => {
    if (isPreviewing || isCompleted || foundCells.includes(cellIndex)) return;

    if (targetCells.includes(cellIndex)) {
      playGentleChime('match', soundEnabled);
      const nextFound = [...foundCells, cellIndex];
      setFoundCells(nextFound);
      setHintCell(null);
      setGentleMissCell(null);

      if (nextFound.length === targetCells.length) {
        if (round < totalRounds) {
          const msg = `Great job! You're doing wonderful — ready for Round ${round + 1}!`;
          setEncouragement(msg);
          speakAffirmation(msg, voiceEnabled);
          window.setTimeout(() => {
            generateRound(round + 1);
          }, 950);
        } else {
          const elapsed = Math.max(6, Math.round((Date.now() - startTime) / 1000));
          const totalTargets = targetCount * totalRounds;
          const computedAcc = Math.max(
            70,
            Math.min(100, Math.round((totalTargets / (totalTargets + mistakes)) * 100))
          );
          const confidence: ConfidenceRating =
            computedAcc >= 90 ? 'thriving' : computedAcc >= 80 ? 'confident' : 'steady';

          setFinalAccuracy(computedAcc);
          setIsCompleted(true);
          const victoryMsg = getRandomAffirmation('victory');
          setEncouragement(victoryMsg);
          playGentleChime('victory', soundEnabled);
          triggerCelebrationConfetti();
          speakAffirmation(victoryMsg, voiceEnabled);

          onCompleteSession({
            gameType: 'mosaic',
            memoryDomain: 'short-term',
            accuracy: computedAcc,
            durationSeconds: elapsed,
            hintsUsed,
            confidenceRating: confidence,
          });
        }
      } else {
        setEncouragement(
          `Great job! (${nextFound.length} of ${targetCount} glowing spots found) — you're doing wonderful!`
        );
      }
    } else {
      const hitDecoy = decoyCells.includes(cellIndex);
      setMistakes((m) => m + 1);
      setGentleMissCell(cellIndex);
      playGentleChime('gentle-try', soundEnabled);
      const msg = hitDecoy
        ? `Ooh, tricky look-alike! That spot had the ${decoyLabel} (${decoySymbol}) decoy — look for ${featuredLabel} (${featuredSymbol})! You've got this!`
        : getRandomAffirmation('gentleTry');
      setEncouragement(msg);
      window.setTimeout(() => setGentleMissCell(null), 750);
    }
  };

  const handleGentleHint = () => {
    if (isPreviewing || isCompleted) return;
    const remaining = targetCells.filter((c) => !foundCells.includes(c));
    if (remaining.length === 0) return;

    setHintsUsed((h) => h + 1);
    playGentleChime('flip', soundEnabled);
    setHintCell(remaining[0]);
    const msg = "You've got this! We gently illuminated one of the hidden tiles in gold for you.";
    setEncouragement(msg);
    speakAffirmation(msg, voiceEnabled);
  };

  const handlePeekAgain = () => {
    if (isPreviewing || isCompleted) return;
    setHintsUsed((h) => h + 1);
    setIsPreviewing(true);
    setEncouragement("Here's a friendly peek at the pattern — you're doing wonderful!");
  };

  const gridColsClass =
    gridSize === 3 ? 'grid-cols-3' : gridSize === 4 ? 'grid-cols-4' : 'grid-cols-5';

  return (
    <div className="space-y-6">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            All-Ages Spatial Pattern Game · {spec.title} · Round {round} of {totalRounds} · {foundCells.length}/{targetCount} Found
            {decoyCount > 0 && <span> · Look-Alike Decoys Active ({decoySymbol})</span>}
          </div>
          <p
            className={`mt-1 font-medium text-slate-900 dark:text-slate-100 ${
              largeText ? 'text-lg' : 'text-sm sm:text-base'
            }`}
          >
            {encouragement}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isPreviewing ? (
            <button
              type="button"
              onClick={() => {
                setIsPreviewing(false);
                setEncouragement(`Your turn! Tap the ${targetCount} ${featuredLabel} (${featuredSymbol}) spots you remember.`);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              <span>Ready Now</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePeekAgain}
              disabled={isCompleted}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              <span>Peek Pattern</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleGentleHint}
            disabled={isPreviewing || isCompleted}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Glow Clue</span>
          </button>

          <button
            type="button"
            onClick={resetGame}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Interactive Glowing Mosaic Grid */}
      <div
        className={`p-5 sm:p-8 rounded-3xl ${theme.arenaBgLight} ${theme.arenaBgDark} border border-slate-200/80 dark:border-slate-800 flex justify-center`}
      >
        <div className={`grid ${gridColsClass} gap-3 sm:gap-4 w-full max-w-lg`}>
          {Array.from({ length: totalCells }, (_, idx) => {
            const isTarget = targetCells.includes(idx);
            const isDecoy = decoyCells.includes(idx);
            const isFound = foundCells.includes(idx);
            const showGlow = (isPreviewing && isTarget) || isFound;
            const showDecoyPreview = isPreviewing && isDecoy;
            const isHinted = !isPreviewing && hintCell === idx;
            const isGentleMiss = gentleMissCell === idx;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleCellTap(idx)}
                aria-label={
                  showGlow
                    ? `Tile ${idx + 1}, glowing ${featuredLabel}`
                    : showDecoyPreview
                    ? `Tile ${idx + 1}, decoy ${decoyLabel}`
                    : `Tile ${idx + 1}, unrevealed`
                }
                className={`aspect-square min-h-[72px] sm:min-h-[96px] rounded-2xl flex flex-col items-center justify-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  showGlow
                    ? 'bg-emerald-600 dark:bg-emerald-700 text-white border-2 border-emerald-800 shadow-md scale-[1.02]'
                    : showDecoyPreview
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 border-2 border-amber-400 shadow-sm'
                    : isHinted
                    ? 'bg-amber-100 dark:bg-amber-950/70 border-2 border-amber-500 text-amber-900 dark:text-amber-200 shadow-md'
                    : isGentleMiss
                    ? 'bg-amber-50 dark:bg-slate-800 border-2 border-amber-400 text-slate-600'
                    : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-emerald-500 shadow-sm active:scale-[0.97]'
                }`}
              >
                {showGlow ? (
                  <span className="text-3xl sm:text-4xl select-none" role="img" aria-hidden="true">
                    {featuredSymbol}
                  </span>
                ) : showDecoyPreview ? (
                  <div className="flex flex-col items-center">
                    <span className="text-2xl sm:text-3xl select-none opacity-90" role="img" aria-hidden="true">
                      {decoySymbol}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-tight">Decoy</span>
                  </div>
                ) : isHinted ? (
                  <span className="text-xs font-bold">Glowing Clue</span>
                ) : (
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                    {idx + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Victory Banner */}
      {isCompleted && (
        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-900 text-white shadow-lg space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-emerald-200">
                Session Complete · Firefly Pattern Mosaic · {finalAccuracy}% Accuracy
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold">
                Great Job! You&apos;ve Got This — You&apos;re Doing Wonderful!
              </h3>
              <p className="text-emerald-100 text-sm sm:text-base max-w-2xl">
                You completed all {totalRounds} glowing mosaic patterns with joyful focus. This fun spatial puzzle sharpens visual memory for players of every age.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakAffirmation(
                  `Great job! You've got this! You're doing wonderful — you completed all ${totalRounds} pattern mosaics with ${finalAccuracy} percent accuracy!`,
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
              onClick={resetGame}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Play New Mosaic ({spec.title})</span>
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
