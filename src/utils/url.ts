export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function isValidHttpUrl(raw: string): boolean {
  const normalized = normalizeUrl(raw);
  if (!normalized) return false;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatTurkishDate(isoOrDateString: string): string {
  const date = new Date(isoOrDateString);
  if (Number.isNaN(date.getTime())) {
    return isoOrDateString;
  }
  return date.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function extractUrlsFromText(content: string): string[] {
  const matches = content.match(/https?:\/\/[^\s"'<>()]+/gi) || [];
  const cleaned = matches.map((m) => m.replace(/[.,;]+$/, ''));
  return Array.from(new Set(cleaned));
}
