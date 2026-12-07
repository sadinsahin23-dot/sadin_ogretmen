import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Plus,
  Trash2,
} from 'lucide-react';
import { TrackingLink } from '../types';
import { formatTurkishDate, isValidHttpUrl, normalizeUrl } from '../utils/url';

interface StudentTrackingViewProps {
  primaryUrl: string;
  primaryTitle: string;
  onSavePrimaryLink: (url: string, title: string) => void;
  secondaryLinks: TrackingLink[];
  onAddSecondaryLink: (link: Omit<TrackingLink, 'id' | 'updatedAt'>) => void;
  onDeleteSecondaryLink: (id: string) => void;
}

export function StudentTrackingView({
  primaryUrl,
  primaryTitle,
  onSavePrimaryLink,
  secondaryLinks,
  onAddSecondaryLink,
  onDeleteSecondaryLink,
}: StudentTrackingViewProps) {
  const [urlInput, setUrlInput] = useState(primaryUrl);
  const [titleInput, setTitleInput] = useState(primaryTitle);
  const [urlError, setUrlError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Secondary class link form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newClass, setNewClass] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newNote, setNewNote] = useState('');
  const [secondaryError, setSecondaryError] = useState('');

  useEffect(() => {
    setUrlInput(primaryUrl);
    setTitleInput(primaryTitle);
  }, [primaryUrl, primaryTitle]);

  const hasValidPrimary = isValidHttpUrl(primaryUrl);
  const normalizedPrimary = hasValidPrimary ? normalizeUrl(primaryUrl) : '';

  const handlePrimarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      onSavePrimaryLink('', titleInput.trim());
      setUrlError('');
      setShowPreview(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
      return;
    }

    if (!isValidHttpUrl(trimmed)) {
      setUrlError('Lütfen geçerli bir web adresi girin (ör. https://docs.google.com/...).');
      return;
    }

    const normalized = normalizeUrl(trimmed);
    onSavePrimaryLink(normalized, titleInput.trim() || 'Öğrenci Takip Sayfası');
    setUrlInput(normalized);
    setUrlError('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleCopyPrimary = async () => {
    if (!normalizedPrimary) return;
    try {
      await navigator.clipboard.writeText(normalizedPrimary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access denied fallback ignored silently
    }
  };

  const handleSecondarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setSecondaryError('Bağlantı adı gereklidir.');
      return;
    }
    if (!isValidHttpUrl(newUrl)) {
      setSecondaryError('Geçerli bir bağlantı adresi girin.');
      return;
    }
    onAddSecondaryLink({
      title: newTitle.trim(),
      className: newClass.trim() || 'Genel',
      url: normalizeUrl(newUrl),
      note: newNote.trim(),
    });
    setNewTitle('');
    setNewClass('');
    setNewUrl('');
    setNewNote('');
    setSecondaryError('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Öğrenci Takibi
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Sol paneldeki <span className="font-medium text-slate-900">Öğrenciyi Takip Et</span> butonuna tıklandığında açılacak ana takip bağlantısını burada tanımlayın.
        </p>
      </div>

      {/* Primary Tracking Link Panel */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Ana Öğrenci Takip Bağlantısı
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Eklediğiniz bağlantı tarayıcınızda kaydedilir ve sol menüdeki butona doğrudan bağlanır.
            </p>
          </div>

          {hasValidPrimary && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowPreview((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {showPreview ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Önizlemeyi Gizle</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Sayfa İçinde Önizle</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyPrimary}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Kopyala</span>
                  </>
                )}
              </button>

              <a
                href={normalizedPrimary}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                <span>Yeni Sekmede Aç</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>

        {!hasValidPrimary && (
          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            Gönderilen dosya içeriği boş göründüğü için takip bağlantınızı aşağıdaki alana yapıştırıp kaydetmeniz yeterlidir. Kaydettikten sonra sol taraftaki buton doğrudan bu bağlantıyı açacaktır.
          </div>
        )}

        <form onSubmit={handlePrimarySubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-4">
              <label
                htmlFor="primary-tracking-title"
                className="block text-xs font-medium text-slate-700"
              >
                Bağlantı Başlığı
              </label>
              <input
                id="primary-tracking-title"
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Örn. 2026 Öğrenci Takip Çizelgesi"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="md:col-span-8">
              <label
                htmlFor="primary-tracking-url"
                className="block text-xs font-medium text-slate-700"
              >
                Öğrenci Takip Linki (URL)
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  id="primary-tracking-url"
                  type="text"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (urlError) setUrlError('');
                  }}
                  placeholder="https://docs.google.com/spreadsheets/..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <Link2 className="h-4 w-4" />
                  <span>Bağlantıyı Kaydet</span>
                </button>
              </div>
            </div>
          </div>

          {urlError && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {urlError}
            </p>
          )}
          {savedNotice && (
            <p className="text-xs font-medium text-emerald-700" role="status">
              Öğrenci takip bağlantısı güncellendi. Sol paneldeki buton artık bu bağlantıyı açacak.
            </p>
          )}
        </form>

        {/* Optional Embedded Preview */}
        {hasValidPrimary && showPreview && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                Bazı dış platformlar (Google E-Tablolar, Notion vb.) güvenlik nedeniyle sayfa içi önizlemeyi engelleyebilir. Görünmüyorsa yukarıdaki <span className="font-medium text-slate-800">Yeni Sekmede Aç</span> butonunu kullanın.
              </p>
              <span className="font-mono text-xs text-slate-400 truncate max-w-xs">
                {normalizedPrimary}
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <iframe
                src={normalizedPrimary}
                title={primaryTitle || 'Öğrenci Takibi Önizlemesi'}
                className="h-[540px] w-full bg-white"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        )}
      </section>

      {/* Additional Class / Group Tracking Links */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Sınıf ve Grup Takip Bağlantıları
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Farklı şube, etüt veya proje grupları için ek takip linkleri saklayın.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showAddForm ? 'Formu Kapat' : 'Ek Bağlantı Ekle'}</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleSecondarySubmit}
            className="border-b border-slate-200 bg-slate-50/70 p-6 space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Liste Adı
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Örn. Ödev Kontrol Listesi"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Sınıf / Şube
                </label>
                <input
                  type="text"
                  value={newClass}
                  onChange={(e) => setNewClass(e.target.value)}
                  placeholder="Örn. 8-A"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Bağlantı (URL)
                </label>
                <input
                  type="text"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Kısa Not
                </label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Haftalık yoklama ve puan"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
            {secondaryError && (
              <p className="text-xs font-medium text-red-600">{secondaryError}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                Listeye Ekle
              </button>
            </div>
          </form>
        )}

        {secondaryLinks.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-600">
              Henüz ek sınıf veya grup takip bağlantısı eklenmedi.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              İhtiyaç duyduğunuzda yukarıdaki butonla yeni bağlantılar ekleyebilirsiniz.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="px-6 py-3">Liste Adı</th>
                  <th className="px-4 py-3">Sınıf</th>
                  <th className="px-4 py-3">Açıklama</th>
                  <th className="px-4 py-3">Güncelleme</th>
                  <th className="px-6 py-3 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {secondaryLinks.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {item.title}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {item.className}
                    </td>
                    <td className="px-4 py-3 text-slate-500 max-w-xs truncate">
                      {item.note || item.url}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                      {formatTurkishDate(item.updatedAt)}
                    </td>
                    <td className="px-6 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <span>Aç</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteSecondaryLink(item.id)}
                          aria-label={`${item.title} bağlantısını sil`}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
