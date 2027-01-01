import React, { useRef, useState } from 'react';
import {
  Camera,
  Heart,
  MessageCircle,
  Send,
  MapPin,
  Lock,
  Trash2,
  X,
  Tag,
} from 'lucide-react';
import { FamilyMember, FamilyPost, Language } from '../types/family';
import { compressImageFile } from '../lib/image';
import { getDisplayName } from '../lib/format';

interface FeedViewProps {
  lang: Language;
  clanName: string;
  members: FamilyMember[];
  posts: FamilyPost[];
  onAddPost: (post: Omit<FamilyPost, 'id' | 'likes' | 'comments' | 'createdAt'>) => void;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, authorName: string, text: string) => void;
  onDeletePost: (postId: string) => void;
  onSelectMember: (m: FamilyMember) => void;
}

export function FeedView({
  lang,
  clanName,
  members,
  posts,
  onAddPost,
  onToggleLike,
  onAddComment,
  onDeletePost,
  onSelectMember,
}: FeedViewProps) {
  const isCeb = lang === 'ceb';
  const fileRef = useRef<HTMLInputElement>(null);

  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [caption, setCaption] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [taggedIds, setTaggedIds] = useState<string[]>([]);
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentAuthor, setCommentAuthor] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const byId = new Map(members.map((m) => [m.id, m]));

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, 1080, 0.78);
      setPhotoDataUrl(compressed);
    } finally {
      setUploading(false);
    }
  };

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && !photoDataUrl) return;
    onAddPost({
      authorName: authorName.trim() || (isCeb ? 'Miyembro sa Pamilya' : 'Family Member'),
      location: location.trim() || undefined,
      caption: caption.trim(),
      photoDataUrl: photoDataUrl || undefined,
      taggedMemberIds: taggedIds,
    });
    setCaption('');
    setLocation('');
    setPhotoDataUrl('');
    setTaggedIds([]);
    setShowTagPicker(false);
  };

  const handleCommentSubmit = (postId: string) => {
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    onAddComment(
      postId,
      commentAuthor.trim() || authorName.trim() || (isCeb ? 'Paryente' : 'Relative'),
      text
    );
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Private banner */}
      <div className="flex items-center justify-between rounded-2xl border border-[#e5b454]/25 bg-[#11151f] px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Lock className="h-4 w-4 text-[#e5b454]" />
          <span>
            <strong className="text-white">{clanName}</strong> —{' '}
            {isCeb
              ? 'Private Family Feed (mga miyembro ra ang makakita)'
              : 'Private Family Feed (members only)'}
          </span>
        </div>
      </div>

      {/* Composer */}
      <form
        onSubmit={handlePost}
        className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-5 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder={isCeb ? 'Imong pangalan (e.g. Mark Gonzales)' : 'Your name'}
            className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs text-white focus:border-[#e5b454] focus:outline-none"
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={isCeb ? 'Lugar (e.g. Cebu / Dubai)' : 'Location (optional)'}
            className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs text-white focus:border-[#e5b454] focus:outline-none"
          />
        </div>

        <textarea
          rows={3}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={
            isCeb
              ? 'I-share ang bag-ong picture o balita sa pamilya...'
              : 'Share a family update, memory, or photo...'
          }
          className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
        />

        {photoDataUrl && (
          <div className="relative overflow-hidden rounded-xl border border-[#2a3347] bg-black">
            <img src={photoDataUrl} alt="Upload preview" className="max-h-72 w-full object-contain" />
            <button
              type="button"
              onClick={() => setPhotoDataUrl('')}
              className="absolute right-2 top-2 rounded-full bg-black/75 p-1.5 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {showTagPicker && (
          <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-[#232a3b] bg-[#0b0e15] p-2.5">
            {members.map((m) => {
              const active = taggedIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    setTaggedIds((prev) =>
                      prev.includes(m.id) ? prev.filter((id) => id !== m.id) : [...prev, m.id]
                    )
                  }
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    active
                      ? 'bg-[#e5b454] text-[#090b10]'
                      : 'border border-[#2a3347] bg-[#11151f] text-slate-300'
                  }`}
                >
                  {m.firstName} {m.currentSurname}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoPick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#e5b454]/50"
            >
              <Camera className="h-4 w-4 text-[#e5b454]" />
              {uploading
                ? isCeb
                  ? 'Gi-upload...'
                  : 'Processing...'
                : isCeb
                ? 'Dugang Picture'
                : 'Add Photo'}
            </button>
            <button
              type="button"
              onClick={() => setShowTagPicker((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#e5b454]/50"
            >
              <Tag className="h-3.5 w-3.5 text-[#e5b454]" />
              {isCeb ? 'Tag' : 'Tag'}
              {taggedIds.length > 0 ? ` (${taggedIds.length})` : ''}
            </button>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#e5b454] px-5 py-2 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
          >
            <Send className="h-3.5 w-3.5" />
            {isCeb ? 'I-post' : 'Post'}
          </button>
        </div>
      </form>

      {/* Posts list */}
      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2a3347] bg-[#11151f]/60 p-12 text-center space-y-2">
          <Camera className="mx-auto h-8 w-8 text-[#e5b454]/70" />
          <p className="text-sm font-bold text-white">
            {isCeb ? 'Wala pay family post' : 'No family posts yet'}
          </p>
          <p className="text-xs text-slate-400">
            {isCeb
              ? 'Sugdi ang pag-post sa mga family pictures ug balita para sa tibuok clan!'
              : 'Be the first to share a photo or family update!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="overflow-hidden rounded-2xl border border-[#232a3b] bg-[#11151f]"
            >
              <div className="flex items-start justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-bold text-white">{post.authorName}</p>
                  <p className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span>{new Date(post.createdAt).toLocaleString()}</span>
                    {post.location && (
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin className="h-3 w-3 text-[#e5b454]" />
                        {post.location}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm(isCeb ? 'Tangtangon ni nga post?' : 'Delete this post?')) {
                      onDeletePost(post.id);
                    }
                  }}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {post.caption && (
                <p className="px-4 pb-3 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {post.caption}
                </p>
              )}

              {post.photoDataUrl && (
                <button
                  type="button"
                  onClick={() => setLightboxUrl(post.photoDataUrl!)}
                  className="block w-full bg-black"
                >
                  <img
                    src={post.photoDataUrl}
                    alt="Family moment"
                    className="max-h-[520px] w-full object-cover transition hover:opacity-95"
                  />
                </button>
              )}

              {post.taggedMemberIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5 px-4 pt-3">
                  {post.taggedMemberIds.map((id) => {
                    const m = byId.get(id);
                    if (!m) return null;
                    return (
                      <button
                        key={id}
                        onClick={() => onSelectMember(m)}
                        className="rounded-full border border-[#2a3347] bg-[#0b0e15] px-2.5 py-0.5 text-[10px] font-medium text-[#f3d285] hover:border-[#e5b454]"
                      >
                        @{getDisplayName(m)}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-4 border-t border-[#1f2637] mt-3 px-4 py-2.5 text-xs">
                <button
                  onClick={() => onToggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 font-semibold transition ${
                    post.likedByMe ? 'text-rose-400' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-rose-400' : ''}`} />
                  {post.likes} {isCeb ? 'Ganahan' : 'Likes'}
                </button>
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <MessageCircle className="h-4 w-4" />
                  {post.comments.length} {isCeb ? 'Komento' : 'Comments'}
                </span>
              </div>

              {/* Comments */}
              <div className="border-t border-[#1f2637] bg-[#0d1018] p-3.5 space-y-2.5">
                {post.comments.map((c) => (
                  <div key={c.id} className="rounded-xl bg-[#141926] px-3 py-2 text-xs">
                    <span className="font-bold text-[#f3d285]">{c.authorName}: </span>
                    <span className="text-slate-200">{c.text}</span>
                  </div>
                ))}

                <div className="flex gap-2">
                  <input
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder={isCeb ? 'Ngalan' : 'Name'}
                    className="w-24 rounded-lg border border-[#2a3347] bg-[#11151f] px-2.5 py-1.5 text-xs text-white focus:border-[#e5b454] focus:outline-none"
                  />
                  <input
                    value={commentDrafts[post.id] || ''}
                    onChange={(e) =>
                      setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCommentSubmit(post.id);
                      }
                    }}
                    placeholder={isCeb ? 'Sulat og komento...' : 'Write a comment...'}
                    className="flex-1 rounded-lg border border-[#2a3347] bg-[#11151f] px-3 py-1.5 text-xs text-white focus:border-[#e5b454] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleCommentSubmit(post.id)}
                    className="rounded-lg bg-[#e5b454]/20 px-3 py-1.5 text-xs font-bold text-[#f3d285] hover:bg-[#e5b454]/30"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full-Screen Photo Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-black/70 p-2 text-white hover:bg-black"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full size family photo"
            className="max-h-[88vh] max-w-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
