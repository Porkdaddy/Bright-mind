import confetti from 'canvas-confetti';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a gentle, calming musical chime using Web Audio API oscillators.
 */
export function playGentleChime(
  type: 'flip' | 'match' | 'gentle-try' | 'victory' | 'note',
  soundEnabled: boolean,
  noteIndex = 0
): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'flip') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(392, now); // G4
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.09);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'note') {
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]; // C4 D4 E4 G4 A4 C5
    const freq = pentatonic[noteIndex % pentatonic.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  } else if (type === 'match') {
    const notes = [523.25, 659.25]; // C5 -> E5 warm interval
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.12, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.3);
    });
  } else if (type === 'gentle-try') {
    // Soft, comforting low hum — never harsh or buzzer-like
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(329.63, now); // E4
    osc.frequency.exponentialRampToValueAtTime(293.66, now + 0.18); // D4
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } else if (type === 'victory') {
    const chord = [261.63, 329.63, 392.0, 523.25]; // C Major warm arpeggio
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.14, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.58);
    });
  }
}

/**
 * Triggers a gentle, uplifting confetti burst for positive reinforcement.
 */
export function triggerCelebrationConfetti(): void {
  try {
    confetti({
      particleCount: 55,
      spread: 68,
      origin: { y: 0.65 },
      colors: ['#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#A855F7'],
      disableForReducedMotion: true,
    });
  } catch {
    // Fallback if canvas is unavailable
  }
}

/**
 * Speaks a warm, concise affirmation using Web Speech API if voiceEnabled is true.
 */
export function speakAffirmation(text: string, voiceEnabled: boolean): void {
  if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92; // Calm, unhurried cadence for clarity
    utterance.pitch = 1.02;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export const POSITIVE_AFFIRMATIONS = {
  match: [
    "Great job! You're doing wonderful — your memory is shining!",
    "You've got this! Beautifully spotted — every match builds strong pathways.",
    "Great job! You're doing wonderful — take a moment to smile!",
    "You're doing wonderful! You remembered right where that belonged.",
    "Great job! You've got this — what a bright memory spark!",
  ],
  gentleTry: [
    "You've got this! Every peek helps build the mental map — take your time.",
    "You're doing wonderful! No rush at all — discovering the board is part of the fun.",
    "Great job exploring! You've got this — try another spot whenever you're ready.",
    "Keep going, you're doing wonderful! You're getting closer with every tap.",
  ],
  victory: [
    "Great job! You've got this — you're doing wonderful today!",
    "Wonderful accomplishment! Great job completing the entire puzzle with calm focus.",
    "You're doing wonderful! Your short-term and long-term memory are growing stronger every day.",
    "Great job! You've got this — celebrate this joyful milestone!",
  ],
  hint: [
    "You've got this! Here is a gentle clue to support you — you're doing wonderful!",
    "Great job asking for a clue! Let's illuminate a helpful step together.",
    "You're doing wonderful! A supportive nudge is always here whenever you want one.",
  ],
  dailyGoal: [
    "Great job! You've got this — you're doing wonderful! Daily Goal achieved!",
    "Daily Goal complete! Great job showing up for your mind today — you're doing wonderful!",
  ],
};

export function getRandomAffirmation(category: keyof typeof POSITIVE_AFFIRMATIONS): string {
  const list = POSITIVE_AFFIRMATIONS[category];
  return list[Math.floor(Math.random() * list.length)];
}
