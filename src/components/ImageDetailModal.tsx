import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  ImageOff,
  Trash2,
  X,
} from 'lucide-react';
import { ArchiveImageItem } from '../types';
import { formatTurkishDate } from '../utils/url';

interface ImageDetailModalProps {
  image: ArchiveImageItem;
  onClose: () => void;
  onUpdateNote: (id: string, promptNote: string) => void;
  onDelete: (id: string) => void;
}

export function ImageDetailModal({
  image,
  onClose,
  onUpdateNote,
  onDelete,
}: ImageDetailModalProps) {
  const [imgError, setImgError] = useState(false);
  const [note, setNote] = useState(image.promptNote);
  const [noteSaved, setNoteSaved] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleCopyUrl = async () => {
    const target = image.sourceUrl || image.imageUrl;
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveNote = () => {
    onUpdateNote(image.id, note.trim());
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-detail-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl lg:flex-row">
        {/* Image Stage */}
        <div className="flex flex-1 items-center justify-center bg-slate-950 p-4 min-h-[260px]">
          {imgError ? (
            <div className="flex flex-col items-center justify-center text-center text-slate-400 p-8">
              <ImageOff className="h-10 w-10 mb-3 text-slate-500" />
              <p className="text-sm font-medium text-slate-300">{image.title}</p>
              <p className="mt-1 text-xs text-slate-500">
                Görsel önizlemesi yüklenemedi. Kaynak bağlantısından açabilirsiniz.
              </p>
            </div>
          ) : (
            <img
              src={image.imageUrl}
              alt={image.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="max-h-[70vh] w-auto max-w-full rounded object-contain"
            />
          )}
        </div>

        {/* Details Panel */}
        <div className="flex w-full flex-col justify-between border-t border-slate-200 bg-white p-6 lg:w-[360px] lg:border-l lg:border-t-0 overflow-y-auto">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="image-detail-title"
                  className="font-display text-lg font-semibold text-slate-900"
                >
                  {image.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  <span>{image.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{image.gradeLevel}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{formatTurkishDate(image.createdAt)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label
                htmlFor="detail-note"
                className="block text-xs font-medium text-slate-700"
              >
                Ders / İsteme (Prompt) Notu
              </label>
              <textarea
                id="detail-note"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Bu görselle ilgili ders notunuz..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-emerald-700">
                  {noteSaved ? 'Not kaydedildi' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Notu Güncelle
                </button>
              </div>
            </div>

            {image.sourceUrl && (
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-500">Kaynak Dosya Linki</p>
                <p className="mt-1 truncate font-mono text-xs text-slate-700">
                  {image.sourceUrl}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2 border-t border-slate-200 pt-4">
            <div className="flex flex-wrap gap-2">
              {!image.imageUrl.startsWith('data:') && (
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Linki Kopyala</span>
                    </>
                  )}
                </button>
              )}

              <a
                href={image.imageUrl}
                download={`${image.title.toLowerCase().replace(/\s+/g, '_')}.jpg`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>İndir</span>
              </a>
            </div>

            {image.sourceUrl && (
              <a
                href={image.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <span>Kaynak Linki Aç</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Arşivden Kaldır</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  İptal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(image.id);
                    onClose();
                  }}
                  className="flex-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                >
                  Evet, Sil
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
