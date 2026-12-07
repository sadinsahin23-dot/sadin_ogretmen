import { useEffect, useState } from 'react';
import { ExternalLink, Menu, Plus } from 'lucide-react';
import { ImageArchiveView } from './components/ImageArchiveView';
import { ImageDetailModal } from './components/ImageDetailModal';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import { StudentTrackingView } from './components/StudentTrackingView';
import {
  INITIAL_ARCHIVE_FOLDERS,
  INITIAL_TRACKING_LINKS,
  STARTER_ARCHIVE_IMAGES,
  STORAGE_KEYS,
} from './data/initialData';
import {
  ArchiveFolderLink,
  ArchiveImageItem,
  TrackingLink,
  WorkspaceSection,
} from './types';
import { isValidHttpUrl, normalizeUrl } from './utils/url';

function readStorageString(key: string, fallback = ''): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage quota exceeded or unavailable
  }
}

function writeStorageJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

const SECTION_TITLES: Record<WorkspaceSection, string> = {
  overview: 'Genel Bakış',
  'student-tracking': 'Öğrenci Takibi',
  'image-archive': 'Görsel Arşivi',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [primaryTrackingUrl, setPrimaryTrackingUrl] = useState<string>(() =>
    readStorageString(STORAGE_KEYS.PRIMARY_TRACKING_URL, '')
  );
  const [primaryTrackingTitle, setPrimaryTrackingTitle] = useState<string>(() =>
    readStorageString(STORAGE_KEYS.PRIMARY_TRACKING_TITLE, 'Öğrenci Takip Sayfası')
  );
  const [secondaryTrackingLinks, setSecondaryTrackingLinks] = useState<TrackingLink[]>(
    () =>
      readStorageJson<TrackingLink[]>(
        STORAGE_KEYS.SECONDARY_TRACKING_LINKS,
        INITIAL_TRACKING_LINKS
      )
  );

  const [archiveFolderUrl, setArchiveFolderUrl] = useState<string>(() =>
    readStorageString(STORAGE_KEYS.ARCHIVE_FOLDER_URL, '')
  );
  const [archiveFolderTitle, setArchiveFolderTitle] = useState<string>(() =>
    readStorageString(STORAGE_KEYS.ARCHIVE_FOLDER_TITLE, 'Yapay Zeka Paylaşımlarım')
  );
  const [extraArchiveFolders, setExtraArchiveFolders] = useState<ArchiveFolderLink[]>(
    () =>
      readStorageJson<ArchiveFolderLink[]>(
        STORAGE_KEYS.EXTRA_ARCHIVE_FOLDERS,
        INITIAL_ARCHIVE_FOLDERS
      )
  );

  const [archiveImages, setArchiveImages] = useState<ArchiveImageItem[]>(() =>
    readStorageJson<ArchiveImageItem[]>(
      STORAGE_KEYS.ARCHIVE_IMAGES,
      STARTER_ARCHIVE_IMAGES
    )
  );

  const [selectedImage, setSelectedImage] = useState<ArchiveImageItem | null>(null);

  useEffect(() => {
    writeStorageString(STORAGE_KEYS.PRIMARY_TRACKING_URL, primaryTrackingUrl);
  }, [primaryTrackingUrl]);

  useEffect(() => {
    writeStorageString(STORAGE_KEYS.PRIMARY_TRACKING_TITLE, primaryTrackingTitle);
  }, [primaryTrackingTitle]);

  useEffect(() => {
    writeStorageJson(STORAGE_KEYS.SECONDARY_TRACKING_LINKS, secondaryTrackingLinks);
  }, [secondaryTrackingLinks]);

  useEffect(() => {
    writeStorageString(STORAGE_KEYS.ARCHIVE_FOLDER_URL, archiveFolderUrl);
  }, [archiveFolderUrl]);

  useEffect(() => {
    writeStorageString(STORAGE_KEYS.ARCHIVE_FOLDER_TITLE, archiveFolderTitle);
  }, [archiveFolderTitle]);

  useEffect(() => {
    writeStorageJson(STORAGE_KEYS.EXTRA_ARCHIVE_FOLDERS, extraArchiveFolders);
  }, [extraArchiveFolders]);

  useEffect(() => {
    writeStorageJson(STORAGE_KEYS.ARCHIVE_IMAGES, archiveImages);
  }, [archiveImages]);

  const handleSavePrimaryTracking = (url: string, title: string) => {
    setPrimaryTrackingUrl(url);
    setPrimaryTrackingTitle(title);
  };

  const handleAddSecondaryTracking = (
    link: Omit<TrackingLink, 'id' | 'updatedAt'>
  ) => {
    const newItem: TrackingLink = {
      ...link,
      id: `track-${Date.now()}`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setSecondaryTrackingLinks((prev) => [newItem, ...prev]);
  };

  const handleDeleteSecondaryTracking = (id: string) => {
    setSecondaryTrackingLinks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveArchiveFolder = (url: string, title: string) => {
    setArchiveFolderUrl(url);
    setArchiveFolderTitle(title);
  };

  const handleAddExtraFolders = (
    folders: Omit<ArchiveFolderLink, 'id' | 'addedAt'>[]
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const created: ArchiveFolderLink[] = folders.map((f, idx) => ({
      ...f,
      id: `folder-${Date.now()}-${idx}`,
      addedAt: today,
    }));
    setExtraArchiveFolders((prev) => [...created, ...prev]);
  };

  const handleDeleteExtraFolder = (id: string) => {
    setExtraArchiveFolders((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAddArchiveImage = (
    item: Omit<ArchiveImageItem, 'id' | 'createdAt'>
  ) => {
    const newImage: ArchiveImageItem = {
      ...item,
      id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setArchiveImages((prev) => [newImage, ...prev]);
  };

  const handleUpdateImageNote = (id: string, promptNote: string) => {
    setArchiveImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, promptNote } : img))
    );
    setSelectedImage((prev) =>
      prev && prev.id === id ? { ...prev, promptNote } : prev
    );
  };

  const handleDeleteImage = (id: string) => {
    setArchiveImages((prev) => prev.filter((img) => img.id !== id));
  };

  const hasValidTrackingLink = isValidHttpUrl(primaryTrackingUrl);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        primaryTrackingUrl={primaryTrackingUrl}
        primaryTrackingTitle={primaryTrackingTitle}
        archiveFolderUrl={archiveFolderUrl}
        archiveCount={archiveImages.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menüyü aç"
              className="lg:hidden rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0">
              <span className="hidden sm:inline whitespace-nowrap">Öğretmen Masası</span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeSection !== 'image-archive' ? (
              hasValidTrackingLink ? (
                <a
                  href={normalizeUrl(primaryTrackingUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  <span>Takip Bağlantısını Aç</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveSection('student-tracking')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Takip Linki Ekle</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('student-tracking')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <span>Öğrenci Takibi</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeSection === 'overview' && (
            <OverviewView
              primaryTrackingUrl={primaryTrackingUrl}
              primaryTrackingTitle={primaryTrackingTitle}
              secondaryLinksCount={secondaryTrackingLinks.length}
              archiveFolderUrl={archiveFolderUrl}
              archiveFolderTitle={archiveFolderTitle}
              images={archiveImages}
              onNavigate={setActiveSection}
              onSelectImage={setSelectedImage}
            />
          )}

          {activeSection === 'student-tracking' && (
            <StudentTrackingView
              primaryUrl={primaryTrackingUrl}
              primaryTitle={primaryTrackingTitle}
              onSavePrimaryLink={handleSavePrimaryTracking}
              secondaryLinks={secondaryTrackingLinks}
              onAddSecondaryLink={handleAddSecondaryTracking}
              onDeleteSecondaryLink={handleDeleteSecondaryTracking}
            />
          )}

          {activeSection === 'image-archive' && (
            <ImageArchiveView
              archiveFolderUrl={archiveFolderUrl}
              archiveFolderTitle={archiveFolderTitle}
              onSaveArchiveFolder={handleSaveArchiveFolder}
              extraFolders={extraArchiveFolders}
              onAddExtraFolders={handleAddExtraFolders}
              onDeleteExtraFolder={handleDeleteExtraFolder}
              images={archiveImages}
              onAddImage={handleAddArchiveImage}
              onSelectImage={setSelectedImage}
            />
          )}
        </main>
      </div>

      {selectedImage && (
        <ImageDetailModal
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
          onUpdateNote={handleUpdateImageNote}
          onDelete={handleDeleteImage}
        />
      )}
    </div>
  );
}
