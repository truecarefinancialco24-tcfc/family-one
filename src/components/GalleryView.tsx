import React, { useRef, useState } from 'react';
import {
  Camera,
  Upload,
  X,
  Trash2,
  MapPin,
  Calendar,
  Tag,
  Image as ImageIcon,
} from 'lucide-react';
import { FamilyMember, FamilyPhoto, Language } from '../types/family';
import { compressImageFile } from '../lib/image';
import { getDisplayName } from '../lib/format';

interface GalleryViewProps {
  lang: Language;
  members: FamilyMember[];
  photos: FamilyPhoto[];
  onAddPhoto: (photo: Omit<FamilyPhoto, 'id' | 'createdAt'>) => void;
  onDeletePhoto: (id: string) => void;
  onSelectMember: (m: FamilyMember) => void;
}

export function GalleryView({
  lang,
  members,
  photos,
  onAddPhoto,
  onDeletePhoto,
  onSelectMember,
}: GalleryViewProps) {
  const isCeb = lang === 'ceb';
  const fileRef = useRef<HTMLInputElement>(null);

  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [location, setLocation] = useState('');
  const [generationTag, setGenerationTag] = useState('Gen 1–4');
  const [uploadedBy, setUploadedBy] = useState('');
  const [taggedIds, setTaggedIds] = useState<string[]>([]);
  const [dataUrl, setDataUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [lightbox, setLightbox] = useState<FamilyPhoto | null>(null);

  const byId = new Map(members.map((m) => [m.id, m]));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const compressed = await compressImageFile(file, 1080, 0.78);
      setDataUrl(compressed);
    } catch {
      setError(
        isCeb
          ? 'Dili ma-upload ang hulagway. Palihug gamita ang JPG/PNG.'
          : 'Failed to process image file. Please select a valid JPG/PNG.'
      );
    } finally {
      setUploading(false);
    }
  };

  const toggleTag = (id: string) => {
    setTaggedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataUrl) {
      setError(isCeb ? 'Palihug pili ug picture una.' : 'Please choose a photo first.');
      return;
    }
    if (!title.trim()) {
      setError(isCeb ? 'Palihug butangi ug titulo ang hulagway.' : 'Please enter a photo title.');
      return;
    }

    onAddPhoto({
      title: title.trim(),
      caption: caption.trim() || undefined,
      year: year.trim() || undefined,
      location: location.trim() || undefined,
      generationTag: generationTag.trim() || undefined,
      uploadedBy: uploadedBy.trim() || undefined,
      taggedMemberIds: taggedIds,
      dataUrl,
    });

    setTitle('');
    setCaption('');
    setLocation('');
    setUploadedBy('');
    setTaggedIds([]);
    setDataUrl('');
    setShowUpload(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#232a3b] bg-[#11151f] p-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Camera className="h-5 w-5 text-[#e5b454]" />
            {isCeb ? 'Album sa Pamilya (Mga Hulagway)' : 'Family Photo Album'}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {isCeb
              ? 'Mag-upload ug bag-o o karaang pictures aron ma-update ug mailhan sa mga sumusunod nga henerasyon.'
              : 'Upload old and new family photos so future generations stay updated and recognize relatives.'}
          </p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e5b454] px-4 py-2.5 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
        >
          <Upload className="h-4 w-4" />
          {isCeb ? 'Upload Bag-ong Picture' : 'Upload New Photo'}
        </button>
      </div>

      {/* Gallery Grid */}
      {photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2f384e] bg-[#11151f]/60 p-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e5b454]/10 text-[#e5b454]">
            <ImageIcon className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-base font-bold text-white">
            {isCeb ? 'Wala pay hulagway nga na-upload' : 'No family photos uploaded yet'}
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            {isCeb
              ? 'I-upload ang mga reunion photos, karaang hulagway nila Lolo ug Lola, o bag-ong pictures sa mga apo aron ma-preserve para sa sunod nga henerasyon.'
              : 'Upload reunion photos, grandparents’ vintage pictures, or updates from branches abroad to preserve them for future generations.'}
          </p>
          <button
            onClick={() => setShowUpload(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-5 py-2.5 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
          >
            <Upload className="h-4 w-4" />
            {isCeb ? 'Sugdi ang Pag-upload' : 'Upload First Photo'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="group overflow-hidden rounded-2xl border border-[#232a3b] bg-[#11151f] transition hover:border-[#e5b454]/45"
            >
              <button
                onClick={() => setLightbox(photo)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-black"
              >
                <img
                  src={photo.dataUrl}
                  alt={photo.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                {photo.generationTag && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#f3d285] backdrop-blur-sm">
                    {photo.generationTag}
                  </span>
                )}
              </button>
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-white line-clamp-1">{photo.title}</h3>
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          isCeb ? 'Tangtangon ni nga hulagway?' : 'Delete this photo?'
                        )
                      ) {
                        onDeletePhoto(photo.id);
                      }
                    }}
                    className="rounded p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {photo.caption && (
                  <p className="text-xs text-slate-400 line-clamp-2">{photo.caption}</p>
                )}
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                  {photo.year && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#e5b454]" />
                      {photo.year}
                    </span>
                  )}
                  {photo.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#e5b454]" />
                      {photo.location}
                    </span>
                  )}
                </div>
                {photo.taggedMemberIds.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {photo.taggedMemberIds.map((id) => {
                      const m = byId.get(id);
                      if (!m) return null;
                      return (
                        <button
                          key={id}
                          onClick={() => onSelectMember(m)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#2a3347] bg-[#0b0e15] px-2 py-0.5 text-[10px] text-slate-300 hover:border-[#e5b454]/50 hover:text-[#f3d285]"
                        >
                          <Tag className="h-2.5 w-2.5" />
                          {m.firstName}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#262f45] bg-[#11151f] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#232a3b] px-5 py-4">
              <h3 className="text-base font-bold text-white">
                {isCeb ? 'Mag-upload og Hulagway' : 'Upload Family Photo'}
              </h3>
              <button
                onClick={() => setShowUpload(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
              {error && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {dataUrl ? (
                  <div className="relative aspect-video overflow-hidden rounded-xl border border-[#2a3347] bg-black">
                    <img src={dataUrl} alt="Preview" className="h-full w-full object-contain" />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="absolute bottom-2 right-2 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black"
                    >
                      {isCeb ? 'Ilisi' : 'Change'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#2f384e] bg-[#0b0e15] text-slate-400 transition hover:border-[#e5b454]/60 hover:text-[#f3d285]"
                  >
                    <Upload className="h-8 w-8 mb-2" />
                    <span className="text-sm font-semibold">
                      {uploading
                        ? isCeb
                          ? 'Gi-proseso ang hulagway...'
                          : 'Compressing image...'
                        : isCeb
                        ? 'I-click aron mopili og picture'
                        : 'Click to select a photo'}
                    </span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    {isCeb ? 'Titulo *' : 'Photo Title *'}
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Bohol Clan Reunion"
                    className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    {isCeb ? 'Tuig (Year)' : 'Year'}
                  </label>
                  <input
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2027"
                    className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    {isCeb ? 'Lugar' : 'Location'}
                  </label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Tagbilaran, Bohol"
                    className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    {isCeb ? 'Henerasyon Tag' : 'Generation Tag'}
                  </label>
                  <input
                    value={generationTag}
                    onChange={(e) => setGenerationTag(e.target.value)}
                    placeholder="Gen 1–2 / Gen 3–4"
                    className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    {isCeb ? 'Gi-upload ni (optional)' : 'Uploaded By (optional)'}
                  </label>
                  <input
                    value={uploadedBy}
                    onChange={(e) => setUploadedBy(e.target.value)}
                    placeholder="e.g. Mark"
                    className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {isCeb ? 'Caption / Story' : 'Caption / Story'}
                </label>
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {isCeb ? 'I-tag ang mga Miyembro sa Picture' : 'Tag Family Members'}
                </label>
                <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-[#232a3b] bg-[#0b0e15] p-2.5">
                  {members.map((m) => {
                    const active = taggedIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleTag(m.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          active
                            ? 'bg-[#e5b454] text-[#090b10]'
                            : 'border border-[#2a3347] bg-[#11151f] text-slate-300 hover:border-[#e5b454]/40'
                        }`}
                      >
                        {getDisplayName(m)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
                  className="rounded-xl border border-[#2a3347] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
                >
                  {isCeb ? 'Kansela' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#e5b454] px-5 py-2 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
                >
                  {isCeb ? 'I-save ang Picture' : 'Save Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-4xl overflow-hidden rounded-2xl border border-[#2a3347] bg-[#11151f]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightbox(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox.dataUrl}
              alt={lightbox.title}
              className="max-h-[70vh] w-full object-contain bg-black"
            />
            <div className="p-4 space-y-1">
              <h3 className="text-base font-bold text-white">{lightbox.title}</h3>
              {lightbox.caption && <p className="text-xs text-slate-300">{lightbox.caption}</p>}
              <p className="text-[11px] text-slate-400">
                {[lightbox.year, lightbox.location, lightbox.generationTag]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
