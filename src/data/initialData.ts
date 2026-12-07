import { ArchiveFolderLink, ArchiveImageItem, TrackingLink } from '../types';

export const STORAGE_KEYS = {
  PRIMARY_TRACKING_URL: 'ogretmen_masasi_primary_tracking_url',
  PRIMARY_TRACKING_TITLE: 'ogretmen_masasi_primary_tracking_title',
  SECONDARY_TRACKING_LINKS: 'ogretmen_masasi_secondary_tracking_links',
  ARCHIVE_FOLDER_URL: 'ogretmen_masasi_archive_folder_url',
  ARCHIVE_FOLDER_TITLE: 'ogretmen_masasi_archive_folder_title',
  EXTRA_ARCHIVE_FOLDERS: 'ogretmen_masasi_extra_archive_folders',
  ARCHIVE_IMAGES: 'ogretmen_masasi_archive_images',
} as const;

export const INITIAL_TRACKING_LINKS: TrackingLink[] = [];

export const INITIAL_ARCHIVE_FOLDERS: ArchiveFolderLink[] = [];

export const STARTER_ARCHIVE_IMAGES: ArchiveImageItem[] = [
  {
    id: 'starter-cell',
    title: 'Bitki Hücresi ve Organeller Kesiti',
    category: 'Fen Bilimleri',
    gradeLevel: '7. Sınıf',
    imageUrl: '/src/assets/images/archive_cell_biology_1796652665187.jpg',
    promptNote:
      'Çekirdek, kloroplast, mitokondri ve koful yapılarının sınıf içi etkileşimli sunum için sadeleştirilmiş kesit görseli.',
    createdAt: '2026-12-04',
    isStarter: true,
  },
  {
    id: 'starter-solar',
    title: 'Güneş Sistemi ve Yörünge Düzeni',
    category: 'Fen Bilimleri',
    gradeLevel: '6. Sınıf',
    imageUrl: '/src/assets/images/archive_solar_system_1796652665843.jpg',
    promptNote:
      'Gezegenlerin Güneş etrafındaki eliptik yörüngelerini gösteren koyu zeminli ders afişi illüstrasyonu.',
    createdAt: '2026-12-05',
    isStarter: true,
  },
  {
    id: 'starter-geometry',
    title: 'Platonik Geometrik Cisimler Seti',
    category: 'Matematik',
    gradeLevel: '8. Sınıf',
    imageUrl: '/src/assets/images/archive_geometry_solids_1796652665970.jpg',
    promptNote:
      'Yüzey alanı ve hacim hesaplamaları ünitesi için beş temel çokyüzlü cismin ışık-gölge stüdyo çalışması.',
    createdAt: '2026-12-06',
    isStarter: true,
  },
  {
    id: 'starter-anatolia',
    title: 'Anadolu Medeniyetleri Buluntu Seçkisi',
    category: 'Tarih & Sosyal',
    gradeLevel: '5. Sınıf',
    imageUrl: '/src/assets/images/archive_anatolian_history_1796652666273.jpg',
    promptNote:
      'İlk Çağ Anadolu uygarlıklarına ait pişmiş toprak kaplar ve taş kabartma örnekleri.',
    createdAt: '2026-12-07',
    isStarter: true,
  },
];
