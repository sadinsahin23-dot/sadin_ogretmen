export type WorkspaceSection = 'overview' | 'student-tracking' | 'image-archive';

export type ArchiveCategory =
  | 'Tümü'
  | 'Fen Bilimleri'
  | 'Matematik'
  | 'Tarih & Sosyal'
  | 'Yapay Zeka'
  | 'Diğer';

export interface TrackingLink {
  id: string;
  title: string;
  className: string;
  url: string;
  note: string;
  updatedAt: string;
}

export interface ArchiveFolderLink {
  id: string;
  title: string;
  url: string;
  description: string;
  addedAt: string;
}

export interface ArchiveImageItem {
  id: string;
  title: string;
  category: Exclude<ArchiveCategory, 'Tümü'>;
  gradeLevel: string;
  imageUrl: string;
  sourceUrl?: string;
  promptNote: string;
  createdAt: string;
  isStarter?: boolean;
}
