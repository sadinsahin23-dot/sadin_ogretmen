import React, { useState } from 'react';
import { FileText, ImagePlus, Link2, Upload, X } from 'lucide-react';
import { ArchiveCategory, ArchiveFolderLink, ArchiveImageItem } from '../types';
import { extractUrlsFromText, isValidHttpUrl, normalizeUrl } from '../utils/url';

interface AddArchiveModalProps {
  onClose: () => void;
  onAddImage: (item: Omit<ArchiveImageItem, 'id' | 'createdAt'>) => void;
  onAddFolderLinks: (folders: Omit<ArchiveFolderLink, 'id' | 'addedAt'>[]) => void;
}

const CATEGORIES: Exclude<ArchiveCategory, 'Tümü'>[] = [
  'Fen Bilimleri',
  'Matematik',
  'Tarih & Sosyal',
  'Yapay Zeka',
  'Diğer',
];

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Dosya okunamadı.'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.readAsDataURL(file);
  });
}

export function AddArchiveModal({
  onClose,
  onAddImage,
  onAddFolderLinks,
}: AddArchiveModalProps) {
  const [mode, setMode] = useState<'single' | 'batch'>('single');

  // Single image fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<ArchiveCategory, 'Tümü'>>('Yapay Zeka');
  const [gradeLevel, setGradeLevel] = useState('Genel');
  const [imageUrl, setImageUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [promptNote, setPromptNote] = useState('');
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [singleError, setSingleError] = useState('');

  // Batch / file import fields
  const [rawLinksText, setRawLinksText] = useState('');
  const [importTarget, setImportTarget] = useState<'folders' | 'images'>('folders');
  const [batchCategory, setBatchCategory] = useState<Exclude<ArchiveCategory, 'Tümü'>>('Yapay Zeka');
  const [batchError, setBatchError] = useState('');

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingFile(true);
    setSingleError('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setImageUrl(dataUrl);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, ''));
      }
    } catch {
      setSingleError('Görsel dosyası yüklenirken bir hata oluştu.');
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setSingleError('Lütfen görsel için bir başlık girin.');
      return;
    }
    const isDataUrl = imageUrl.startsWith('data:image/');
    if (!isDataUrl && !isValidHttpUrl(imageUrl)) {
      setSingleError('Lütfen geçerli bir görsel bağlantısı yapıştırın veya cihazınızdan görsel seçin.');
      return;
    }
    if (sourceUrl.trim() && !isValidHttpUrl(sourceUrl)) {
      setSingleError('Kaynak dosya bağlantısı geçerli bir web adresi olmalıdır.');
      return;
    }

    onAddImage({
      title: title.trim(),
      category,
      gradeLevel: gradeLevel.trim() || 'Genel',
      imageUrl: isDataUrl ? imageUrl : normalizeUrl(imageUrl),
      sourceUrl: sourceUrl.trim() ? normalizeUrl(sourceUrl) : undefined,
      promptNote: promptNote.trim(),
    });
    onClose();
  };

  const handleLinksFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBatchError('');
    try {
      const text = await file.text();
      if (!text.trim()) {
        setBatchError('Seçilen dosya boş görünüyor. Bağlantıları aşağıdaki kutuya doğrudan yapıştırabilirsiniz.');
        return;
      }
      setRawLinksText((prev) => (prev ? `${prev}\n${text}` : text));
    } catch {
      setBatchError('Dosya metni okunamadı.');
    }
  };

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const urls = extractUrlsFromText(rawLinksText);
    if (urls.length === 0) {
      setBatchError('Metin içinde geçerli bir http/https bağlantısı bulunamadı.');
      return;
    }

    if (importTarget === 'folders') {
      const folders = urls.map((url, idx) => {
        let hostname = 'Arşiv Bağlantısı';
        try {
          hostname = new URL(url).hostname.replace(/^www\./, '');
        } catch {
          // ignore
        }
        return {
          title: `${hostname} · Bağlantı ${idx + 1}`,
          url,
          description: 'Toplu içe aktarılan arşiv dosyası',
        };
      });
      onAddFolderLinks(folders);
    } else {
      urls.forEach((url, idx) => {
        onAddImage({
          title: `Arşiv Görseli ${idx + 1}`,
          category: batchCategory,
          gradeLevel: 'Genel',
          imageUrl: url,
          sourceUrl: url,
          promptNote: 'Bağlantı listesinden içe aktarıldı.',
        });
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-archive-modal-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="add-archive-modal-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            Arşive İçerik Ekle
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented Mode Tabs */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
          <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => setMode('single')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === 'single'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Tek Görsel Ekle</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('batch')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === 'batch'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Dosya veya Bağlantı İçe Aktar</span>
            </button>
          </div>
        </div>

        {mode === 'single' ? (
          <form onSubmit={handleSingleSubmit} className="max-h-[75vh] overflow-y-auto p-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Görsel Başlığı
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn. Fotosentez Süreci Şeması"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Ders / Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Exclude<ArchiveCategory, 'Tümü'>)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Sınıf Düzeyi
                </label>
                <input
                  type="text"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  placeholder="Örn. 6. Sınıf"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700">
                    Görsel Linki veya Dosya Yükleme
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{isProcessingFile ? 'Hazırlanıyor...' : 'Bilgisayardan Seç'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={imageUrl.startsWith('data:image/') ? '[Yerel görsel dosyası yüklendi]' : imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  readOnly={imageUrl.startsWith('data:image/')}
                  placeholder="https://... (veya sağ üstten görsel dosyası yükleyin)"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                />
                {imageUrl.startsWith('data:image/') && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="mt-1 text-xs text-slate-500 underline hover:text-slate-800"
                  >
                    Yüklenen dosyayı temizle ve URL gir
                  </button>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  İlgili Dosya / Drive Bağlantısı (İsteğe bağlı)
                </label>
                <input
                  type="text"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Açıklama veya Yapay Zeka İstemi (Prompt) Notu
                </label>
                <textarea
                  rows={3}
                  value={promptNote}
                  onChange={(e) => setPromptNote(e.target.value)}
                  placeholder="Görselin hangi derste kullanılacağını veya üretim istemini not edin..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {singleError && (
              <p className="text-xs font-medium text-red-600">{singleError}</p>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={isProcessingFile}
                className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
              >
                Arşive Kaydet
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleBatchSubmit} className="max-h-[75vh] overflow-y-auto p-6 space-y-4">
            <p className="text-xs leading-relaxed text-slate-600">
              İçinde linklerin yer aldığı bir metin, yer imi (.html), .txt veya .csv dosyası yükleyin ya da bağlantıları doğrudan aşağıya yapıştırın. Tüm bağlantılar otomatik olarak ayrıştırılır.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <Link2 className="h-4 w-4 text-slate-400" />
                <span>Bağlantılar nereye eklensin?</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setImportTarget('folders')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    importTarget === 'folders'
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Arşiv Dosya Linkleri
                </button>
                <button
                  type="button"
                  onClick={() => setImportTarget('images')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    importTarget === 'images'
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Görsel Galerisi
                </button>
              </div>
            </div>

            {importTarget === 'images' && (
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Eklenecek Görseller İçin Varsayılan Kategori
                </label>
                <select
                  value={batchCategory}
                  onChange={(e) => setBatchCategory(e.target.value as Exclude<ArchiveCategory, 'Tümü'>)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-700">
                  Bağlantı Listesi veya Dosya İçeriği
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Dosya Seç (.txt, .html, .csv)</span>
                  <input
                    type="file"
                    accept=".txt,.html,.htm,.csv,.json,.md"
                    onChange={handleLinksFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              <textarea
                rows={6}
                value={rawLinksText}
                onChange={(e) => {
                  setRawLinksText(e.target.value);
                  if (batchError) setBatchError('');
                }}
                placeholder="https://drive.google.com/drive/folders/...\nhttps://..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>

            {batchError && (
              <p className="text-xs font-medium text-red-600">{batchError}</p>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Bağlantıları Aktar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
