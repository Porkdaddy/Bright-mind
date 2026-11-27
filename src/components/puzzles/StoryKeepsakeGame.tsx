import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, HelpCircle, RotateCcw, Sparkles, TrendingUp, Volume2 } from 'lucide-react';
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

interface StoryKeepsakeGameProps {
  theme: ThemeConfig;
  difficultyLevel: number;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  largeText: boolean;
  onChangeDifficulty: (newLevel: number) => void;
  onCompleteSession: (result: {
    gameType: 'story';
    memoryDomain: 'long-term';
    accuracy: number;
    durationSeconds: number;
    hintsUsed: number;
    confidenceRating: ConfidenceRating;
  }) => void;
}

export const StoryKeepsakeGame: React.FC<StoryKeepsakeGameProps> = ({
  theme,
  difficultyLevel,
  soundEnabled,
  voiceEnabled,
  largeText,
  onChangeDifficulty,
  onCompleteSession,
}) => {
  const spec = DIFFICULTY_SPECS[difficultyLevel] || DIFFICULTY_SPECS[2];
  const story = theme.stories[0];
  const activeQuestions = story.questions.slice(0, spec.storyQuestionCount);

  const [phase, setPhase] = useState<'READING' | 'RECALL' | 'COMPLETED'>('READING');
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedbackText, setFeedbackText] = useState<string>(
    'Read or listen to this short storybook scene and picture the highlighted keepsakes in your mind.'
  );
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [finalAccuracy, setFinalAccuracy] = useState<number>(100);

  const resetStorySession = () => {
    setPhase('READING');
    setCurrentQIndex(0);
    setSelectedOption(null);
    setShowHint(false);
    setHintsUsed(0);
    setMistakes(0);
    setStartTime(Date.now());
    setFeedbackText(
      'Read or listen to this short storybook scene and picture the highlighted keepsakes in your mind.'
    );
  };

  useEffect(() => {
    resetStorySession();
  }, [theme.id, difficultyLevel]);

  const cleanNarrativeForSpeech = story.narrative.replace(/\*\*/g, '');

  const handleSelectOption = (option: string) => {
    const currentQ = activeQuestions[currentQIndex];
    setSelectedOption(option);

    if (option === currentQ.correctAnswer) {
      playGentleChime('match', soundEnabled);
      const msg = getRandomAffirmation('match');
      setFeedbackText(msg);
      speakAffirmation(msg, voiceEnabled);

      window.setTimeout(() => {
        if (currentQIndex + 1 < activeQuestions.length) {
          setCurrentQIndex((i) => i + 1);
          setSelectedOption(null);
          setShowHint(false);
          setFeedbackText('Wonderful recall! Here is the next story detail.');
        } else {
          const elapsed = Math.max(8, Math.round((Date.now() - startTime) / 1000));
          const computedAcc = Math.max(72, Math.min(100, 100 - mistakes * 10));
          const confidence: ConfidenceRating =
            computedAcc >= 90 ? 'thriving' : computedAcc >= 80 ? 'confident' : 'steady';

          setFinalAccuracy(computedAcc);
          setPhase('COMPLETED');
          const victoryMsg = getRandomAffirmation('victory');
          setFeedbackText(victoryMsg);
          playGentleChime('victory', soundEnabled);
          triggerCelebrationConfetti();
          speakAffirmation(victoryMsg, voiceEnabled);

          onCompleteSession({
            gameType: 'story',
            memoryDomain: 'long-term',
            accuracy: computedAcc,
            durationSeconds: elapsed,
            hintsUsed,
            confidenceRating: confidence,
          });
        }
      }, 750);
    } else {
      setMistakes((m) => m + 1);
      playGentleChime('gentle-try', soundEnabled);
      setShowHint(true);
      const msg = `Gentle try! Let's use this helpful clue: ${currentQ.gentleHint}`;
      setFeedbackText(msg);
      speakAffirmation(currentQ.gentleHint, voiceEnabled);
    }
  };

  // Render bold segments from **text**
  const renderFormattedNarrative = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        const clean = part.slice(2, -2);
        return (
          <strong
            key={idx}
            className="font-bold text-emerald-900 dark:text-emerald-300 underline decoration-amber-400 decoration-2 underline-offset-4"
          >
            {clean}
          </strong>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="space-y-6">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Long-Term Episodic &amp; Associative Recall · {spec.title} · {story.title}
          </div>
          <p
            className={`mt-1 font-medium text-slate-900 dark:text-slate-100 ${
              largeText ? 'text-lg' : 'text-sm sm:text-base'
            }`}
          >
            {feedbackText}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {phase === 'READING' && (
            <button
              type="button"
              onClick={() => speakAffirmation(cleanNarrativeForSpeech, true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen to Story</span>
            </button>
          )}

          {phase === 'RECALL' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setShowHint(true);
                  setHintsUsed((h) => h + 1);
                  const hint = activeQuestions[currentQIndex].gentleHint;
                  setFeedbackText(`Supportive Clue: ${hint}`);
                  speakAffirmation(hint, voiceEnabled);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Story Clue</span>
              </button>

              <button
                type="button"
                onClick={() => setPhase('READING')}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>Re-read Story</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={resetStorySession}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {phase === 'READING' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 relative min-h-[260px]">
            <img
              src={theme.heroImage}
              alt={theme.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-6 text-white">
              <div className="text-xs font-medium text-amber-300">{story.setting}</div>
              <h3 className="text-2xl font-display font-bold mt-1">{story.title}</h3>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                Step 1 · Read &amp; Picture the Scene at Your Own Pace
              </div>
              <p
                className={`leading-relaxed text-slate-800 dark:text-slate-100 ${
                  largeText ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                }`}
              >
                {renderFormattedNarrative(story.narrative)}
              </p>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                  Key Keepsakes to Picture Together:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {story.keepsakes.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                You can always peek back at the story if you want a reminder.
              </span>
              <button
                type="button"
                onClick={() => {
                  playGentleChime('flip', soundEnabled);
                  setPhase('RECALL');
                  setFeedbackText('Choose the detail you remember from the story.');
                }}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                I&apos;m Ready to Recall ({activeQuestions.length} Questions)
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'RECALL' && (
        <div
          className={`p-6 sm:p-8 rounded-3xl ${theme.arenaBgLight} ${theme.arenaBgDark} border border-slate-200 dark:border-slate-800 space-y-6`}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Keepsake Question {currentQIndex + 1} of {activeQuestions.length}
            </span>
            <button
              type="button"
              onClick={() => speakAffirmation(activeQuestions[currentQIndex].prompt, true)}
              className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>Read Question</span>
            </button>
          </div>

          <h3
            className={`font-display font-bold text-slate-900 dark:text-white ${
              largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {activeQuestions[currentQIndex].prompt}
          </h3>

          {showHint && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200 text-sm font-medium">
              <strong>Supportive Clue:</strong> {activeQuestions[currentQIndex].gentleHint}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeQuestions[currentQIndex].options.map((option) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === activeQuestions[currentQIndex].correctAnswer;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelectOption(option)}
                  className={`min-h-[68px] p-4 sm:p-5 rounded-2xl text-left font-semibold transition-all flex items-center justify-between gap-3 ${
                    largeText ? 'text-lg' : 'text-base'
                  } ${
                    isSelected
                      ? isCorrect
                        ? 'bg-emerald-700 text-white border-2 border-emerald-900 shadow-md'
                        : 'bg-amber-100 dark:bg-amber-950/70 text-amber-950 dark:text-amber-100 border-2 border-amber-500'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 hover:border-emerald-600 dark:hover:border-emerald-500 shadow-sm'
                  }`}
                >
                  <span>{option}</span>
                  {isSelected && isCorrect && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'COMPLETED' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-900 text-white shadow-lg space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-emerald-200">
              Session Complete · Long-Term Episodic &amp; Associative Recall · {finalAccuracy}% Accuracy
            </div>
            <h3 className="text-2xl sm:text-3xl font-display font-bold">
              Wonderful Storytelling Recall! You Remembered Every Keepsake
            </h3>
            <p className="text-emerald-100 text-sm sm:text-base max-w-2xl">
              Visualizing stories and recalling specific keepsakes builds durable long-term associative memory pathways.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={resetStorySession}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Replay Story ({spec.title})</span>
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
