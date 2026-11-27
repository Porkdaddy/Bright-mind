import React, { useEffect, useState } from 'react';
import { Eye, HelpCircle, RotateCcw, Sparkles, TrendingUp, Volume2 } from 'lucide-react';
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

interface DeckCard {
  uid: string;
  itemId: string;
  item: ThemeCardItem;
  isFlipped: boolean;
  isMatched: boolean;
  isHintHighlighted: boolean;
}

interface PairMatchGameProps {
  theme: ThemeConfig;
  difficultyLevel: number;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  largeText: boolean;
  onChangeDifficulty: (newLevel: number) => void;
  onCompleteSession: (result: {
    gameType: 'pairs';
    memoryDomain: 'short-term';
    accuracy: number;
    durationSeconds: number;
    hintsUsed: number;
    confidenceRating: ConfidenceRating;
  }) => void;
}

export const PairMatchGame: React.FC<PairMatchGameProps> = ({
  theme,
  difficultyLevel,
  soundEnabled,
  voiceEnabled,
  largeText,
  onChangeDifficulty,
  onCompleteSession,
}) => {
  const spec = DIFFICULTY_SPECS[difficultyLevel] || DIFFICULTY_SPECS[2];
  const [deck, setDeck] = useState<DeckCard[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [isPreviewing, setIsPreviewing] = useState(true);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintTier, setHintTier] = useState<number>(0);
  const [encouragement, setEncouragement] = useState<string>(
    'Take a calm look at the cards while they are face-up. No rush at all!'
  );
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [isCompleted, setIsCompleted] = useState(false);
  const [finalAccuracy, setFinalAccuracy] = useState(100);

  const initializeBoard = () => {
    const selectedItems = buildDifficultyCardPool(theme, spec.pairCount, spec.lookAlikePairCount);
    const paired: DeckCard[] = [];
    selectedItems.forEach((item, idx) => {
      paired.push({
        uid: `${item.id}-a-${idx}`,
        itemId: item.id,
        item,
        isFlipped: true,
        isMatched: false,
        isHintHighlighted: false,
      });
      paired.push({
        uid: `${item.id}-b-${idx}`,
        itemId: item.id,
        item,
        isFlipped: true,
        isMatched: false,
        isHintHighlighted: false,
      });
    });

    // Fisher-Yates shuffle
    for (let i = paired.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [paired[i], paired[j]] = [paired[j], paired[i]];
    }

    setDeck(paired);
    setSelectedIndices([]);
    setMoves(0);
    setMatches(0);
    setHintsUsed(0);
    setHintTier(0);
    setIsCompleted(false);
    setIsPreviewing(true);
    setStartTime(Date.now());
    setEncouragement(
      spec.lookAlikePairCount > 0
        ? `Watch closely! Level ${difficultyLevel} includes ${spec.lookAlikePairCount} look-alike card ${
            spec.lookAlikePairCount === 1 ? 'family' : 'families'
          } — spot the subtle differences! You've got this!`
        : `Memorize the ${spec.pairCount} pairs for ${spec.previewSeconds} seconds — or tap "Ready Now" anytime.`
    );
  };

  useEffect(() => {
    initializeBoard();
  }, [theme.id, difficultyLevel]);

  useEffect(() => {
    if (!isPreviewing || deck.length === 0) return;
    const timer = window.setTimeout(() => {
      setDeck((prev) => prev.map((c) => (c.isMatched ? c : { ...c, isFlipped: false })));
      setIsPreviewing(false);
      setEncouragement('Select any card to begin matching pairs. Use a Gentle Hint whenever you like!');
    }, spec.previewSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [isPreviewing, deck.length, spec.previewSeconds]);

  const handleCardClick = (index: number) => {
    if (isPreviewing || isCompleted) return;
    if (selectedIndices.length >= 2) return;
    const clicked = deck[index];
    if (!clicked || clicked.isFlipped || clicked.isMatched) return;

    playGentleChime('flip', soundEnabled);

    const nextDeck = deck.map((c, i) =>
      i === index ? { ...c, isFlipped: true, isHintHighlighted: false } : c
    );
    const nextSelected = [...selectedIndices, index];
    setDeck(nextDeck);
    setSelectedIndices(nextSelected);

    if (nextSelected.length === 2) {
      const [firstIdx, secondIdx] = nextSelected;
      const firstCard = nextDeck[firstIdx];
      const secondCard = nextDeck[secondIdx];
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (firstCard.itemId === secondCard.itemId) {
        // Match found!
        const nextMatches = matches + 1;
        setMatches(nextMatches);
        const msg = getRandomAffirmation('match');
        setEncouragement(`${msg} (${firstCard.item.label})`);
        playGentleChime('match', soundEnabled);
        speakAffirmation(msg, voiceEnabled);

        window.setTimeout(() => {
          setDeck((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx
                ? { ...c, isMatched: true, isFlipped: true, isHintHighlighted: false }
                : c
            )
          );
          setSelectedIndices([]);

          if (nextMatches === spec.pairCount) {
            const elapsed = Math.max(5, Math.round((Date.now() - startTime) / 1000));
            const rawAccuracy = Math.round((spec.pairCount / Math.max(spec.pairCount, nextMoves)) * 100);
            const boundedAccuracy = Math.min(100, Math.max(65, rawAccuracy + 15));
            const confidence: ConfidenceRating =
              boundedAccuracy >= 90
                ? 'thriving'
                : boundedAccuracy >= 80
                ? 'confident'
                : boundedAccuracy >= 70
                ? 'steady'
                : 'supported';

            setFinalAccuracy(boundedAccuracy);
            setIsCompleted(true);
            const victoryMsg = getRandomAffirmation('victory');
            setEncouragement(victoryMsg);
            playGentleChime('victory', soundEnabled);
            triggerCelebrationConfetti();
            speakAffirmation(victoryMsg, voiceEnabled);

            onCompleteSession({
              gameType: 'pairs',
              memoryDomain: 'short-term',
              accuracy: boundedAccuracy,
              durationSeconds: elapsed,
              hintsUsed,
              confidenceRating: confidence,
            });
          }
        }, 280);
      } else {
        // Check if player flipped two visually similar look-alike cousins!
        const isLookAlikeCousin =
          Boolean(firstCard.item.similarGroup) &&
          firstCard.item.similarGroup === secondCard.item.similarGroup;

        const msg = isLookAlikeCousin
          ? `Ooh, sharp eye! "${firstCard.item.label}" and "${secondCard.item.label}" are look-alike cousins — so close! Look for the exact match, you've got this!`
          : getRandomAffirmation('gentleTry');
        setEncouragement(msg);
        playGentleChime('gentle-try', soundEnabled);

        window.setTimeout(() => {
          setDeck((prev) =>
            prev.map((c, i) =>
              i === firstIdx || i === secondIdx ? { ...c, isFlipped: false } : c
            )
          );
          setSelectedIndices([]);
        }, isLookAlikeCousin ? 1250 : 950);
      }
    }
  };

  /**
   * 4-Tier Senior Supportive Hint System:
   * Tier 1: Category & Clue prompt for an unmatched pair
   * Tier 2: Highlight the matching pair's positions with a golden border
   * Tier 3: Brief 2-second Gentle Peek of all remaining cards
   * Tier 4: Auto-reveal one matching card face-up
   */
  const handleSupportiveHint = () => {
    if (isPreviewing || isCompleted) return;
    const unmatchedIndices = deck
      .map((c, idx) => (!c.isMatched ? idx : -1))
      .filter((idx) => idx !== -1);
    if (unmatchedIndices.length < 2) return;

    const nextTier = (hintTier % 4) + 1;
    setHintTier(nextTier);
    setHintsUsed((h) => h + 1);
    playGentleChime('flip', soundEnabled);

    if (selectedIndices.length === 1) {
      // User already flipped 1 card: highlight its partner!
      const openIdx = selectedIndices[0];
      const targetItemId = deck[openIdx].itemId;
      const partnerIdx = deck.findIndex(
        (c, idx) => idx !== openIdx && c.itemId === targetItemId && !c.isMatched
      );
      if (partnerIdx !== -1) {
        setDeck((prev) =>
          prev.map((c, idx) => (idx === partnerIdx ? { ...c, isHintHighlighted: true } : c))
        );
        const clueText = `Look for the glowing golden card — that's the matching ${deck[openIdx].item.label}!`;
        setEncouragement(clueText);
        speakAffirmation(clueText, voiceEnabled);
        return;
      }
    }

    const firstUnmatched = deck[unmatchedIndices[0]];
    const pairIndices = deck
      .map((c, idx) => (c.itemId === firstUnmatched.itemId ? idx : -1))
      .filter((idx) => idx !== -1);

    if (nextTier === 1) {
      const msg = `Hint Tier 1 (Category Clue): Try finding the "${firstUnmatched.item.label}" (${firstUnmatched.item.category}) — ${firstUnmatched.item.clue}.`;
      setEncouragement(msg);
      speakAffirmation(msg, voiceEnabled);
    } else if (nextTier === 2) {
      setDeck((prev) =>
        prev.map((c, idx) => ({
          ...c,
          isHintHighlighted: pairIndices.includes(idx),
        }))
      );
      const msg = `Hint Tier 2 (Position Glow): The two glowing golden cards hold the ${firstUnmatched.item.label} pair!`;
      setEncouragement(msg);
      speakAffirmation(msg, voiceEnabled);
    } else if (nextTier === 3) {
      setIsPreviewing(true);
      setDeck((prev) => prev.map((c) => ({ ...c, isFlipped: true })));
      const msg = 'Hint Tier 3 (Gentle Peek): Peeking at the board for 2.5 seconds. Take a relaxed look!';
      setEncouragement(msg);
      window.setTimeout(() => {
        setDeck((prev) => prev.map((c) => (c.isMatched ? c : { ...c, isFlipped: false })));
        setIsPreviewing(false);
      }, 2500);
    } else {
      const firstPairIdx = pairIndices[0];
      setDeck((prev) =>
        prev.map((c, idx) =>
          idx === firstPairIdx
            ? { ...c, isFlipped: true, isHintHighlighted: true }
            : idx === pairIndices[1]
            ? { ...c, isHintHighlighted: true }
            : c
        )
      );
      setSelectedIndices([firstPairIdx]);
      const msg = `Hint Tier 4 (Assisted Match): We turned over the first ${firstUnmatched.item.label} and highlighted its partner!`;
      setEncouragement(msg);
      speakAffirmation(msg, voiceEnabled);
    }
  };

  const gridColsClass =
    spec.pairCount <= 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : spec.pairCount <= 6
      ? 'grid-cols-3 sm:grid-cols-4'
      : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6';

  return (
    <div className="space-y-6">
      {/* Unobtrusive Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Short-Term Spatial Working Memory · {spec.title} · {matches}/{spec.pairCount} Pairs Found
            {spec.lookAlikePairCount > 0 && (
              <span>
                {' '}· Look-Alike Challenge Active ({spec.lookAlikePairCount}{' '}
                {spec.lookAlikePairCount === 1 ? 'Cousin Pair' : 'Cousin Pairs'})
              </span>
            )}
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
          {isPreviewing && (
            <button
              type="button"
              onClick={() => {
                setDeck((prev) => prev.map((c) => (c.isMatched ? c : { ...c, isFlipped: false })));
                setIsPreviewing(false);
                setEncouragement('Cards turned over — tap any card to start matching!');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              <span>Ready Now</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSupportiveHint}
            disabled={isPreviewing || isCompleted}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/70 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Gentle Hint (Tier {(hintTier % 4) + 1}/4)</span>
          </button>

          <button
            type="button"
            onClick={initializeBoard}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Deal</span>
          </button>
        </div>
      </div>

      {/* Interactive Card Arena */}
      <div
        className={`p-5 sm:p-7 rounded-3xl ${theme.arenaBgLight} ${theme.arenaBgDark} border border-slate-200/80 dark:border-slate-800 transition-colors`}
      >
        <div className={`grid ${gridColsClass} gap-3.5 sm:gap-4`}>
          {deck.map((card, index) => {
            const showFace = card.isFlipped || card.isMatched;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardClick(index)}
                aria-label={
                  showFace
                    ? `${card.item.label}, ${card.item.category}`
                    : `Memory card ${index + 1}, face down`
                }
                className={`group relative min-h-[116px] sm:min-h-[136px] rounded-2xl p-3 flex flex-col items-center justify-center text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  showFace
                    ? card.isMatched
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-600 dark:border-emerald-500 shadow-sm'
                      : 'bg-white dark:bg-slate-800 border-2 border-slate-900 dark:border-white shadow-md scale-[1.01]'
                    : card.isHintHighlighted
                    ? 'bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-500 shadow-md'
                    : 'bg-white/95 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 hover:-translate-y-0.5 shadow-sm'
                }`}
              >
                {showFace ? (
                  <>
                    <span
                      className={`${largeText ? 'text-5xl' : 'text-4xl sm:text-5xl'} select-none mb-2`}
                      role="img"
                      aria-hidden="true"
                    >
                      {card.item.symbol}
                    </span>
                    <span
                      className={`font-bold text-slate-900 dark:text-white leading-tight ${
                        largeText ? 'text-base' : 'text-xs sm:text-sm'
                      }`}
                    >
                      {card.item.label}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {card.item.detailTag ? `${card.item.category} · ${card.item.detailTag}` : card.item.category}
                    </span>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 font-display font-bold text-sm">
                      {index + 1}
                    </div>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {card.isHintHighlighted ? 'Glowing Clue' : 'Tap to Reveal'}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Round Summary & Adaptive Difficulty Scaling Banner */}
      {isCompleted && (
        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-900 text-white shadow-lg space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-emerald-200">
                Session Complete · Short-Term Spatial Recall · {finalAccuracy}% Accuracy · {moves} Moves
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold">
                Wonderful Focus! You Matched All {spec.pairCount} {theme.name} Pairs
              </h3>
              <p className="text-emerald-100 text-sm sm:text-base max-w-2xl">
                Every pair you connect reinforces visual-spatial working memory. Your progress has been saved to your personal journal and caregiver summary.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakAffirmation(
                  `Wonderful focus! You matched all ${spec.pairCount} pairs with ${finalAccuracy} percent accuracy.`,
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
              onClick={initializeBoard}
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
                <span>Scale Up to Level {difficultyLevel + 1} ({DIFFICULTY_SPECS[difficultyLevel + 1].pairCount} Pairs)</span>
              </button>
            )}

            {difficultyLevel > 1 && (
              <button
                type="button"
                onClick={() => onChangeDifficulty(difficultyLevel - 1)}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-emerald-600 hover:bg-emerald-800 text-emerald-100 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
              >
                Try Gentler Pace (Level {difficultyLevel - 1})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
