/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  deleteUser,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BookHeart,
  BookOpen,
  Compass,
  Grid2x2,
  HeartHandshake,
  LayoutGrid,
  LineChart,
  Moon,
  Music,
  Palette,
  SearchCheck,
  Sparkles,
  Sun,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  auth,
  db,
  handleFirestoreError,
  logOutUser,
  OperationType,
  signInWithGoogle,
} from './firebase';
import {
  ConfidenceRating,
  DIFFICULTY_SPECS,
  GameType,
  INITIAL_DEMO_SESSIONS,
  MemoryDomain,
  THEMES,
  ThemeId,
} from './data/themesAndPuzzles';
import { DailyGoalCard } from './components/DailyGoalCard';
import { JournalEntryRecord, MemoryJournal } from './components/MemoryJournal';
import { PairMatchGame } from './components/puzzles/PairMatchGame';
import { MelodySequenceGame } from './components/puzzles/MelodySequenceGame';
import { StoryKeepsakeGame } from './components/puzzles/StoryKeepsakeGame';
import { WordGardenGame } from './components/puzzles/WordGardenGame';
import { PatternMosaicGame } from './components/puzzles/PatternMosaicGame';
import { WhatsMissingGame } from './components/puzzles/WhatsMissingGame';
import {
  CaregiverAndProgressPortal,
  CareNoteRecord,
  CareShareData,
  SessionRecord,
} from './components/CaregiverAndProgressPortal';
import { ComplianceFooterAndModal } from './components/ComplianceFooterAndModal';
import { MobileDownloadCard, OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { getRandomAffirmation, playGentleChime, speakAffirmation } from './utils/feedbackEngine';

type NavTab = 'play' | 'journal' | 'themes' | 'progress' | 'caregiver';

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function generateShareCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BM-${suffix}`;
}

const INITIAL_CARE_NOTES: CareNoteRecord[] = [
  {
    id: 'note-demo-1',
    authorName: 'Sarah',
    relationship: 'Daughter',
    message:
      'So proud of your steady morning memory sessions! The Botanical Garden puzzles look lovely. Love you!',
    dateLabel: 'Yesterday',
  },
  {
    id: 'note-demo-2',
    authorName: 'Dr. Miller',
    relationship: 'Care Partner',
    message:
      'Wonderful improvement on your Storybook Keepsake recall this week — keep enjoying Level 2 and Level 3 at your own pace.',
    dateLabel: '3 days ago',
  },
];

const INITIAL_JOURNAL_ENTRIES: JournalEntryRecord[] = [
  {
    id: 'journal-demo-1',
    entryType: 'guided',
    title: 'Progress Check-In · Steady Morning Recall',
    promptQuestion: 'How much progress do you feel you are making with your memory this week?',
    content:
      'This week I noticed I was able to spot the look-alike flower cards much faster without feeling rushed. Taking a deep breath and picturing the garden path really helps my focus.',
    clarityLevel: 4,
    progressRating: 4,
    themeId: 'botanical',
    wordCount: 31,
    dateLabel: '2 days ago',
  },
  {
    id: 'journal-demo-2',
    entryType: 'freewrite',
    title: 'Afternoon Tea & Piano Memories',
    promptQuestion: '',
    content:
      'Playing the Starlight Symphony melodies reminded me of Sunday afternoons listening to piano records in the living room. Writing it down keeps the memory bright and warm.',
    clarityLevel: 5,
    progressRating: 5,
    themeId: 'symphony',
    wordCount: 27,
    dateLabel: 'Yesterday',
  },
];

export default function App() {
  // Navigation & Game Mode state
  const [activeTab, setActiveTab] = useState<NavTab>('play');
  const [activeGame, setActiveGame] = useState<GameType>('pairs');

  // Personalization & Comfort Preferences
  const [displayName, setDisplayName] = useState<string>(() => {
    return localStorage.getItem('bm_display_name') || 'Eleanor';
  });
  const [preferredTheme, setPreferredTheme] = useState<ThemeId>(() => {
    return (localStorage.getItem('bm_theme') as ThemeId) || 'botanical';
  });
  const [difficultyLevel, setDifficultyLevel] = useState<number>(() => {
    const saved = Number(localStorage.getItem('bm_difficulty'));
    return saved >= 1 && saved <= 5 ? saved : 2;
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [largeText, setLargeText] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Cognitive Progress Metrics
  const [shareCode, setShareCode] = useState<string>(() => {
    const existing = localStorage.getItem('bm_share_code');
    if (existing && /^[A-Z0-9\-]{6,16}$/.test(existing)) return existing;
    const generated = generateShareCode();
    localStorage.setItem('bm_share_code', generated);
    return generated;
  });
  const [streakDays, setStreakDays] = useState<number>(4);
  const [todaySessionsCount, setTodaySessionsCount] = useState<number>(() => {
    const saved = Number(localStorage.getItem(`bm_daily_goal_${getTodayDateKey()}`));
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  });
  const [totalSessions, setTotalSessions] = useState<number>(INITIAL_DEMO_SESSIONS.length);
  const [shortTermScore, setShortTermScore] = useState<number>(91);
  const [longTermScore, setLongTermScore] = useState<number>(92);
  const [sessions, setSessions] = useState<SessionRecord[]>(INITIAL_DEMO_SESSIONS);
  const [careNotes, setCareNotes] = useState<CareNoteRecord[]>(INITIAL_CARE_NOTES);
  const [journalEntries, setJournalEntries] = useState<JournalEntryRecord[]>(() => {
    try {
      const saved = localStorage.getItem('bm_journal_entries');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage read error
    }
    return INITIAL_JOURNAL_ENTRIES;
  });

  // Firebase Auth state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);

  // Toggle dark class on documentElement
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Save local preferences
  useEffect(() => {
    localStorage.setItem('bm_display_name', displayName);
    localStorage.setItem('bm_theme', preferredTheme);
    localStorage.setItem('bm_difficulty', String(difficultyLevel));
  }, [displayName, preferredTheme, difficultyLevel]);

  // Auth listener & UserProfile bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setIsAuthReady(true);

      if (user) {
        const userPath = `users/${user.uid}`;
        const userRef = doc(db, 'users', user.uid);
        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            if (typeof data.displayName === 'string') setDisplayName(data.displayName);
            if (data.preferredTheme && THEMES[data.preferredTheme as ThemeId]) {
              setPreferredTheme(data.preferredTheme as ThemeId);
            }
            if (typeof data.difficultyLevel === 'number') setDifficultyLevel(data.difficultyLevel);
            if (typeof data.soundEnabled === 'boolean') setSoundEnabled(data.soundEnabled);
            if (typeof data.voiceEnabled === 'boolean') setVoiceEnabled(data.voiceEnabled);
            if (typeof data.largeText === 'boolean') setLargeText(data.largeText);
            if (typeof data.streakDays === 'number') setStreakDays(data.streakDays);
            if (typeof data.totalSessions === 'number') setTotalSessions(data.totalSessions);
            if (typeof data.shortTermScore === 'number') setShortTermScore(data.shortTermScore);
            if (typeof data.longTermScore === 'number') setLongTermScore(data.longTermScore);
            if (typeof data.shareCode === 'string') {
              setShareCode(data.shareCode);
              localStorage.setItem('bm_share_code', data.shareCode);
            }
          } else if (user.emailVerified) {
            const safeName = (user.displayName || displayName || 'Player').trim().slice(0, 80);
            const code = shareCode;
            await setDoc(userRef, {
              ownerId: user.uid,
              displayName: safeName,
              preferredTheme,
              difficultyLevel: Math.min(5, Math.max(1, Math.round(difficultyLevel))),
              soundEnabled,
              voiceEnabled,
              largeText,
              streakDays: Math.max(0, Math.round(streakDays)),
              totalSessions: Math.max(0, Math.round(totalSessions)),
              shortTermScore: Math.min(100, Math.max(0, Math.round(shortTermScore))),
              longTermScore: Math.min(100, Math.max(0, Math.round(longTermScore))),
              shareCode: code,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            setDisplayName(safeName);

            // Also publish initial CareShareSnapshot
            const shareRef = doc(db, 'careShares', code);
            await setDoc(shareRef, {
              ownerId: user.uid,
              patientName: safeName,
              shareCode: code,
              preferredTheme,
              difficultyLevel: Math.min(5, Math.max(1, Math.round(difficultyLevel))),
              shortTermScore: Math.min(100, Math.max(0, Math.round(shortTermScore))),
              longTermScore: Math.min(100, Math.max(0, Math.round(longTermScore))),
              totalSessions: Math.max(0, Math.round(totalSessions)),
              streakDays: Math.max(0, Math.round(streakDays)),
              recentGameType: activeGame,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, userPath);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Listen to player's sessions & caregiver notes when signed in
  useEffect(() => {
    if (!isAuthReady || !currentUser) return;

    const sessionsQuery = query(
      collection(db, 'sessions'),
      where('ownerId', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );

    const unsubSessions = onSnapshot(
      sessionsQuery,
      (snap) => {
        if (!snap.empty) {
          const todayStart = new Date();
          todayStart.setHours(0, 0, 0, 0);
          let cloudTodayCount = 0;

          const loaded: SessionRecord[] = snap.docs.map((d) => {
            const raw = d.data();
            const createdDate =
              raw.createdAt && typeof raw.createdAt.toDate === 'function'
                ? raw.createdAt.toDate()
                : null;
            if (createdDate && createdDate >= todayStart) {
              cloudTodayCount += 1;
            }
            return {
              id: d.id,
              gameType: (raw.gameType as GameType) || 'pairs',
              memoryDomain: (raw.memoryDomain as MemoryDomain) || 'short-term',
              themeId: (raw.themeId as ThemeId) || 'botanical',
              difficultyLevel: Number(raw.difficultyLevel) || 2,
              accuracy: Number(raw.accuracy) || 90,
              durationSeconds: Number(raw.durationSeconds) || 60,
              hintsUsed: Number(raw.hintsUsed) || 0,
              confidenceRating: (raw.confidenceRating as ConfidenceRating) || 'confident',
              dateLabel: createdDate && createdDate >= todayStart ? 'Today · Cloud Synced' : 'Synced Cloud Session',
            };
          });
          setSessions(loaded);
          if (cloudTodayCount > 0) {
            setTodaySessionsCount((prev) => {
              const merged = Math.max(prev, cloudTodayCount);
              localStorage.setItem(`bm_daily_goal_${getTodayDateKey()}`, String(merged));
              return merged;
            });
          }
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'sessions');
      }
    );

    const notesQuery = query(
      collection(db, 'careNotes'),
      where('recipientUid', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(15)
    );

    const unsubNotes = onSnapshot(
      notesQuery,
      (snap) => {
        if (!snap.empty) {
          const loadedNotes: CareNoteRecord[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              authorName: String(raw.authorName || 'Caregiver'),
              relationship: String(raw.relationship || 'Family'),
              message: String(raw.message || ''),
              dateLabel: 'Cloud Note',
            };
          });
          setCareNotes([...loadedNotes, ...INITIAL_CARE_NOTES]);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'careNotes');
      }
    );

    const journalQuery = query(
      collection(db, 'journalEntries'),
      where('ownerId', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );

    const unsubJournal = onSnapshot(
      journalQuery,
      (snap) => {
        if (!snap.empty) {
          const loadedEntries: JournalEntryRecord[] = snap.docs.map((d) => {
            const raw = d.data();
            const createdDate =
              raw.createdAt && typeof raw.createdAt.toDate === 'function'
                ? raw.createdAt.toDate()
                : null;
            return {
              id: d.id,
              entryType: raw.entryType === 'freewrite' ? 'freewrite' : 'guided',
              title: String(raw.title || 'Memory Reflection'),
              promptQuestion: String(raw.promptQuestion || ''),
              content: String(raw.content || ''),
              clarityLevel: Number(raw.clarityLevel) || 4,
              progressRating: Number(raw.progressRating) || 4,
              themeId: (raw.themeId as ThemeId) || 'botanical',
              wordCount: Number(raw.wordCount) || 0,
              dateLabel: createdDate
                ? createdDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                : 'Cloud Synced',
            };
          });
          setJournalEntries(loadedEntries);
          try {
            localStorage.setItem('bm_journal_entries', JSON.stringify(loadedEntries));
          } catch {
            // ignore storage quota errors
          }
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'journalEntries');
      }
    );

    return () => {
      unsubSessions();
      unsubNotes();
      unsubJournal();
    };
  }, [isAuthReady, currentUser]);

  const syncPreferencesToCloud = async (updates: {
    nextName?: string;
    nextTheme?: ThemeId;
    nextDifficulty?: number;
    nextSound?: boolean;
    nextVoice?: boolean;
    nextLargeText?: boolean;
  }) => {
    if (!currentUser || !currentUser.emailVerified) return;
    const userPath = `users/${currentUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        displayName: (updates.nextName ?? displayName).trim().slice(0, 80) || 'Player',
        preferredTheme: updates.nextTheme ?? preferredTheme,
        difficultyLevel: Math.min(5, Math.max(1, Math.round(updates.nextDifficulty ?? difficultyLevel))),
        soundEnabled: updates.nextSound ?? soundEnabled,
        voiceEnabled: updates.nextVoice ?? voiceEnabled,
        largeText: updates.nextLargeText ?? largeText,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  };

  const handleCompleteSession = async (result: {
    gameType: GameType;
    memoryDomain: MemoryDomain;
    accuracy: number;
    durationSeconds: number;
    hintsUsed: number;
    confidenceRating: ConfidenceRating;
  }) => {
    const newSessionId = `sess_${Date.now()}`;
    const newRecord: SessionRecord = {
      id: newSessionId,
      gameType: result.gameType,
      memoryDomain: result.memoryDomain,
      themeId: preferredTheme,
      difficultyLevel,
      accuracy: result.accuracy,
      durationSeconds: result.durationSeconds,
      hintsUsed: result.hintsUsed,
      confidenceRating: result.confidenceRating,
      dateLabel: 'Just now',
    };

    const nextSessions = [newRecord, ...sessions];
    setSessions(nextSessions);

    const nextTotal = totalSessions + 1;
    setTotalSessions(nextTotal);

    const nextTodayCount = todaySessionsCount + 1;
    setTodaySessionsCount(nextTodayCount);
    localStorage.setItem(`bm_daily_goal_${getTodayDateKey()}`, String(nextTodayCount));

    const nextStreakDays = todaySessionsCount === 0 ? streakDays + 1 : streakDays;
    if (todaySessionsCount === 0) {
      setStreakDays(nextStreakDays);
      if (voiceEnabled) {
        window.setTimeout(() => {
          speakAffirmation(getRandomAffirmation('dailyGoal'), true);
        }, 1200);
      }
    }

    const nextShortTerm =
      result.memoryDomain === 'short-term'
        ? Math.min(100, Math.round((shortTermScore * 0.75) + (result.accuracy * 0.25)))
        : shortTermScore;
    const nextLongTerm =
      result.memoryDomain === 'long-term'
        ? Math.min(100, Math.round((longTermScore * 0.75) + (result.accuracy * 0.25)))
        : longTermScore;

    setShortTermScore(nextShortTerm);
    setLongTermScore(nextLongTerm);

    if (currentUser && currentUser.emailVerified) {
      const sessionPath = `sessions/${newSessionId}`;
      try {
        await setDoc(doc(db, 'sessions', newSessionId), {
          ownerId: currentUser.uid,
          patientName: displayName.trim().slice(0, 80) || 'Player',
          shareCode,
          gameType: result.gameType,
          memoryDomain: result.memoryDomain,
          themeId: preferredTheme,
          difficultyLevel: Math.min(5, Math.max(1, Math.round(difficultyLevel))),
          accuracy: Math.min(100, Math.max(0, Math.round(result.accuracy))),
          durationSeconds: Math.min(7200, Math.max(1, Math.round(result.durationSeconds))),
          hintsUsed: Math.min(100, Math.max(0, Math.round(result.hintsUsed))),
          confidenceRating: result.confidenceRating,
          createdAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'users', currentUser.uid), {
          difficultyLevel: Math.min(5, Math.max(1, Math.round(difficultyLevel))),
          streakDays: Math.min(10000, Math.max(0, Math.round(nextStreakDays))),
          totalSessions: Math.min(100000, Math.max(0, Math.round(nextTotal))),
          shortTermScore: Math.min(100, Math.max(0, Math.round(nextShortTerm))),
          longTermScore: Math.min(100, Math.max(0, Math.round(nextLongTerm))),
          updatedAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'careShares', shareCode), {
          patientName: displayName.trim().slice(0, 80) || 'Player',
          preferredTheme,
          difficultyLevel: Math.min(5, Math.max(1, Math.round(difficultyLevel))),
          shortTermScore: Math.min(100, Math.max(0, Math.round(nextShortTerm))),
          longTermScore: Math.min(100, Math.max(0, Math.round(nextLongTerm))),
          totalSessions: Math.min(100000, Math.max(0, Math.round(nextTotal))),
          streakDays: Math.min(10000, Math.max(0, Math.round(nextStreakDays))),
          recentGameType: result.gameType,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, sessionPath);
      }
    }
  };

  const handleLookupCareShare = async (codeToLookup: string): Promise<CareShareData | null> => {
    if (codeToLookup === shareCode) {
      return {
        ownerId: currentUser?.uid || 'local-user',
        patientName: displayName,
        shareCode,
        preferredTheme,
        difficultyLevel,
        shortTermScore,
        longTermScore,
        totalSessions,
        streakDays,
        recentGameType: activeGame,
      };
    }

    if (!currentUser) return null;
    const sharePath = `careShares/${codeToLookup}`;
    try {
      const snap = await getDoc(doc(db, 'careShares', codeToLookup));
      if (!snap.exists()) return null;
      const d = snap.data();
      return {
        ownerId: String(d.ownerId),
        patientName: String(d.patientName),
        shareCode: String(d.shareCode),
        preferredTheme: (d.preferredTheme as ThemeId) || 'botanical',
        difficultyLevel: Number(d.difficultyLevel) || 2,
        shortTermScore: Number(d.shortTermScore) || 85,
        longTermScore: Number(d.longTermScore) || 85,
        totalSessions: Number(d.totalSessions) || 1,
        streakDays: Number(d.streakDays) || 1,
        recentGameType: (d.recentGameType as GameType) || 'pairs',
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, sharePath);
    }
  };

  const handleSendCareNote = async (input: {
    recipientUid: string;
    shareCode: string;
    authorName: string;
    relationship: string;
    message: string;
  }): Promise<boolean> => {
    const newNoteId = `note_${Date.now()}`;
    const localNote: CareNoteRecord = {
      id: newNoteId,
      authorName: input.authorName,
      relationship: input.relationship,
      message: input.message,
      dateLabel: 'Just now',
    };
    setCareNotes((prev) => [localNote, ...prev]);

    if (!currentUser || !currentUser.emailVerified || input.recipientUid === 'local-user') {
      return false;
    }

    const notePath = `careNotes/${newNoteId}`;
    try {
      await setDoc(doc(db, 'careNotes', newNoteId), {
        ownerId: currentUser.uid,
        recipientUid: input.recipientUid,
        shareCode: input.shareCode,
        authorName: input.authorName.trim().slice(0, 80),
        relationship: input.relationship.trim().slice(0, 40),
        message: input.message.trim().slice(0, 280),
        createdAt: serverTimestamp(),
      });
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, notePath);
    }
  };

  const handleSaveJournalEntry = async (
    input: Omit<JournalEntryRecord, 'id' | 'dateLabel'>
  ): Promise<void> => {
    const newId = `jrn_${Date.now()}`;
    const localRecord: JournalEntryRecord = {
      ...input,
      id: newId,
      dateLabel: 'Today',
    };

    setJournalEntries((prev) => {
      const next = [localRecord, ...prev];
      try {
        localStorage.setItem('bm_journal_entries', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    if (!currentUser || !currentUser.emailVerified) {
      return;
    }

    const entryPath = `journalEntries/${newId}`;
    try {
      await setDoc(doc(db, 'journalEntries', newId), {
        ownerId: currentUser.uid,
        entryType: input.entryType,
        title: input.title.trim().slice(0, 120) || 'Memory Reflection',
        promptQuestion: input.promptQuestion.trim().slice(0, 240),
        content: input.content.trim().slice(0, 5000),
        clarityLevel: Math.min(5, Math.max(1, Math.round(input.clarityLevel))),
        progressRating: Math.min(5, Math.max(1, Math.round(input.progressRating))),
        themeId: input.themeId,
        wordCount: Math.min(2000, Math.max(0, Math.round(input.wordCount))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, entryPath);
    }
  };

  const handleDeleteJournalEntry = async (entryId: string): Promise<void> => {
    setJournalEntries((prev) => {
      const next = prev.filter((item) => item.id !== entryId);
      try {
        localStorage.setItem('bm_journal_entries', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    if (!currentUser || !currentUser.emailVerified || entryId.startsWith('journal-demo-')) {
      return;
    }

    const entryPath = `journalEntries/${entryId}`;
    try {
      await deleteDoc(doc(db, 'journalEntries', entryId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, entryPath);
    }
  };

  const handleExportAllData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'BrightMind — Memory & Cognitive Companion',
      profile: {
        displayName,
        preferredTheme,
        difficultyLevel,
        streakDays,
        totalSessions,
        shortTermScore,
        longTermScore,
        shareCode,
      },
      sessions,
      careNotes,
      journalEntries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `brightmind-my-data-${getTodayDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDeleteAllUserData = async (): Promise<{ ok: boolean; message: string }> => {
    let authDeleted = false;
    let requiresRecentLogin = false;

    if (currentUser && currentUser.emailVerified) {
      const uid = currentUser.uid;
      try {
        const [sessSnap, journalSnap, recvNotesSnap, sentNotesSnap, shareSnap] = await Promise.all([
          getDocs(query(collection(db, 'sessions'), where('ownerId', '==', uid))),
          getDocs(query(collection(db, 'journalEntries'), where('ownerId', '==', uid))),
          getDocs(query(collection(db, 'careNotes'), where('recipientUid', '==', uid))),
          getDocs(query(collection(db, 'careNotes'), where('ownerId', '==', uid))),
          getDocs(query(collection(db, 'careShares'), where('ownerId', '==', uid))),
        ]);

        const deletions: Promise<void>[] = [];
        const deletedNoteIds = new Set<string>();

        sessSnap.forEach((d) => deletions.push(deleteDoc(d.ref)));
        journalSnap.forEach((d) => deletions.push(deleteDoc(d.ref)));
        recvNotesSnap.forEach((d) => {
          deletedNoteIds.add(d.id);
          deletions.push(deleteDoc(d.ref));
        });
        sentNotesSnap.forEach((d) => {
          if (!deletedNoteIds.has(d.id)) {
            deletions.push(deleteDoc(d.ref));
          }
        });
        shareSnap.forEach((d) => deletions.push(deleteDoc(d.ref)));
        deletions.push(deleteDoc(doc(db, 'users', uid)));

        await Promise.all(deletions);

        try {
          await deleteUser(currentUser);
          authDeleted = true;
        } catch (authErr) {
          const msg = authErr instanceof Error ? authErr.message : '';
          if (msg.includes('requires-recent-login')) {
            requiresRecentLogin = true;
          }
          await logOutUser().catch(() => {});
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
      }
    }

    // Clear all local device storage keys for BrightMind
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('bm_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore storage errors
    }

    // Reset local app state cleanly
    const freshCode = generateShareCode();
    setDisplayName('Player');
    setPreferredTheme('botanical');
    setDifficultyLevel(2);
    setShareCode(freshCode);
    setStreakDays(0);
    setTodaySessionsCount(0);
    setTotalSessions(0);
    setShortTermScore(0);
    setLongTermScore(0);
    setSessions([]);
    setCareNotes([]);
    setJournalEntries([]);

    if (authDeleted) {
      return {
        ok: true,
        message: 'Your account, cloud records, private journal entries, and local device data have been permanently deleted.',
      };
    }
    if (requiresRecentLogin) {
      return {
        ok: true,
        message:
          'All cloud records, journal entries, and device data have been deleted and you were signed out. For security, Google requires a fresh sign-in to also remove the Auth login token.',
      };
    }
    return {
      ok: true,
      message: 'All saved BrightMind preferences, progress, and journal entries on this device have been permanently erased.',
    };
  };

  const currentTheme = THEMES[preferredTheme] || THEMES.botanical;

  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24 md:pb-16 transition-colors">
      {/* WCAG 2.1 AA Keyboard Skip Link */}
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-emerald-900 focus:text-white focus:font-bold focus:text-sm focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-6 py-4 bg-[#FDFBF7]/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('play');
          }}
          className="text-xl font-display font-bold tracking-tight text-emerald-900 dark:text-emerald-400 whitespace-nowrap shrink-0"
        >
          BrightMind
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => setActiveTab('play')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'play'
                ? 'text-emerald-900 dark:text-emerald-400 font-semibold underline decoration-2 underline-offset-8'
                : ''
            }`}
          >
            Play Puzzles
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'journal'
                ? 'text-emerald-900 dark:text-emerald-400 font-semibold underline decoration-2 underline-offset-8'
                : ''
            }`}
          >
            Memory Journal
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('themes')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'themes'
                ? 'text-emerald-900 dark:text-emerald-400 font-semibold underline decoration-2 underline-offset-8'
                : ''
            }`}
          >
            Memory Themes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'progress'
                ? 'text-emerald-900 dark:text-emerald-400 font-semibold underline decoration-2 underline-offset-8'
                : ''
            }`}
          >
            My Progress
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('caregiver')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'caregiver'
                ? 'text-emerald-900 dark:text-emerald-400 font-semibold underline decoration-2 underline-offset-8'
                : ''
            }`}
          >
            Caregiver Portal
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={() => logOutUser()}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              Sign Out ({displayName})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => signInWithGoogle().catch(() => {})}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-xl hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
            >
              Sign In &amp; Sync
            </button>
          )}
        </div>
      </header>

      {/* Main Content Container (1440px-aware max-w-7xl layout) */}
      <main id="top" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Supportive Comfort & Personalization Workspace Toolbar */}
        <section
          aria-label="Comfort and accessibility settings"
          className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Active Theme: <strong className="text-slate-900 dark:text-white">{currentTheme.name}</strong>
              {' · '}
              Short-Term Recall: <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{shortTermScore}%</strong>
              {' · '}
              Long-Term Recall: <strong className="font-mono tabular-nums text-amber-600 dark:text-amber-400">{longTermScore}%</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Difficulty Scaling Quick Selector */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setDifficultyLevel(lvl);
                    syncPreferencesToCloud({ nextDifficulty: lvl });
                    playGentleChime('flip', soundEnabled);
                  }}
                  className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    difficultyLevel === lvl
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  Lvl {lvl}
                </button>
              ))}
            </div>

            {/* Large Senior Text Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !largeText;
                setLargeText(next);
                syncPreferencesToCloud({ nextLargeText: next });
              }}
              aria-pressed={largeText}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                largeText
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Type className="w-4 h-4" />
              <span>{largeText ? 'Large Text: On' : 'Large Text'}</span>
            </button>

            {/* Sound Chimes Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                syncPreferencesToCloud({ nextSound: next });
              }}
              aria-pressed={soundEnabled}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-700" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              <span>{soundEnabled ? 'Chimes: On' : 'Chimes: Off'}</span>
            </button>

            {/* Spoken Affirmations Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !voiceEnabled;
                setVoiceEnabled(next);
                syncPreferencesToCloud({ nextVoice: next });
                if (next) {
                  speakAffirmation('Spoken positive encouragement is now active.', true);
                }
              }}
              aria-pressed={voiceEnabled}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                voiceEnabled
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-500 text-amber-900 dark:text-amber-200'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>{voiceEnabled ? 'Voice Coach: On' : 'Voice Coach'}</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle daylight or twilight display mode"
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              <span>{darkMode ? 'Daylight' : 'Twilight'}</span>
            </button>

            {/* Install iOS / Android PWA Button */}
            <PWAInstallButton />
          </div>
        </section>

        {/* TAB 1: PLAY MEMORY PUZZLES */}
        {activeTab === 'play' && (
          <div className="space-y-8">
            {/* Daily Goal Component */}
            <DailyGoalCard
              displayName={displayName}
              todaySessionsCount={todaySessionsCount}
              streakDays={streakDays}
              largeText={largeText}
              onStartQuickPlay={() => {
                const el = document.getElementById('active-puzzle-arena');
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            {/* Hero Banner with Theme Backdrop & Positive Daily Welcome */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                    Welcome back, {displayName} · Fun for All Ages · You&apos;re Doing Wonderful
                  </div>
                  <h1
                    className={`font-display font-bold text-slate-900 dark:text-white tracking-tight ${
                      largeText ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'
                    }`}
                  >
                    Playful Memory Games for Every Generation
                  </h1>
                  <p
                    className={`text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl ${
                      largeText ? 'text-lg' : 'text-sm sm:text-base'
                    }`}
                  >
                    Great job showing up today — you&apos;ve got this! Every puzzle is untimed, uplifting, and tailored to your comfort level across short-term and long-term memory.
                  </p>
                </div>

                {/* 6 All-Ages Puzzle Mode Selector Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveGame('pairs');
                      playGentleChime('flip', soundEnabled);
                    }}
                    className={`min-h-[68px] p-4 rounded-2xl text-left transition-all flex items-center justify-between gap-3 ${
                      activeGame === 'pairs'
                        ? 'bg-emerald-900 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm sm:text-base">1. Visual Pair Sanctuary</div>
                      <div
                        className={`text-xs ${
                          activeGame === 'pairs' ? 'text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Short-Term Spatial Matching
                      </div>
                    </div>
                    <LayoutGrid className="w-5 h-5 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveGame('sequence');
                      playGentleChime('flip', soundEnabled);
                    }}
                    className={`min-h-[68px] p-4 rounded-2xl text-left transition-all flex items-center justify-between gap-3 ${
                      activeGame === 'sequence'
                        ? 'bg-emerald-900 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm sm:text-base">2. Melody &amp; Lantern Echo</div>
                      <div
                        className={`text-xs ${
                          activeGame === 'sequence' ? 'text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Short-Term Musical Sequence
                      </div>
                    </div>
                    <Music className="w-5 h-5 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveGame('story');
                      playGentleChime('flip', soundEnabled);
                    }}
                    className={`min-h-[68px] p-4 rounded-2xl text-left transition-all flex items-center justify-between gap-3 ${
                      activeGame === 'story'
                        ? 'bg-emerald-900 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm sm:text-base">3. Storybook Keepsake Recall</div>
                      <div
                        className={`text-xs ${
                          activeGame === 'story' ? 'text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Long-Term Story Memory
                      </div>
                    </div>
                    <BookOpen className="w-5 h-5 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveGame('words');
                      playGentleChime('flip', soundEnabled);
                    }}
                    className={`min-h-[68px] p-4 rounded-2xl text-left transition-all flex items-center justify-between gap-3 ${
                      activeGame === 'words'
                        ? 'bg-emerald-900 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm sm:text-base">4. Word &amp; Category Garden</div>
                      <div
                        className={`text-xs ${
                          activeGame === 'words' ? 'text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Long-Term Word Association
                      </div>
                    </div>
                    <Compass className="w-5 h-5 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveGame('mosaic');
                      playGentleChime('flip', soundEnabled);
                    }}
                    className={`min-h-[68px] p-4 rounded-2xl text-left transition-all flex items-center justify-between gap-3 ${
                      activeGame === 'mosaic'
                        ? 'bg-emerald-900 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm sm:text-base">5. Firefly Pattern Mosaic</div>
                      <div
                        className={`text-xs ${
                          activeGame === 'mosaic' ? 'text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        All-Ages Glowing Grid Memory
                      </div>
                    </div>
                    <Grid2x2 className="w-5 h-5 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveGame('missing');
                      playGentleChime('flip', soundEnabled);
                    }}
                    className={`min-h-[68px] p-4 rounded-2xl text-left transition-all flex items-center justify-between gap-3 ${
                      activeGame === 'missing'
                        ? 'bg-emerald-900 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm sm:text-base">6. Keepsake Tray: What&apos;s Missing?</div>
                      <div
                        className={`text-xs ${
                          activeGame === 'missing' ? 'text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        All-Ages Family Observation
                      </div>
                    </div>
                    <SearchCheck className="w-5 h-5 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Right: Theme Visual Anchor & Quick Personalizer */}
              <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 relative min-h-[280px] bg-slate-900 flex flex-col justify-end">
                <img
                  src={currentTheme.heroImage}
                  alt={currentTheme.name}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="relative z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 sm:p-7 text-white space-y-3">
                  <div className="text-xs font-medium text-amber-300">
                    Personalized Sanctuary · {currentTheme.badgeText}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-display font-bold">
                    {currentTheme.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-200 line-clamp-2">
                    {currentTheme.description}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    {(Object.keys(THEMES) as ThemeId[]).map((tKey) => (
                      <button
                        key={tKey}
                        type="button"
                        onClick={() => {
                          setPreferredTheme(tKey);
                          syncPreferencesToCloud({ nextTheme: tKey });
                        }}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          preferredTheme === tKey
                            ? 'bg-amber-400 text-slate-950 font-bold'
                            : 'bg-black/50 hover:bg-black/70 text-white border border-white/25'
                        }`}
                      >
                        {THEMES[tKey].name.split(' ')[1] || THEMES[tKey].name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Active Interactive Puzzle Viewport */}
            <section id="active-puzzle-arena" aria-label="Active memory game">
              {activeGame === 'pairs' && (
                <PairMatchGame
                  theme={currentTheme}
                  difficultyLevel={difficultyLevel}
                  soundEnabled={soundEnabled}
                  voiceEnabled={voiceEnabled}
                  largeText={largeText}
                  onChangeDifficulty={(lvl) => {
                    setDifficultyLevel(lvl);
                    syncPreferencesToCloud({ nextDifficulty: lvl });
                  }}
                  onCompleteSession={handleCompleteSession}
                />
              )}

              {activeGame === 'sequence' && (
                <MelodySequenceGame
                  theme={currentTheme}
                  difficultyLevel={difficultyLevel}
                  soundEnabled={soundEnabled}
                  voiceEnabled={voiceEnabled}
                  largeText={largeText}
                  onChangeDifficulty={(lvl) => {
                    setDifficultyLevel(lvl);
                    syncPreferencesToCloud({ nextDifficulty: lvl });
                  }}
                  onCompleteSession={handleCompleteSession}
                />
              )}

              {activeGame === 'story' && (
                <StoryKeepsakeGame
                  theme={currentTheme}
                  difficultyLevel={difficultyLevel}
                  soundEnabled={soundEnabled}
                  voiceEnabled={voiceEnabled}
                  largeText={largeText}
                  onChangeDifficulty={(lvl) => {
                    setDifficultyLevel(lvl);
                    syncPreferencesToCloud({ nextDifficulty: lvl });
                  }}
                  onCompleteSession={handleCompleteSession}
                />
              )}

              {activeGame === 'words' && (
                <WordGardenGame
                  theme={currentTheme}
                  difficultyLevel={difficultyLevel}
                  soundEnabled={soundEnabled}
                  voiceEnabled={voiceEnabled}
                  largeText={largeText}
                  onChangeDifficulty={(lvl) => {
                    setDifficultyLevel(lvl);
                    syncPreferencesToCloud({ nextDifficulty: lvl });
                  }}
                  onCompleteSession={handleCompleteSession}
                />
              )}

              {activeGame === 'mosaic' && (
                <PatternMosaicGame
                  theme={currentTheme}
                  difficultyLevel={difficultyLevel}
                  soundEnabled={soundEnabled}
                  voiceEnabled={voiceEnabled}
                  largeText={largeText}
                  onChangeDifficulty={(lvl) => {
                    setDifficultyLevel(lvl);
                    syncPreferencesToCloud({ nextDifficulty: lvl });
                  }}
                  onCompleteSession={handleCompleteSession}
                />
              )}

              {activeGame === 'missing' && (
                <WhatsMissingGame
                  theme={currentTheme}
                  difficultyLevel={difficultyLevel}
                  soundEnabled={soundEnabled}
                  voiceEnabled={voiceEnabled}
                  largeText={largeText}
                  onChangeDifficulty={(lvl) => {
                    setDifficultyLevel(lvl);
                    syncPreferencesToCloud({ nextDifficulty: lvl });
                  }}
                  onCompleteSession={handleCompleteSession}
                />
              )}
            </section>

            {/* Easy iOS & Android Download Card (auto-hides once installed) */}
            <MobileDownloadCard largeText={largeText} />
          </div>
        )}

        {/* TAB 2: MEMORY & RECOVERY JOURNAL */}
        {activeTab === 'journal' && (
          <MemoryJournal
            displayName={displayName}
            activeThemeId={preferredTheme}
            entries={journalEntries}
            soundEnabled={soundEnabled}
            voiceEnabled={voiceEnabled}
            largeText={largeText}
            isSignedIn={!!currentUser}
            onSaveEntry={handleSaveJournalEntry}
            onDeleteEntry={handleDeleteJournalEntry}
            onSignIn={() => signInWithGoogle().catch(() => {})}
          />
        )}

        {/* TAB 3: MEMORY THEMES & PERSONALIZATION STUDIO */}
        {activeTab === 'themes' && (
          <div className="space-y-8">
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                Personalization &amp; Familiar Environments
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
                Choose Your Favorite Memory Theme &amp; Player Profile
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
                Familiar, uplifting themes help anchor both short-term attention and long-term nostalgic recall. Every puzzle adapts its illustrations, stories, and word families to match your chosen theme.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 max-w-lg">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Your First Name or Nickname:
                </label>
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value.slice(0, 80))}
                    onBlur={() => syncPreferencesToCloud({ nextName: displayName })}
                    maxLength={80}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white flex-1"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(Object.values(THEMES) as typeof currentTheme[]).map((themeItem) => {
                const isSelected = preferredTheme === themeItem.id;
                return (
                  <div
                    key={themeItem.id}
                    className={`rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-2 border-emerald-700 dark:border-emerald-400 shadow-lg'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="h-56 relative overflow-hidden bg-slate-900">
                        <img
                          src={themeItem.heroImage}
                          alt={themeItem.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
                          <div className="text-xs font-medium text-amber-300">
                            {themeItem.badgeText} · {themeItem.subtitle}
                          </div>
                          <h3 className="text-2xl font-display font-bold mt-0.5">
                            {themeItem.name}
                          </h3>
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {themeItem.description}
                        </p>

                        <div>
                          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                            Sample Memory Keepsakes in This Theme:
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {themeItem.cards.slice(0, 6).map((c) => (
                              <span
                                key={c.id}
                                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                              >
                                <span role="img" aria-hidden="true">
                                  {c.symbol}
                                </span>
                                <span>{c.label}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6">
                      <button
                        type="button"
                        onClick={() => {
                          setPreferredTheme(themeItem.id);
                          syncPreferencesToCloud({ nextTheme: themeItem.id });
                          playGentleChime('match', soundEnabled);
                          setActiveTab('play');
                        }}
                        className={`w-full min-h-[48px] rounded-xl font-bold text-sm transition-colors ${
                          isSelected
                            ? 'bg-emerald-800 text-white'
                            : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
                        }`}
                      >
                        {isSelected
                          ? 'Active Theme — Continue Playing'
                          : `Select ${themeItem.name}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Difficulty Scaling Reference Guide */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
              <div>
                <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                  Adaptive Difficulty Scaling (Levels 1 to 5)
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mt-0.5">
                  Select the Pace That Feels Most Supportive Today
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {Object.values(DIFFICULTY_SPECS).map((specItem) => {
                  const isCurrent = difficultyLevel === specItem.level;
                  return (
                    <button
                      key={specItem.level}
                      type="button"
                      onClick={() => {
                        setDifficultyLevel(specItem.level);
                        syncPreferencesToCloud({ nextDifficulty: specItem.level });
                        playGentleChime('flip', soundEnabled);
                      }}
                      className={`p-4 rounded-2xl text-left transition-all flex flex-col justify-between gap-3 ${
                        isCurrent
                          ? 'bg-emerald-900 text-white shadow-md'
                          : 'bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="font-bold text-sm">{specItem.title}</div>
                        <p
                          className={`text-xs leading-relaxed ${
                            isCurrent ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {specItem.tagline}
                        </p>
                      </div>
                      <div
                        className={`text-[11px] font-mono tabular-nums pt-2 border-t ${
                          isCurrent
                            ? 'border-emerald-700 text-amber-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-500'
                        }`}
                      >
                        {specItem.pairCount} Pairs · {specItem.sequenceLength} Notes
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3 & TAB 4: MY PROGRESS & CAREGIVER PORTAL */}
        {(activeTab === 'progress' || activeTab === 'caregiver') && (
          <CaregiverAndProgressPortal
            mode={activeTab}
            displayName={displayName}
            shareCode={shareCode}
            difficultyLevel={difficultyLevel}
            shortTermScore={shortTermScore}
            longTermScore={longTermScore}
            streakDays={streakDays}
            totalSessions={totalSessions}
            sessions={sessions}
            careNotes={careNotes}
            isSignedIn={!!currentUser}
            voiceEnabled={voiceEnabled}
            onSignIn={() => signInWithGoogle().catch(() => {})}
            onLookupCareShare={handleLookupCareShare}
            onSendCareNote={handleSendCareNote}
          />
        )}
      </main>

      {/* Google Compliance Footer & Privacy / Wellness / Account Deletion Modal */}
      <ComplianceFooterAndModal
        isSignedIn={!!currentUser}
        displayName={displayName}
        onExportAllData={handleExportAllData}
        onDeleteAllUserData={handleDeleteAllUserData}
      />

      {/* Mobile Fixed Bottom Navigation Bar (Ergonomic Thumb Zone) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center h-16 px-1"
      >
        <button
          type="button"
          onClick={() => setActiveTab('play')}
          className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-colors ${
            activeTab === 'play'
              ? 'text-emerald-800 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">Play</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('journal')}
          className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-colors ${
            activeTab === 'journal'
              ? 'text-emerald-800 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BookHeart className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">Journal</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('themes')}
          className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-colors ${
            activeTab === 'themes'
              ? 'text-emerald-800 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Palette className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">Themes</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('progress')}
          className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-colors ${
            activeTab === 'progress'
              ? 'text-emerald-800 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <LineChart className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">Progress</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('caregiver')}
          className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-colors ${
            activeTab === 'caregiver'
              ? 'text-emerald-800 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <HeartHandshake className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">Caregiver</span>
        </button>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
