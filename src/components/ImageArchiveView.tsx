import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FolderOpen,
  ImageOff,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ArchiveCategory, ArchiveFolderLink, ArchiveImageItem } from '../types';
import { formatTurkishDate, isValidHttpUrl, normalizeUrl } from '../utils/url';
import { AddArchiveModal } from './AddArchiveModal';

interface ImageArchiveViewProps {
  archiveFolderUrl: string;
  archiveFolderTitle: string;
  onSaveArchiveFolder: (url: string, title: string) => void;
  extraFolders: ArchiveFolderLink[];
  onAddExtraFolders: (folders: Omit<ArchiveFolderLink, 'id' | 'addedAt'>[]) => void;
  onDeleteExtraFolder: (id: string) => void;
  images: ArchiveImageItem[];
  onAddImage: (item: Omit<ArchiveImageItem, 'id' | 'createdAt'>) => void;
  onSelectImage: (image: ArchiveImageItem) => void;
}

const CATEGORIES: ArchiveCategory[] = [
  'Tümü',
  'Fen Bilimleri',
  'Matematik',
  'Tarih & Sosyal',
  'Yapay Zeka',
  'Diğer',
];

function ArchiveCardImage({ src, alt }: { src: string; alt: string }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-4 text-center text-slate-500">
        <ImageOff className="mb-2 h-6 w-6 text-slate-400" />
        <span className="text-xs font-medium line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
    />
  );
}

