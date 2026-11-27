import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  PlusSquare,
  QrCode,
  Share,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  InstallPlatformTab,
  useOnlineStatus,
  usePWAInstall,
} from '../hooks/usePWAInstall';

interface DownloadModalProps {
  isOpen: boolean;
  initialTab: InstallPlatformTab;
  isInstallable: boolean;
  downloadUrl: string;
  iosDownloadUrl: string;
  androidDownloadUrl: string;
  onInstallNative: () => Promise<boolean>;
  onClose: () => void;
}

const DownloadGuideModal: React.FC<DownloadModalProps> = ({
  isOpen,
  initialTab,
  isInstallable,
  downloadUrl,
  iosDownloadUrl,
  androidDownloadUrl,
  onInstallNative,
  onClose,
}) => {
  const [platformTab, setPlatformTab] = useState<InstallPlatformTab>(initialTab);
  const [copiedTarget, setCopiedTarget] = useState<'universal' | 'ios' | 'android' | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string>('');

  useEffect(() => {
    setPlatformTab(initialTab);
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  const activeDirectLink = platformTab === 'ios' ? iosDownloadUrl : androidDownloadUrl;

  const copyLink = async (url: string, target: 'universal' | 'ios' | 'android') => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 2200);
    } catch {
      setShareFeedback('Select and copy the link shown below.');
      window.setTimeout(() => setShareFeedback(''), 2500);
    }
  };

  const shareDirectLink = async (url: string, label: string) => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'BrightMind — Memory & Cognitive Companion',
          text: `Open this link on your ${label} to install BrightMind for free:`,
          url,
        });
        return;
      } catch {
        // user cancelled or share unavailable — fall through to copy
      }
    }
    await copyLink(url, platformTab);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-modal-title"
    >
      <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-2xl my-auto space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0">
              <Download className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
            </div>
            <div>
              <h3
                id="pwa-modal-title"
                className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white"
              >
                Easy Download for iOS &amp; Android
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Free full-screen app · Works offline · No app store password needed
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download guide"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Platform Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setPlatformTab('ios')}
            className={`min-h-[46px] rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
              platformTab === 'ios'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>iPhone &amp; iPad (iOS)</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatformTab('android')}
            className={`min-h-[46px] rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
              platformTab === 'android'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Android Devices</span>
          </button>
        </div>

        {/* Platform Instructions */}
        {platformTab === 'ios' ? (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3 text-sm text-slate-700 dark:text-slate-200">
            <div className="font-bold text-slate-900 dark:text-white">
              3 Easy Steps on iPhone or iPad (Safari):
            </div>
            <ol className="space-y-2.5">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-lg bg-emerald-800 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Open the link below in <strong>Safari</strong> on your iPhone or iPad.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-lg bg-emerald-800 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span className="inline-flex flex-wrap items-center gap-1">
                  Tap the <strong>Share</strong> icon
                  <Share className="w-4 h-4 inline text-emerald-700 dark:text-emerald-400" />
                  at the bottom (or top) bar of Safari.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-lg bg-emerald-800 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span className="inline-flex flex-wrap items-center gap-1">
                  Scroll down, tap <strong>Add to Home Screen</strong>
                  <PlusSquare className="w-4 h-4 inline text-emerald-700 dark:text-emerald-400" />,
                  then tap <strong>Add</strong>.
                </span>
              </li>
            </ol>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-4 text-sm text-slate-700 dark:text-slate-200">
            {isInstallable ? (
              <div className="space-y-3">
                <p className="font-semibold text-slate-900 dark:text-white">
                  Your device supports instant 1-tap installation!
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    const accepted = await onInstallNative();
                    if (accepted) onClose();
                  }}
                  className="w-full min-h-[52px] rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-base transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download className="w-5 h-5" />
                  <span>Install BrightMind App Now</span>
                </button>
              </div>
            ) : (
              <>
                <div className="font-bold text-slate-900 dark:text-white">
                  2 Easy Steps on Android (Chrome or Edge):
                </div>
                <ol className="space-y-2.5">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-emerald-800 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Open the Android link below in <strong>Chrome</strong> or <strong>Edge</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-emerald-800 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Tap the <strong>menu (⋮)</strong> in the top-right corner and select{' '}
                      <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                    </span>
                  </li>
                </ol>
              </>
            )}
          </div>
        )}

        {/* Direct Download Link + QR Code */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-2xl bg-amber-50/70 dark:bg-slate-800/50 border border-amber-200/80 dark:border-slate-700">
          <div className="sm:col-span-8 space-y-2.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Direct {platformTab === 'ios' ? 'iOS' : 'Android'} Download Link
            </div>
            <div className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300 truncate select-all">
              {activeDirectLink}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyLink(activeDirectLink, platformTab)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                {copiedTarget === platformTab ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-700" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  shareDirectLink(
                    downloadUrl,
                    platformTab === 'ios' ? 'iPhone or iPad' : 'Android phone or tablet'
                  )
                }
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Share2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Text / Send Link</span>
              </button>
            </div>
            {shareFeedback && (
              <p className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                {shareFeedback}
              </p>
            )}
          </div>

          <div className="sm:col-span-4 flex flex-col items-center justify-center p-3 rounded-2xl bg-white border border-slate-200">
            <QRCodeSVG
              value={activeDirectLink}
              size={104}
              bgColor="#ffffff"
              fgColor="#0f172a"
              level="M"
            />
            <span className="mt-2 text-[11px] font-semibold text-slate-600 text-center">
              Scan with Phone Camera
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC = () => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    urlInstallTarget,
    clearUrlInstallTarget,
    downloadUrl,
    iosDownloadUrl,
    androidDownloadUrl,
    install,
  } = usePWAInstall();

  const [showGuide, setShowGuide] = useState(false);
  const [modalTab, setModalTab] = useState<InstallPlatformTab>('ios');

  // Auto-open easy download modal when user arrives via ?install=ios | ?install=android | ?install=1
  useEffect(() => {
    if (urlInstallTarget && !isInstalled) {
      if (urlInstallTarget === 'ios') {
        setModalTab('ios');
      } else if (urlInstallTarget === 'android') {
        setModalTab('android');
      } else {
        setModalTab(isIOS ? 'ios' : 'android');
      }
      setShowGuide(true);
    }
  }, [urlInstallTarget, isInstalled, isIOS]);

  if (isInstalled) {
    return null;
  }

  const handleClose = () => {
    setShowGuide(false);
    clearUrlInstallTarget();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isInstallable) {
            install();
          } else {
            setModalTab(isIOS ? 'ios' : 'android');
            setShowGuide(true);
          }
        }}
        className="min-h-[44px] px-3.5 py-2 rounded-xl border border-emerald-700/30 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
        <span>{isIOS ? 'Download for iOS' : 'Download iOS / Android'}</span>
      </button>

      <DownloadGuideModal
        isOpen={showGuide}
        initialTab={modalTab}
        isInstallable={isInstallable}
        downloadUrl={downloadUrl}
        iosDownloadUrl={iosDownloadUrl}
        androidDownloadUrl={androidDownloadUrl}
        onInstallNative={install}
        onClose={handleClose}
      />
    </>
  );
};

