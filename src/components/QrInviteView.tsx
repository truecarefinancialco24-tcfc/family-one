import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Download,
  Copy,
  Check,
  Lock,
  Unlock,
  Smartphone,
  ShieldCheck,
  Printer,
} from 'lucide-react';
import { ClanAccount, Language } from '../types/family';

interface QrInviteViewProps {
  lang: Language;
  clan: ClanAccount;
  onUpdatePasscode: (passcode: string | undefined) => void;
}

export function QrInviteView({ lang, clan, onUpdatePasscode }: QrInviteViewProps) {
  const isCeb = lang === 'ceb';
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [apkQrDataUrl, setApkQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [pinInput, setPinInput] = useState(clan.passcode || '');
  const [pinNotice, setPinNotice] = useState('');

  const apkDownloadUrl =
    'https://github.com/truecarefinancialco24-tcfc/family-one/releases/latest/download/FamilyOne-Android.apk';

  // Uses the live domain when deployed, or current origin in dev
  const origin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://gonzales-familyone.fynx-ph.workers.dev';
  const inviteUrl = `${origin}/?clan=${encodeURIComponent(clan.slug)}`;

  useEffect(() => {
    setPinInput(clan.passcode || '');
  }, [clan.id, clan.passcode]);

  useEffect(() => {
    QRCode.toDataURL(inviteUrl, {
      width: 520,
      margin: 2,
      color: {
        dark: '#090b10',
        light: '#ffffff',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [inviteUrl]);

  useEffect(() => {
    QRCode.toDataURL(apkDownloadUrl, {
      width: 420,
      margin: 2,
      color: {
        dark: '#090b10',
        light: '#ffffff',
      },
    })
      .then((url) => setApkQrDataUrl(url))
      .catch(() => setApkQrDataUrl(''));
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${clan.slug}-familyone-qr.png`;
    a.click();
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    onUpdatePasscode(cleaned || undefined);
    setPinNotice(
      cleaned
        ? isCeb
          ? `Naka-ON na ang Private Family PIN: ${cleaned}`
          : `Private Family PIN enabled: ${cleaned}`
        : isCeb
        ? 'Gi-disable na ang Family PIN (abli para sa naay link).'
        : 'Family PIN disabled.'
    );
    setTimeout(() => setPinNotice(''), 3500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* QR Code Card (Printable!) */}
      <div className="rounded-3xl border border-[#e5b454]/30 bg-gradient-to-br from-[#161a26] via-[#11151f] to-[#1d160c] p-6 sm:p-8 text-center space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b454]/30 bg-[#e5b454]/10 px-3 py-1 text-[11px] font-bold text-[#f3d285]">
            <QrCode className="h-3.5 w-3.5" />
            {isCeb ? 'I-scan Aron Maka-App ang Tanan' : 'Scan to Get the Family App'}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-white">{clan.db.clanName}</h2>
          <p className="mt-1 text-xs text-slate-400">
            {isCeb
              ? 'I-scan ni sa cellphone sa matag miyembro sa pamilya aron ma-install nila ang private FamilyOne app.'
              : 'Every relative can scan this QR code to open and install your private family app.'}
          </p>
        </div>

        {/* White crisp QR box for best camera scanning */}
        <div className="mx-auto inline-flex flex-col items-center rounded-2xl bg-white p-5 shadow-2xl">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`${clan.db.clanName} QR Code`}
              className="h-56 w-56 sm:h-64 sm:w-64"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center text-slate-500 text-xs">
              Generating QR...
            </div>
          )}
          <p className="mt-2 text-xs font-extrabold text-[#090b10]">
            {clan.db.clanName} · FamilyOne
          </p>
          {clan.passcode && (
            <p className="mt-0.5 text-[11px] font-bold text-amber-700">
              Private PIN: {clan.passcode}
            </p>
          )}
        </div>

        {/* URL bar */}
        <div className="flex items-center gap-2 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2">
          <span className="flex-1 truncate text-left font-mono text-[11px] text-slate-300">
            {inviteUrl}
          </span>
          <button
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#e5b454]/15 px-2.5 py-1.5 text-[11px] font-bold text-[#f3d285] hover:bg-[#e5b454]/25"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? (isCeb ? 'Na-copy!' : 'Copied!') : 'Copy'}
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap justify-center gap-2.5 no-print">
          <button
            onClick={handleDownloadQr}
            className="inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-5 py-2.5 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
          >
            <Download className="h-4 w-4" />
            {isCeb ? 'Download QR Image' : 'Download QR PNG'}
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#e5b454]/50"
          >
            <Printer className="h-4 w-4" />
            {isCeb ? 'I-print para Reunion' : 'Print Poster'}
          </button>
        </div>
      </div>

      {/* Right column: Private Family Lock + Install Steps */}
      <div className="space-y-5">
        {/* Privacy Lock Settings */}
        <form
          onSubmit={handleSavePin}
          className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-white">
                <ShieldCheck className="h-5 w-5 text-[#e5b454]" />
                {isCeb ? 'Family Privacy Lock (PIN)' : 'Private Family Lock (PIN)'}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                {isCeb
                  ? 'Butangi og private PIN aron ang mga paryente ra nga naay code ang makakita sa Family Tree, Feed, ug mga family pictures.'
                  : 'Set a private PIN so only relatives with the code can view the tree, feed, and family photos.'}
              </p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                clan.passcode
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {clan.passcode ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
              {clan.passcode ? 'Private' : 'Open'}
            </span>
          </div>

          {pinNotice && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
              {pinNotice}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={isCeb ? 'Ibutang ang PIN (e.g. 2027)' : 'Enter Family PIN (e.g. 2027)'}
              className="flex-1 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3.5 py-2.5 text-sm font-bold tracking-widest text-white focus:border-[#e5b454] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#e5b454] px-5 py-2.5 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
            >
              {isCeb ? 'I-save ang PIN' : 'Save PIN'}
            </button>
          </div>

          {clan.passcode && (
            <button
              type="button"
              onClick={() => {
                setPinInput('');
                onUpdatePasscode(undefined);
                setPinNotice(isCeb ? 'Gi-tangtang na ang PIN.' : 'PIN removed.');
              }}
              className="text-xs text-rose-300 hover:underline"
            >
              {isCeb ? 'Tangtanga ang Family PIN' : 'Remove Family PIN'}
            </button>
          )}
        </form>

        {/* Direct Android APK QR Code */}
        <div className="rounded-2xl border border-emerald-500/30 bg-[#0d1914] p-5 flex flex-col sm:flex-row items-center gap-4">
          <div className="shrink-0 rounded-xl bg-white p-2.5 shadow-lg">
            {apkQrDataUrl ? (
              <img
                src={apkQrDataUrl}
                alt="FamilyOne Android APK QR"
                className="h-28 w-28"
              />
            ) : (
              <div className="h-28 w-28 flex items-center justify-center text-[10px] text-slate-500">
                QR...
              </div>
            )}
          </div>
          <div className="flex-1 text-center sm:text-left space-y-2">
            <span className="inline-block rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
              Android Standalone APK
            </span>
            <h3 className="text-sm font-bold text-white">
              Direct Install QR (No Chrome Needed!)
            </h3>
            <p className="text-[11px] text-slate-300">
              Scan this QR to download <strong>FamilyOne-Android.apk</strong> directly (not a
              ZIP file).
            </p>
            <a
              href={apkDownloadUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"
            >
              <Download className="h-3.5 w-3.5" />
              Download .APK Direct
            </a>
          </div>
        </div>

        {/* How to install on phones */}
        <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-6 space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-white">
            <Smartphone className="h-4 w-4 text-[#e5b454]" />
            {isCeb
              ? 'Unsaon Pag-install sa Cellphone Human Ma-scan'
              : 'How Relatives Install After Scanning'}
          </h3>
          <ol className="space-y-2.5 text-xs text-slate-300 list-decimal list-inside">
            <li>
              <strong className="text-white">
                {isCeb ? 'I-scan ang QR code' : 'Scan the QR code'}
              </strong>{' '}
              {isCeb
                ? 'gamit ang camera sa cellphone (Android o iPhone).'
                : 'using any phone camera (Android or iPhone).'}
            </li>
            <li>
              <strong className="text-white">
                {isCeb ? 'Ibutang ang Private PIN' : 'Enter the Private PIN'}
              </strong>{' '}
              {isCeb
                ? 'aron makasulod sa private space sa pamilya.'
                : 'to unlock your private family workspace.'}
            </li>
            <li>
              <strong className="text-white">Android (Chrome):</strong>{' '}
              {isCeb
                ? 'I-tap ang ⋮ menu → "Install app" o "Add to Home screen".'
                : 'Tap ⋮ menu → "Install app" or "Add to Home screen".'}
            </li>
            <li>
              <strong className="text-white">iPhone (Safari):</strong>{' '}
              {isCeb
                ? 'I-tap ang Share icon → "Add to Home Screen".'
                : 'Tap the Share button → "Add to Home Screen".'}
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
