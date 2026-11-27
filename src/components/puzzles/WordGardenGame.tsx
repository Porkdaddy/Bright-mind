import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, TrendingUp, Volume2 } from 'lucide-react';
import {
  ConfidenceRating,
  DIFFICULTY_SPECS,
  ThemeConfig,
  WordAssociationItem,
} from '../../data/themesAndPuzzles';
import {
  getRandomAffirmation,
  playGentleChime,
  speakAffirmation,
  triggerCelebrationConfetti,
} from '../../utils/feedbackEngine';

interface WordGardenGameProps {
  theme: ThemeConfig;
  difficultyLevel: number;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  largeText: boolean;
  onChangeDifficulty: (newLevel: number) => void;
  onCompleteSession: (result: {
    gameType: 'words';
    memoryDomain: 'long-term';
    accuracy: number;
    durationSeconds: number;
    hintsUsed: number;
    confidenceRating: ConfidenceRating;
  }) => void;
}

export const WordGardenGame: React.FC<WordGardenGameProps> = ({
  theme,
  difficultyLevel,
  soundEnabled,
  voiceEnabled,
  largeText,
  onChangeDifficulty,
  onCompleteSession,
}) => {
  const spec = DIFFICULTY_SPECS[difficultyLevel] || DIFFICULTY_SPECS[2];
  const puzzlePool = theme.wordPuzzles.slice(0, spec.wordCount);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [foundRelated, setFoundRelated] = useState<string[]>([]);
  const [hintTier, setHintTier] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [shuffledChoices, setShuffledChoices] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Select the 3 words that belong in the same memory family as the featured keepsake word.'
  );
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [finalAccuracy, setFinalAccuracy] = useState<number>(100);

  const currentItem: WordAssociationItem = puzzlePool[currentIdx] || puzzlePool[0];

  const setupRound = (idx: number) => {
    const item = puzzlePool[idx] || puzzlePool[0];
    const activeDistractors =
      difficultyLevel >= 3 && item.hardDistractors && item.hardDistractors.length > 0
        ? item.hardDistractors
        : item.distractors;
    const combined = [...item.relatedWords, ...activeDistractors];
    for (let i = combined.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    setShuffledChoices(combined);
    setFoundRelated([]);
    setHintTier(0);
  };

  const resetAll = () => {
    setCurrentIdx(0);
    setHintsUsed(0);
    setMistakes(0);
    setIsCompleted(false);
    setStartTime(Date.now());
    setStatusMessage(
      'Select the 3 words that belong in the same memory family as the featured keepsake word.'
    );
    setupRound(0);
  };

  useEffect(() => {
    resetAll();
  }, [theme.id, difficultyLevel]);

  const handleWordClick = (word: string) => {
    if (isCompleted || foundRelated.includes(word)) return;

    if (currentItem.relatedWords.includes(word)) {
      playGentleChime('match', soundEnabled);
      const nextFound = [...foundRelated, word];
      setFoundRelated(nextFound);
      setStatusMessage(`Spot on! "${word}" connects directly with ${currentItem.word}.`);

      if (nextFound.length === currentItem.relatedWords.length) {
        window.setTimeout(() => {
          if (currentIdx + 1 < puzzlePool.length) {
            const nextIdx = currentIdx + 1;
            setCurrentIdx(nextIdx);
            setupRound(nextIdx);
            const msg = getRandomAffirmation('match');
            setStatusMessage(msg);
            speakAffirmation(msg, voiceEnabled);
          } else {
            const elapsed = Math.max(6, Math.round((Date.now() - startTime) / 1000));
            const computedAcc = Math.max(75, Math.min(100, 100 - mistakes * 6));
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
              gameType: 'words',
              memoryDomain: 'long-term',
              accuracy: computedAcc,
              durationSeconds: elapsed,
              hintsUsed,
              confidenceRating: confidence,
            });
          }
        }, 650);
      }
    } else {
      setMistakes((m) => m + 1);
      playGentleChime('gentle-try', soundEnabled);
      const msg = `"${word}" belongs to a different setting — look for words connected to ${currentItem.category} (${currentItem.clue}).`;
      setStatusMessage(msg);
    }
  };

  /**
   * 4-Tier Senior Word Hint System:
   * Tier 1: Category & meaning clue
   * Tier 2: First letter of a remaining word
   * Tier 3: Highlight position in grid
   * Tier 4: Automatically select one matching word
   */
  const handleTriggerHint = () => {
    if (isCompleted) return;
    const remaining = currentItem.relatedWords.filter((w) => !foundRelated.includes(w));
    if (remaining.length === 0) return;

    const targetWord = remaining[0];
    const nextTier = (hintTier % 4) + 1;
    setHintTier(nextTier);
    setHintsUsed((h) => h + 1);
    playGentleChime('flip', soundEnabled);

    if (nextTier === 1) {
      const msg = `Hint Tier 1 (Meaning Clue): Think of "${currentItem.word}" — ${currentItem.clue}.`;
      setStatusMessage(msg);
      speakAffirmation(msg, voiceEnabled);
    } else if (nextTier === 2) {
      const msg = `Hint Tier 2 (First Letter): One of the matching words begins with the letter "${targetWord[0]}".`;
      setStatusMessage(msg);
      speakAffirmation(msg, voiceEnabled);
    } else if (nextTier === 3) {
      const idxInGrid = shuffledChoices.indexOf(targetWord) + 1;
      const msg = `Hint Tier 3 (Position Clue): Look at Tile #${idxInGrid} ("${targetWord}") highlighted in gold!`;
      setStatusMessage(msg);
      speakAffirmation(msg, voiceEnabled);
    } else {
      handleWordClick(targetWord);
    }
  };

  const nextRemainingWord = currentItem.relatedWords.find((w) => !foundRelated.includes(w));

  return (
    <div className="space-y-6">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Long-Term Semantic &amp; Word Retrieval · {spec.title} · Word {currentIdx + 1} of {puzzlePool.length}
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
            onClick={handleTriggerHint}
            disabled={isCompleted}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4" />
            <span>4-Tier Word Hint (Tier {(hintTier % 4) + 1}/4)</span>
          </button>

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

      {/* Main Semantic Word Arena */}
      <div
        className={`p-6 sm:p-8 rounded-3xl ${theme.arenaBgLight} ${theme.arenaBgDark} border border-slate-200 dark:border-slate-800 space-y-6`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div>
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              Featured Keepsake Word · {currentItem.category}
            </span>
            <h3
              className={`font-display font-bold tracking-wide text-slate-900 dark:text-white mt-0.5 ${
                largeText ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {currentItem.word}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{currentItem.clue}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs text-slate-500 dark:text-slate-400">Connected Words</div>
              <div className="text-lg font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {foundRelated.length} / {currentItem.relatedWords.length}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                speakAffirmation(`${currentItem.word}. ${currentItem.clue}`, true)
              }
              aria-label="Speak featured word and clue"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Large Senior-Accessible Word Selection Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {shuffledChoices.map((choice, idx) => {
            const isFound = foundRelated.includes(choice);
            const isHintTarget = hintTier >= 2 && choice === nextRemainingWord;
            return (
              <button
                key={choice}
                type="button"
                onClick={() => handleWordClick(choice)}
                disabled={isFound || isCompleted}
                className={`min-h-[82px] p-4 rounded-2xl font-bold transition-all flex items-center justify-between gap-3 ${
                  largeText ? 'text-xl' : 'text-base sm:text-lg'
                } ${
                  isFound
                    ? 'bg-emerald-700 text-white border-2 border-emerald-900 shadow-sm'
                    : isHintTarget
                    ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-950 dark:text-amber-100 border-2 border-amber-500 shadow-md'
                    : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 hover:border-emerald-600 shadow-sm'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{choice}</span>
                </span>
                {isFound && <CheckCircle2 className="w-5 h-5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Victory Banner */}
      {isCompleted && (
        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-900 text-white shadow-lg space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-emerald-200">
              Session Complete · Long-Term Semantic Word Retrieval · {finalAccuracy}% Accuracy
            </div>
            <h3 className="text-2xl sm:text-3xl font-display font-bold">
              Splendid Word Garden! You Connected All {puzzlePool.length} Word Families
            </h3>
            <p className="text-emerald-100 text-sm sm:text-base max-w-2xl">
              Strengthening semantic word associations helps keep everyday vocabulary and conversation fluid and confident.
            </p>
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
