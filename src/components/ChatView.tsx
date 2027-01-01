import React, { useEffect, useRef, useState } from 'react';
import { Send, Camera, Lock, Trash2, X, MessageCircle } from 'lucide-react';
import { ChatMessage, Language } from '../types/family';
import { compressImageFile } from '../lib/image';

interface ChatViewProps {
  lang: Language;
  clanName: string;
  messages: ChatMessage[];
  onSendMessage: (msg: Omit<ChatMessage, 'id' | 'createdAt'>) => void;
  onDeleteMessage: (id: string) => void;
}

export function ChatView({
  lang,
  clanName,
  messages,
  onSendMessage,
  onDeleteMessage,
}: ChatViewProps) {
  const isCeb = lang === 'ceb';
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [senderName, setSenderName] = useState(
    () => localStorage.getItem('familyone-chat-name') || ''
  );
  const [text, setText] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, 840, 0.76);
      setPhotoDataUrl(compressed);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText && !photoDataUrl) return;
    const cleanName = senderName.trim() || (isCeb ? 'Miyembro' : 'Member');
    localStorage.setItem('familyone-chat-name', cleanName);

    onSendMessage({
      senderName: cleanName,
      text: cleanText,
      photoDataUrl: photoDataUrl || undefined,
    });
    setText('');
    setPhotoDataUrl('');
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-12rem)] min-h-[460px] max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#232a3b] bg-[#11151f] shadow-xl">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-[#232a3b] bg-[#0d1018] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#e5b454] to-[#b58124] text-[#090b10]">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              {clanName} — {isCeb ? 'Family Chatbox' : 'Family Chatbox'}
            </h2>
            <p className="flex items-center gap-1 text-[11px] text-emerald-300">
              <Lock className="h-3 w-3" />
              {isCeb ? 'Private nga grupo sa pamilya' : 'Private clan group chat'}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] text-slate-400">
          {messages.length} msgs
        </span>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0a0d14]">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-slate-500 space-y-2">
            <MessageCircle className="h-10 w-10 text-[#e5b454]/40" />
            <p className="text-sm font-semibold text-slate-300">
              {isCeb ? 'Walay pay mensahe sa chatbox' : 'No messages yet'}
            </p>
            <p className="max-w-xs text-xs">
              {isCeb
                ? 'Pag-kumusta sa mga paryente maskin layo ang lugar! Pwede pod mag-send og pictures.'
                : 'Say hello to relatives everywhere — you can send photos too!'}
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine =
              senderName.trim() &&
              msg.senderName.trim().toLowerCase() === senderName.trim().toLowerCase();
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <div className="mb-1 flex items-center gap-2 px-1 text-[10px] text-slate-400">
                  <span className="font-semibold text-[#f3d285]">{msg.senderName}</span>
                  <span>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div
                  className={`group relative max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow ${
                    isMine
                      ? 'rounded-br-sm bg-[#e5b454] text-[#090b10]'
                      : 'rounded-bl-sm border border-[#232a3b] bg-[#161c29] text-slate-100'
                  }`}
                >
                  {msg.photoDataUrl && (
                    <img
                      src={msg.photoDataUrl}
                      alt="Chat attachment"
                      className="mb-2 max-h-60 rounded-xl object-cover"
                    />
                  )}
                  {msg.text && (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  )}
                  <button
                    onClick={() => onDeleteMessage(msg.id)}
                    className={`absolute -top-2 ${
                      isMine ? '-left-7' : '-right-7'
                    } hidden rounded-full bg-black/70 p-1 text-slate-300 hover:text-rose-300 group-hover:block`}
                    title={isCeb ? 'Tangtanga' : 'Delete'}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Photo preview strip */}
      {photoDataUrl && (
        <div className="flex items-center gap-3 border-t border-[#232a3b] bg-[#0d1018] px-4 py-2">
          <img
            src={photoDataUrl}
            alt="Preview"
            className="h-14 w-14 rounded-lg object-cover border border-[#e5b454]/40"
          />
          <span className="flex-1 text-xs text-slate-300">
            {isCeb ? 'Andam i-send ang picture' : 'Photo ready to send'}
          </span>
          <button
            type="button"
            onClick={() => setPhotoDataUrl('')}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-[#232a3b] bg-[#0d1018] p-3 space-y-2"
      >
        <input
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          placeholder={isCeb ? 'Imong pangalan (e.g. Mark)' : 'Your name'}
          className="w-full rounded-lg border border-[#232a3b] bg-[#11151f] px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
        />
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
            className="shrink-0 rounded-xl border border-[#2a3347] bg-[#11151f] p-2.5 text-[#e5b454] hover:border-[#e5b454]/60"
            title={isCeb ? 'Send Picture' : 'Send Photo'}
          >
            <Camera className="h-4 w-4" />
          </button>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              isCeb ? 'Sulat og mensahe sa pamilya...' : 'Write a message to the family...'
            }
            className="flex-1 rounded-xl border border-[#2a3347] bg-[#11151f] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-[#e5b454] p-2.5 text-[#090b10] transition hover:bg-[#f3d285]"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
