import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  HeartPulse,
  Lock,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';

export type ComplianceSection = 'privacy' | 'medical' | 'terms' | 'data';

interface ComplianceFooterAndModalProps {
  isSignedIn: boolean;
  displayName: string;
  onExportAllData: () => void;
  onDeleteAllUserData: () => Promise<{ ok: boolean; message: string }>;
}

export const ComplianceFooterAndModal: React.FC<ComplianceFooterAndModalProps> = ({
  isSignedIn,
  displayName,
  onExportAllData,
  onDeleteAllUserData,
}) => {
  const [activeModal, setActiveModal] = useState<ComplianceSection | null>(null);
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteFeedback, setDeleteFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const openSection = (section: ComplianceSection) => {
    setDeleteFeedback(null);
    setConfirmText('');
    setActiveModal(section);
  };

  const handleConfirmDelete = async () => {
    if (confirmText.trim().toUpperCase() !== 'DELETE') return;
    setIsDeleting(true);
    setDeleteFeedback(null);
    try {
      const result = await onDeleteAllUserData();
      setDeleteFeedback(result);
      if (result.ok) {
        setConfirmText('');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      {/* Accessible Compliance Footer */}
      <footer
        aria-label="Privacy, safety, and compliance notices"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 mt-6 border-t border-slate-200 dark:border-slate-800 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>BrightMind — Supportive Cognitive Wellness &amp; Memory Companion</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Wellness Notice: BrightMind is a supportive memory exercise and reflection app for all ages. It is not a medical device and does not diagnose, treat, cure, or prevent dementia, Alzheimer&apos;s, or any medical condition. Zero third-party ads or data sales.
            </p>
          </div>

          <nav
            aria-label="Legal and data safety links"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => openSection('privacy')}
              className="min-h-[44px] py-2 hover:text-emerald-800 dark:hover:text-emerald-400 underline-offset-4 hover:underline transition-colors"
            >
              Privacy Policy &amp; Data Safety
            </button>
            <button
              type="button"
              onClick={() => openSection('medical')}
              className="min-h-[44px] py-2 hover:text-emerald-800 dark:hover:text-emerald-400 underline-offset-4 hover:underline transition-colors"
            >
              Wellness Disclaimer
            </button>
            <button
              type="button"
              onClick={() => openSection('terms')}
              className="min-h-[44px] py-2 hover:text-emerald-800 dark:hover:text-emerald-400 underline-offset-4 hover:underline transition-colors"
            >
              Terms &amp; Family Safety
            </button>
            <button
              type="button"
              onClick={() => openSection('data')}
              className="min-h-[44px] py-2 text-rose-700 dark:text-rose-400 hover:underline underline-offset-4 transition-colors"
            >
              Export / Delete My Data
            </button>
          </nav>
        </div>
      </footer>

      {/* Compliance & Data Safety Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="compliance-modal-title"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-2xl my-auto space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
                </div>
                <div>
                  <h2
                    id="compliance-modal-title"
                    className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white"
                  >
                    Privacy, Safety &amp; Account Data Controls
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Transparent data practices aligned with Google Play User Data, Health &amp; Families standards
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close privacy and compliance dialog"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setActiveModal('privacy')}
                className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  activeModal === 'privacy'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Privacy Policy</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('medical')}
                className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  activeModal === 'medical'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <HeartPulse className="w-3.5 h-3.5" />
                <span>Wellness Notice</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('terms')}
                className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  activeModal === 'terms'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Terms &amp; Safety</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('data')}
                className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  activeModal === 'data'
                    ? 'bg-rose-700 text-white shadow-sm'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>My Data</span>
              </button>
            </div>

            {/* Section Body */}
            <div className="max-h-[55vh] overflow-y-auto pr-1 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeModal === 'privacy' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-1.5">
                    <div className="font-bold text-emerald-950 dark:text-emerald-200">
                      Google Play Data Safety Summary
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
                      <li><strong>No Data Sold &amp; No Third-Party Ads:</strong> BrightMind never sells personal data, never shares data with ad brokers, and includes zero third-party advertising trackers.</li>
                      <li><strong>Encrypted in Transit:</strong> All optional cloud sync traffic is encrypted over HTTPS/TLS via Google Firebase.</li>
                      <li><strong>Offline-First Local Play:</strong> You can play all 6 memory games and write in the Memory Journal without signing in; preferences and local entries stay solely on your device.</li>
                      <li><strong>Optional Cloud Sync:</strong> If you sign in with Google, we store your chosen nickname, theme/accessibility settings, puzzle progress summaries, caregiver share code, and private owner-only journal entries in Cloud Firestore.</li>
                      <li><strong>Zero-PII Caregiver Sharing:</strong> Caregiver share codes expose only your chosen display name and cognitive progress summary—never your email address, account credentials, or private Memory Journal entries.</li>
                      <li><strong>Voice Features:</strong> Spoken affirmations (Web Speech synthesis) and optional journal voice dictation use your browser&apos;s native speech engine; BrightMind does not record or store audio files.</li>
                    </ul>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    You retain full control of your data at all times. You may export a complete copy or permanently delete your account and all cloud/local data anytime under the <strong>My Data</strong> tab.
                  </p>
                </div>
              )}

              {activeModal === 'medical' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2">
                    <div className="font-bold text-amber-950 dark:text-amber-200 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Important Health &amp; Wellness Non-Diagnosis Notice</span>
                    </div>
                    <p>
                      BrightMind is designed solely as an uplifting cognitive practice, memory-aid game, and personal reflection journal for general wellness and family engagement.
                    </p>
                    <p>
                      <strong>Not a Medical Device:</strong> BrightMind is not cleared or approved by the FDA or any medical regulatory authority. Scores, daily streaks, and journal clarity ratings are self-guided wellness indicators and do not constitute medical diagnosis, clinical assessment, treatment, or therapy for memory loss, dementia, Alzheimer&apos;s disease, or any neurological condition.
                    </p>
                    <p>
                      Always consult a qualified physician, neurologist, or healthcare provider regarding memory changes, diagnosis, or care plans. In a medical emergency, contact local emergency services immediately.
                    </p>
                  </div>
                </div>
              )}

              {activeModal === 'terms' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Terms of Supportive Use &amp; All-Ages Family Safety
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                      <li><strong>Designed for All Ages:</strong> BrightMind contains calm, family-friendly imagery, zero ads, zero in-app purchases, and zero unmoderated public chat rooms.</li>
                      <li><strong>Consent-Based Caregiver Sharing:</strong> Share your Caregiver Code only with trusted family members or care partners. You can stop sharing and delete your Caregiver Share snapshot anytime from the <strong>My Data</strong> tab.</li>
                      <li><strong>Private Journal Ownership:</strong> Your Memory &amp; Recovery Journal entries are strictly private to your signed-in account and are never visible to caregivers via the Share Code.</li>
                      <li><strong>Accessibility Commitment:</strong> Built with WCAG 2.1 AA contrast targets, keyboard navigation, large-text mode, screen-reader labels, and generous touch targets.</li>
                    </ul>
                  </div>
                </div>
              )}

              {activeModal === 'data' && (
                <div className="space-y-4">
                  {/* Export Data */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900 dark:text-white">
                        Export a Copy of Your Data (JSON)
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Download your profile settings, puzzle session history, caregiver notes, and Memory Journal entries.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onExportAllData}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 shrink-0 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download My Data</span>
                    </button>
                  </div>

                  {/* Delete Account & All Data (Google Play Mandatory In-App Deletion) */}
                  <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 space-y-3">
                    <div className="space-y-1">
                      <div className="font-bold text-rose-950 dark:text-rose-200 flex items-center gap-2">
                        <Trash2 className="w-4 h-4 shrink-0" />
                        <span>Permanently Delete My Account &amp; All Data</span>
                      </div>
                      <p className="text-xs text-rose-900/90 dark:text-rose-200/90 leading-relaxed">
                        {isSignedIn
                          ? `This permanently deletes your cloud profile (${displayName}), saved game sessions, caregiver share snapshot, caregiver notes, private Memory Journal entries, local device data, and signs out/removes your authentication account.`
                          : 'You are currently playing in local device mode. Confirming below will permanently erase all saved preferences, daily goals, and journal entries stored on this device.'}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <input
                        type="text"
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        placeholder='Type DELETE to confirm'
                        aria-label="Type DELETE to confirm permanent deletion"
                        className="min-h-[44px] flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 text-xs font-mono text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        disabled={confirmText.trim().toUpperCase() !== 'DELETE' || isDeleting}
                        onClick={handleConfirmDelete}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors shrink-0"
                      >
                        {isDeleting ? 'Deleting Data...' : 'Delete All Data & Account'}
                      </button>
                    </div>

                    {deleteFeedback && (
                      <div
                        role="status"
                        className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2 ${
                          deleteFeedback.ok
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200'
                        }`}
                      >
                        {deleteFeedback.ok ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <span>{deleteFeedback.message}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full min-h-[48px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
