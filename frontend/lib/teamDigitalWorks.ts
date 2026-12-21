import { supabase } from './supabase';
import { EMPLOYEES } from './employeeDirectory';

export const TEAMDIGITAL_BUCKET = 'teamdigital-works';
export const TEAMDIGITAL_TABLE = 'teamdigital_works';
export const TEAMDIGITAL_DEFAULT_YEAR = 2026;

export type TeamDigitalMediaKind = 'image' | 'video' | 'link';
export type TeamDigitalCategory = 'dev' | 'uxui' | 'fix';

export const TEAMDIGITAL_CATEGORIES: Array<{ id: TeamDigitalCategory; label: string }> = [
  { id: 'dev', label: 'งาน Dev' },
  { id: 'uxui', label: 'งาน UX/UI' },
  { id: 'fix', label: 'งานแก้ระบบ' },
];

export function isTeamDigitalCategory(value: unknown): value is TeamDigitalCategory {
  return value === 'dev' || value === 'uxui' || value === 'fix';
}

export function teamDigitalCategoryLabel(id: string | null | undefined): string {
  return TEAMDIGITAL_CATEGORIES.find((c) => c.id === id)?.label ?? 'งาน Dev';
}

export function parseTeamDigitalCategory(raw: unknown): TeamDigitalCategory {
  const v = String(raw ?? '').trim().toLowerCase();
  if (v === 'uxui' || v === 'ux/ui' || v === 'ux-ui' || v === 'งาน ux/ui') return 'uxui';
  if (
    v === 'fix' ||
    v === 'hotfix' ||
    v === 'bugfix' ||
    v === 'maintain' ||
    v === 'maintenance' ||
    v === 'งานแก้ระบบ' ||
    v === 'แก้ระบบ' ||
    v === 'แก้ปัญหา'
  ) {
    return 'fix';
  }
  return 'dev';
}

export function parseTeamDigitalYear(raw: unknown): number {
  const n = Number(raw);
  if (Number.isInteger(n) && n >= 2000 && n <= 2100) return n;
  return TEAMDIGITAL_DEFAULT_YEAR;
}

export function teamDigitalYearChoices(extra: number[] = []): number[] {
  const years = new Set<number>([2024, 2025, TEAMDIGITAL_DEFAULT_YEAR, 2027, 2028, ...extra]);
  return [...years].filter((y) => Number.isInteger(y)).sort((a, b) => b - a);
}

export type TeamDigitalMediaItem = {
  id: string;
  kind: TeamDigitalMediaKind;
  url: string;
  name?: string;
};

export type TeamDigitalWork = {
  id: string;
  title: string;
  category: TeamDigitalCategory;
  year: number;
  owners: string[];
  description: string;
  media: TeamDigitalMediaItem[];
  created_by_email: string | null;
  created_at: string;
  updated_at: string;
};

/** TeamDigital = ทีม IT เท่านั้น (3 คน) */
export const TEAMDIGITAL_MEMBERS = EMPLOYEES.filter((e) => e.dept === 'it').map((e) => e.name);

function newId(): string {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function parseTeamDigitalMedia(raw: unknown): TeamDigitalMediaItem[] {
  if (!Array.isArray(raw)) return [];
  const out: TeamDigitalMediaItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    const url = String(row.url ?? '').trim();
    if (!url) continue;
    const kind: TeamDigitalMediaKind =
      row.kind === 'video' || row.kind === 'link' || row.kind === 'image' ? row.kind : guessMediaKind(url);
    out.push({
      id: String(row.id || newId()),
      kind,
      url,
      name: row.name ? String(row.name) : undefined,
    });
  }
  return out;
}

export function guessMediaKind(urlOrName: string): TeamDigitalMediaKind {
  const s = urlOrName.toLowerCase();
  if (/\.(mp4|webm|mov|m4v)(\?|$)/.test(s) || s.includes('youtube.com') || s.includes('youtu.be') || s.includes('vimeo.com')) {
    return 'video';
  }
  if (/\.(png|jpe?g|gif|webp|svg)(\?|$)/.test(s)) return 'image';
  return 'link';
}

export function youtubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function normalizeWorkRow(row: Record<string, unknown>): TeamDigitalWork {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    category: parseTeamDigitalCategory(row.category),
    year: parseTeamDigitalYear(row.year),
    owners: Array.isArray(row.owners) ? row.owners.map((o) => String(o).trim()).filter(Boolean) : [],
    description: String(row.description ?? ''),
    media: parseTeamDigitalMedia(row.media),
    created_by_email: row.created_by_email ? String(row.created_by_email) : null,
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  };
}

export async function uploadTeamDigitalFile(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'bin';
  const path = `${new Date().toISOString().slice(0, 10)}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const { error } = await supabase.storage.from(TEAMDIGITAL_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(TEAMDIGITAL_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export function makeMediaItem(kind: TeamDigitalMediaKind, url: string, name?: string): TeamDigitalMediaItem {
  return { id: newId(), kind, url, name };
}
