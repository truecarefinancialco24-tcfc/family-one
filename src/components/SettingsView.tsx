import React, { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Save, Settings } from 'lucide-react';
import { FamilyDatabase, Language } from '../types/family';

interface SettingsViewProps {
  lang: Language;
  db: FamilyDatabase;
  onUpdateClanInfo: (info: { clanName: string; originPlace: string; tagline: string }) => void;
  onImportDb: (nextDb: FamilyDatabase) => void;
  onResetSample: () => void;
}

export function SettingsView({
  lang,
  db,
  onUpdateClanInfo,
  onImportDb,
  onResetSample,
}: SettingsViewProps) {
  const isCeb = lang === 'ceb';
  const fileRef = useRef<HTMLInputElement>(null);

  const [clanName, setClanName] = useState(db.clanName);
  const [originPlace, setOriginPlace] = useState(db.originPlace);
  const [tagline, setTagline] = useState(db.tagline);
  const [notice, setNotice] = useState('');

  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateClanInfo({
      clanName: clanName.trim() || db.clanName,
      originPlace: originPlace.trim(),
      tagline: tagline.trim(),
    });
    setNotice(isCeb ? 'Na-save na ang impormasyon sa pamilya!' : 'Clan information saved!');
    setTimeout(() => setNotice(''), 3000);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `family-one-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as FamilyDatabase;
        if (!parsed || !Array.isArray(parsed.members)) {
          alert(isCeb ? 'Invalid backup file.' : 'Invalid backup file.');
          return;
        }
        onImportDb(parsed);
        setNotice(isCeb ? 'Malampuson ang pag-import sa backup!' : 'Backup imported successfully!');
      } catch {
        alert(isCeb ? 'Dili mabasa ang JSON file.' : 'Could not read JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Settings className="h-5 w-5 text-[#e5b454]" />
          {isCeb ? 'Impormasyon sa Pamilya / Clan' : 'Clan Information'}
        </h2>
        {notice && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            {notice}
          </div>
        )}
        <form onSubmit={handleSaveInfo} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              {isCeb ? 'Pangalan sa Pamilya / Clan' : 'Clan Name'}
            </label>
            <input
              value={clanName}
              onChange={(e) => setClanName(e.target.value)}
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              {isCeb ? 'Sinugdanan nga Lugar (Origin)' : 'Ancestral Origin Place'}
            </label>
            <input
              value={originPlace}
              onChange={(e) => setOriginPlace(e.target.value)}
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Tagline / Motto
            </label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-4 py-2 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
          >
            <Save className="h-4 w-4" />
            {isCeb ? 'I-save' : 'Save Settings'}
          </button>
        </form>
      </div>

      {/* Backup & Restore */}
      <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-6 space-y-4">
        <h3 className="text-base font-bold text-white">
          {isCeb ? 'Backup ug Restore (JSON)' : 'Backup & Restore (JSON)'}
        </h3>
        <p className="text-xs text-slate-400">
          {isCeb
            ? 'I-export ang tibuok family tree (apil ang mga pictures) aron ma-share sa ubang pamilya sa Messenger/Email o ma-save isip backup.'
            : 'Export the entire family tree (including photos) as a JSON file to back up or share with relatives.'}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-4 py-2 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
          >
            <Download className="h-4 w-4" />
            {isCeb ? 'I-export ang Backup' : 'Export Backup'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-4 py-2 text-xs font-semibold text-white hover:border-[#e5b454]/50"
          >
            <Upload className="h-4 w-4" />
            {isCeb ? 'I-import ang Backup' : 'Import Backup'}
          </button>
          <button
            onClick={() => {
              if (
                window.confirm(
                  isCeb
                    ? 'Ibalik sa sample Gonzales Clan data?'
                    : 'Reset back to sample Gonzales Clan data?'
                )
              ) {
                onResetSample();
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            {isCeb ? 'Ibalik sa Sample Data' : 'Reset Sample Data'}
          </button>
        </div>
      </div>
    </div>
  );
}