interface MobileDownloadCardProps {
  largeText?: boolean;
}

export const MobileDownloadCard: React.FC<MobileDownloadCardProps> = ({ largeText = false }) => {
  const {
    isInstallable,
    isInstalled,
    downloadUrl,
    iosDownloadUrl,
    androidDownloadUrl,
    install,
  } = usePWAInstall();

  const [showModal, setShowModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState<InstallPlatformTab>('ios');
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleCopyUniversal = async () => {
    try {
      await navigator.clipboard.writeText(downloadUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleShareUniversal = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Download BrightMind (iOS & Android)',
          text: 'Install BrightMind on your iPhone, iPad, or Android device with one easy link:',
          url: downloadUrl,
        });
        return;
      } catch {
        // user cancelled share
      }
    }
    await handleCopyUniversal();
  };

  return (
    <>
      <section
        aria-label="Easy download for iOS and Android"
        className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
      >
        <div className="lg:col-span-8 space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              Take BrightMind Anywhere · Works Offline on Phones &amp; Tablets
            </div>
            <h2
              className={`font-display font-bold text-slate-900 dark:text-white tracking-tight ${
                largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
            >
              Easy Download for iOS &amp; Android
            </h2>
            <p
              className={`text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl ${
                largeText ? 'text-base' : 'text-sm'
              }`}
            >
              Add BrightMind directly to your iPhone, iPad, or Android home screen in seconds—no app store password needed. Share the direct link below with family or caregivers for effortless setup.
            </p>
          </div>

          {/* Primary iOS & Android Download Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedTab('ios');
                setShowModal(true);
              }}
              className="min-h-[50px] px-5 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition-opacity flex items-center gap-2.5 shadow-sm"
            >
              <Smartphone className="w-5 h-5" />
              <span>Download for iOS (iPhone &amp; iPad)</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                if (isInstallable) {
                  await install();
                } else {
                  setSelectedTab('android');
                  setShowModal(true);
                }
              }}
              className="min-h-[50px] px-5 py-3 rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-sm transition-colors flex items-center gap-2.5 shadow-sm"
            >
              <Download className="w-5 h-5" />
              <span>Download for Android</span>
            </button>
          </div>

          {/* Copyable Direct Download Link Bar */}
          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-2xl">
            <a
              href={downloadUrl}
              onClick={(e) => {
                e.preventDefault();
                setSelectedTab('ios');
                setShowModal(true);
              }}
              className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 hover:border-emerald-600 transition-colors overflow-hidden"
            >
              <span className="truncate">{downloadUrl}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            </a>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyUniversal}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShareUniversal}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-emerald-700/30 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Send Link</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Scannable QR Code for Instant Phone Download */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center space-y-3">
          <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <QRCodeSVG
              value={downloadUrl}
              size={124}
              bgColor="#ffffff"
              fgColor="#0f172a"
              level="M"
            />
          </div>
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Scan to Download on Phone</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Point your iPhone, iPad, or Android camera here
            </p>
          </div>
        </div>
      </section>

      <DownloadGuideModal
        isOpen={showModal}
        initialTab={selectedTab}
        isInstallable={isInstallable}
        downloadUrl={downloadUrl}
        iosDownloadUrl={iosDownloadUrl}
        androidDownloadUrl={androidDownloadUrl}
        onInstallNative={install}
        onClose={() => setShowModal(false)}
      />
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline Mode Active · Your puzzles and progress are saved on this device</span>
    </div>
  );
};
