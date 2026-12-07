import {
  ExternalLink,
  FolderOpen,
  Images,
  LayoutDashboard,
  Link2,
  Users,
  X,
} from 'lucide-react';
import { WorkspaceSection } from '../types';
import { isValidHttpUrl, normalizeUrl } from '../utils/url';

interface SidebarProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  primaryTrackingUrl: string;
  primaryTrackingTitle: string;
  archiveFolderUrl: string;
  archiveCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  primaryTrackingUrl,
  primaryTrackingTitle,
  archiveFolderUrl,
  archiveCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const hasValidTrackingLink = isValidHttpUrl(primaryTrackingUrl);
  const hasValidArchiveLink = isValidHttpUrl(archiveFolderUrl);

  const navItems: {
    id: WorkspaceSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
    { id: 'student-tracking', label: 'Öğrenci Takibi', icon: Users },
    {
      id: 'image-archive',
      label: 'Görsel Arşivi',
      icon: Images,
      count: archiveCount,
    },
  ];

  const handleNavClick = (section: WorkspaceSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Öğretmen Masası
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Menüyü kapat"
            className="lg:hidden rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Left-panel primary Student Tracking action button */}
        <div className="border-b border-slate-200 p-4">
          <p className="mb-2 text-xs font-medium text-slate-500">
            Hızlı Öğrenci Takibi
          </p>
          {hasValidTrackingLink ? (
            <a
              href={normalizeUrl(primaryTrackingUrl)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleNavClick('student-tracking')}
              className="flex w-full items-center justify-between gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap"
              title={primaryTrackingTitle || 'Öğrenci takip bağlantısını aç'}
            >
              <span className="truncate">Öğrenciyi Takip Et</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => handleNavClick('student-tracking')}
              className="flex w-full items-center justify-between gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <span className="truncate">Öğrenciyi Takip Et</span>
              <Link2 className="h-4 w-4 shrink-0" />
            </button>
          )}
          <p className="mt-2 truncate text-xs text-slate-500">
            {hasValidTrackingLink
              ? primaryTrackingTitle || primaryTrackingUrl
              : 'Henüz takip bağlantısı eklenmedi'}
          </p>
        </div>

        {/* Main Workspace Navigation */}
        <nav aria-label="Çalışma Alanı Menüsü" className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Archive Folder Quick Link */}
      <div className="border-t border-slate-200 p-4">
        <p className="mb-2 text-xs font-medium text-slate-500">
          Görsel Arşiv Dosyası
        </p>
        {hasValidArchiveLink ? (
          <a
            href={normalizeUrl(archiveFolderUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap"
          >
            <span className="flex items-center gap-2 min-w-0">
              <FolderOpen className="h-4 w-4 shrink-0 text-blue-700" />
              <span className="truncate">Arşiv Linkini Aç</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => handleNavClick('image-archive')}
            className="flex w-full items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900 whitespace-nowrap"
          >
            <span className="flex items-center gap-2 min-w-0">
              <FolderOpen className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">Arşiv Linki Tanımla</span>
            </span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-slate-200 bg-white">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
