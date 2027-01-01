import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Download, Smartphone, QrCode, Copy, Check } from 'lucide-react';
import { FamilyOneLogo } from './FamilyOneLogo';

const APK_DOWNLOAD_URL =
  'https://github.com/truecarefinancialco24-tcfc/family-one/releases/latest/download/FamilyOne-Android.apk';

interface InstallAppModalProps {
  onClose: () => void;
  canPromptPwa: boolean;
  onPromptPwa: () => void;
}

export function InstallAppModal({
  onClose,
  canPromptPwa,
  onPromptPwa,
}: InstallAppModalProps) {
  const [apkQr, setApkQr] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(APK_DOWNLOAD_URL, {
      width: 480,
      margin: 2,
      color: { dark: '#090b10', light: '#ffffff' },
    })
      .then(setApkQr)
      .catch(() => setApkQr(''));
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(APK_DOWNLOAD_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#e5b454]/35 bg-[#11151f] shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 text-center space-y-4">
          <div className="flex flex-col items-center">
            <FamilyOneLogo className="h-14 w-14" />
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
              <QrCode className="h-3 w-3" /> Standalone Android App
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-white">
              Install FamilyOne on Your Phone
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Scan this QR code with your Android phone to download{' '}
              <strong className="text-white">FamilyOne-Android.apk</strong> directly — no
              Google Chrome bar!
            </p>
          </div>

          <div className="mx-auto inline-flex flex-col items-center rounded-2xl bg-white p-4 shadow-xl">
            {apkQr ? (
              <img src={apkQr} alt="FamilyOne APK QR Code" className="h-48 w-48" />
            ) : (
              <div className="flex h-48 w-48 items-center justify-center text-xs text-slate-500">
                Generating QR...
              </div>
            )}
            <p className="mt-2 text-[11px] font-extrabold text-[#090b10]">
              FamilyOne-Android.apk
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <a
              href={APK_DOWNLOAD_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              <Download className="h-4 w-4" />
              Download Android .APK
            </a>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#e5b454]/50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy APK Link'}
              </button>
              {canPromptPwa ? (
                <button
                  onClick={onPromptPwa}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#e5b454] px-3 py-2 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Install PWA
                </button>
              ) : (
                <button
                  onClick={onClose}
                  className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs font-semibold text-slate-300"
                >
                  Close
                </button>
              )}
            </div>
          </div>

          <p className="rounded-xl border border-[#232a3b] bg-[#0b0e15] px-3 py-2 text-[11px] text-slate-400">
            <strong className="text-slate-200">iPhone (Safari):</strong> Open this link → tap{' '}
            <strong>Share</strong> → <strong>Add to Home Screen</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