export function ImageArchiveView({
  archiveFolderUrl,
  archiveFolderTitle,
  onSaveArchiveFolder,
  extraFolders,
  onAddExtraFolders,
  onDeleteExtraFolder,
  images,
  onAddImage,
  onSelectImage,
}: ImageArchiveViewProps) {
  const [folderUrlInput, setFolderUrlInput] = useState(archiveFolderUrl);
  const [folderTitleInput, setFolderTitleInput] = useState(archiveFolderTitle);
  const [folderError, setFolderError] = useState('');
  const [folderSaved, setFolderSaved] = useState(false);
  const [copiedFolder, setCopiedFolder] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<ArchiveCategory>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    setFolderUrlInput(archiveFolderUrl);
    setFolderTitleInput(archiveFolderTitle);
  }, [archiveFolderUrl, archiveFolderTitle]);

  const hasValidFolder = isValidHttpUrl(archiveFolderUrl);
  const normalizedFolderUrl = hasValidFolder ? normalizeUrl(archiveFolderUrl) : '';

  const handleFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = folderUrlInput.trim();
    if (!trimmed) {
      onSaveArchiveFolder('', folderTitleInput.trim());
      setFolderError('');
      setFolderSaved(true);
      setTimeout(() => setFolderSaved(false), 2500);
      return;
    }

    if (!isValidHttpUrl(trimmed)) {
      setFolderError('Lütfen geçerli bir dosya veya klasör bağlantısı girin (https://...).');
      return;
    }

    const normalized = normalizeUrl(trimmed);
    onSaveArchiveFolder(
      normalized,
      folderTitleInput.trim() || 'Ana Görsel Arşivi Dosyası'
    );
    setFolderUrlInput(normalized);
    setFolderError('');
    setFolderSaved(true);
    setTimeout(() => setFolderSaved(false), 2500);
  };

  const handleCopyFolder = async () => {
    if (!normalizedFolderUrl) return;
    try {
      await navigator.clipboard.writeText(normalizedFolderUrl);
      setCopiedFolder(true);
      setTimeout(() => setCopiedFolder(false), 2000);
    } catch {
      // ignore
    }
  };

  const filteredImages = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return images.filter((item) => {
      const matchesCat =
        selectedCategory === 'Tümü' || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.promptNote.toLowerCase().includes(query) ||
        item.gradeLevel.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [images, selectedCategory, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Görsel Arşivi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Sürekli oluşturduğunuz ders görsellerini tuttuğunuz dosya linkini bağlayın ve görsellerinizi düzenli bir katalogda saklayın.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Görsel veya Link Ekle</span>
        </button>
      </div>

      {/* Master Archive File / Folder Link Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <FolderOpen className="mt-0.5 h-5 w-5 text-blue-700 shrink-0" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Ana Arşiv Dosya / Klasör Bağlantısı
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Oluşturduğunuz tüm görselleri tuttuğunuz Drive, OneDrive, Notion veya web dosyası linkini buraya kaydedin.
              </p>
            </div>
          </div>

          {hasValidFolder && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyFolder}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                {copiedFolder ? (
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
                href={normalizedFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <span>Arşiv Dosyasını Aç</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>

        <form onSubmit={handleFolderSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-4">
              <label
                htmlFor="archive-folder-title"
                className="block text-xs font-medium text-slate-700"
              >
                Arşiv Adı
              </label>
              <input
                id="archive-folder-title"
                type="text"
                value={folderTitleInput}
                onChange={(e) => setFolderTitleInput(e.target.value)}
                placeholder="Örn. Yapay Zeka Paylaşımlarım"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-8">
              <label
                htmlFor="archive-folder-url"
                className="block text-xs font-medium text-slate-700"
              >
                Arşiv Dosya Linki (URL)
              </label>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                <input
                  id="archive-folder-url"
                  type="text"
                  value={folderUrlInput}
                  onChange={(e) => {
                    setFolderUrlInput(e.target.value);
                    if (folderError) setFolderError('');
                  }}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  Linki Kaydet
                </button>
              </div>
            </div>
          </div>

          {folderError && (
            <p className="text-xs font-medium text-red-600">{folderError}</p>
          )}
          {folderSaved && (
            <p className="text-xs font-medium text-emerald-700">
              Arşiv dosya bağlantısı kaydedildi. Sol menü altından da tek tıkla açabilirsiniz.
            </p>
          )}
        </form>

        {/* Secondary / Imported Archive Folder Links */}
        {extraFolders.length > 0 && (
          <div className="mt-5 border-t border-slate-200 pt-4">
            <p className="mb-3 text-xs font-medium text-slate-500">
              Kayıtlı Ek Arşiv Dosyaları ({extraFolders.length})
            </p>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {extraFolders.map((folder) => (
                <div
                  key={folder.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900 truncate">
                      {folder.title}
                    </p>
                    <p className="truncate font-mono text-xs text-slate-500">
                      {folder.url}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={folder.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <span>Aç</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onDeleteExtraFolder(folder.id)}
                      aria-label={`${folder.title} bağlantısını sil`}
                      className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
          role="tablist"
          aria-label="Ders kategorileri"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Görsel veya not ara..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Izgara görünümü"
              className={`rounded-md p-1.5 ${
                viewMode === 'grid'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Liste görünümü"
              className={`rounded-md p-1.5 ${
                viewMode === 'list'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Gallery Content */}
      {filteredImages.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            Eşleşen görsel bulunamadı
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Arama terimini temizleyin veya arşive yeni bir görsel ekleyin.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Tümü');
              setSearchQuery('');
            }}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredImages.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectImage(item)}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <ArchiveCardImage src={item.imageUrl} alt={item.title} />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900 line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    <span>{item.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.gradeLevel}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">
                      {formatTurkishDate(item.createdAt)}
                    </span>
                  </p>
                  {item.promptNote && (
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {item.promptNote}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="px-6 py-3">Görsel</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Sınıf</th>
                  <th className="px-4 py-3">Not</th>
                  <th className="px-4 py-3">Tarih</th>
                  <th className="px-6 py-3 text-right">Detay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredImages.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 overflow-hidden rounded border border-slate-200 bg-slate-100 shrink-0">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <span className="font-medium text-slate-900">
                          {item.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {item.category}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {item.gradeLevel}
                    </td>
                    <td className="px-4 py-3 text-slate-500 max-w-xs truncate">
                      {item.promptNote || '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                      {formatTurkishDate(item.createdAt)}
                    </td>
                    <td className="px-6 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectImage(item)}
                        className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        İncele
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <AddArchiveModal
          onClose={() => setShowAddModal(false)}
          onAddImage={onAddImage}
          onAddFolderLinks={onAddExtraFolders}
        />
      )}
    </div>
  );
}
