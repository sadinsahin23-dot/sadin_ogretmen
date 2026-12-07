import { ArrowRight, ExternalLink, FolderOpen, Images, Link2, Users } from 'lucide-react';
import { ArchiveImageItem, WorkspaceSection } from '../types';
import { formatTurkishDate, isValidHttpUrl, normalizeUrl } from '../utils/url';

interface OverviewViewProps {
  primaryTrackingUrl: string;
  primaryTrackingTitle: string;
  secondaryLinksCount: number;
  archiveFolderUrl: string;
  archiveFolderTitle: string;
  images: ArchiveImageItem[];
  onNavigate: (section: WorkspaceSection) => void;
  onSelectImage: (image: ArchiveImageItem) => void;
}

export function OverviewView({
  primaryTrackingUrl,
  primaryTrackingTitle,
  secondaryLinksCount,
  archiveFolderUrl,
  archiveFolderTitle,
  images,
  onNavigate,
  onSelectImage,
}: OverviewViewProps) {
  const hasTrackingLink = isValidHttpUrl(primaryTrackingUrl);
  const hasArchiveLink = isValidHttpUrl(archiveFolderUrl);
  const recentImages = images.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Page Intro */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
            Öğretmen Çalışma Alanı
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Öğrenci takip bağlantılarınıza tek tıkla ulaşın ve oluşturduğunuz ders görsellerini düzenli bir arşivde saklayın.
          </p>
        </div>
      </div>

      {/* Unified Summary Strip */}
      <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Ana Takip Bağlantısı</p>
          <p className="mt-2 font-display text-lg font-semibold text-slate-900">
            {hasTrackingLink ? 'Aktif ve Hazır' : 'Bağlantı Bekleniyor'}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            {secondaryLinksCount} ek sınıf listesi
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Görsel Arşivi Dosya Linki</p>
          <p className="mt-2 font-display text-lg font-semibold text-slate-900">
            {hasArchiveLink ? 'Bağlı' : 'Henüz Eklenmedi'}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500">
            {hasArchiveLink ? archiveFolderTitle || archiveFolderUrl : 'Klasör veya dosya linki eklenebilir'}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Kayıtlı Ders Görseli</p>
          <p className="mt-2 font-display text-lg font-semibold tabular-nums text-slate-900">
            {images.length} Görsel
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Konu ve sınıf düzeyine göre filtrelenebilir
          </p>
        </div>
      </div>

      {/* Two Primary Action Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
        {/* Student Tracking Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Öğrenci Takibi
              </h2>
              <Users className="h-5 w-5 text-slate-400 shrink-0" />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Sol paneldeki <span className="font-medium text-slate-900">Öğrenciyi Takip Et</span> butonu bu bağlantıyı açar. İstediğiniz zaman farklı bir çizelge veya takip sayfası bağlantısıyla güncelleyebilirsiniz.
            </p>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-500">Kayıtlı Bağlantı</p>
              <p className="mt-1 truncate font-mono text-xs text-slate-700">
                {hasTrackingLink ? normalizeUrl(primaryTrackingUrl) : 'Henüz bir bağlantı tanımlanmadı'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {hasTrackingLink && (
              <a
                href={normalizeUrl(primaryTrackingUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                <span>Bağlantıyı Aç</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigate('student-tracking')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                hasTrackingLink
                  ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  : 'bg-blue-700 text-white hover:bg-blue-800'
              }`}
            >
              <Link2 className="h-4 w-4" />
              <span>{hasTrackingLink ? 'Bağlantıyı Yönet' : 'Takip Linki Ekle'}</span>
            </button>
          </div>
        </section>

        {/* Image Archive Link Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Görsel Arşivi ve Dosya Linki
              </h2>
              <FolderOpen className="h-5 w-5 text-slate-400 shrink-0" />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Sürekli oluşturduğunuz görselleri sakladığınız klasör veya dosya linkini buraya bağlayın; ayrıca görselleri doğrudan arşive ekleyip derslere göre düzenleyin.
            </p>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-500">Ana Arşiv Dosya Bağlantısı</p>
              <p className="mt-1 truncate font-mono text-xs text-slate-700">
                {hasArchiveLink ? normalizeUrl(archiveFolderUrl) : 'Dosya veya klasör bağlantısı henüz eklenmedi'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {hasArchiveLink && (
              <a
                href={normalizeUrl(archiveFolderUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <span>Dosya Linkini Aç</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigate('image-archive')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <Images className="h-4 w-4" />
              <span>Arşive Git</span>
            </button>
          </div>
        </section>
      </div>

      {/* Recent Visuals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Son Arşivlenen Görseller
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('image-archive')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
          >
            <span>Tüm Arşivi Gör</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {recentImages.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectImage(item)}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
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
                    <span className="tabular-nums">{formatTurkishDate(item.createdAt)}</span>
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
