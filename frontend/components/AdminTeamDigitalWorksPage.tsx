import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  TEAMDIGITAL_CATEGORIES,
  TEAMDIGITAL_DEFAULT_YEAR,
  TEAMDIGITAL_MEMBERS,
  TEAMDIGITAL_TABLE,
  teamDigitalYearChoices,
  guessMediaKind,
  isTeamDigitalCategory,
  makeMediaItem,
  normalizeWorkRow,
  teamDigitalCategoryLabel,
  uploadTeamDigitalFile,
  youtubeEmbedUrl,
  type TeamDigitalCategory,
  type TeamDigitalMediaItem,
  type TeamDigitalWork,
} from '../lib/teamDigitalWorks';

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_VIDEO_BYTES = 80 * 1024 * 1024;
const ACCEPT_MEDIA = 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime';

type Draft = {
  title: string;
  category: TeamDigitalCategory;
  year: number;
  owners: string[];
  description: string;
  media: TeamDigitalMediaItem[];
};

const emptyDraft = (year = TEAMDIGITAL_DEFAULT_YEAR): Draft => ({
  title: '',
  category: 'dev',
  year,
  owners: [],
  description: '',
  media: [],
});

function formatWhen(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('th-TH', {
    timeZone: 'Asia/Bangkok',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const MediaPreview: React.FC<{ item: TeamDigitalMediaItem; compact?: boolean }> = ({ item, compact }) => {
  const embed = item.kind === 'video' || item.kind === 'link' ? youtubeEmbedUrl(item.url) : null;
  if (item.kind === 'image') {
    return (
      <a href={item.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl bg-black/20">
        <img src={item.url} alt={item.name || 'ผลงาน'} className={`w-full object-cover ${compact ? 'h-28' : 'max-h-72'}`} />
      </a>
    );
  }
  if (embed) {
    return (
      <div className={`overflow-hidden rounded-xl bg-black ${compact ? 'h-28' : 'aspect-video'}`}>
        <iframe title={item.name || 'วิดีโอ'} src={embed} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
      </div>
    );
  }
  if (item.kind === 'video') {
    return (
      <video src={item.url} controls className={`w-full rounded-xl bg-black ${compact ? 'h-28 object-cover' : ''}`} />
    );
  }
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-3 py-2 text-sm text-cyan-100 hover:bg-cyan-400/20"
    >
      <span className="truncate">{item.name || item.url}</span>
      <span className="shrink-0 text-[10px] uppercase tracking-wider text-cyan-300/80">เปิดลิงก์</span>
    </a>
  );
};

const SWIPE_THRESHOLD = 40;

const ImageCarousel: React.FC<{
  images: TeamDigitalMediaItem[];
  index: number;
  onIndexChange: (next: number) => void;
  onOpen?: () => void;
  tall?: boolean;
}> = ({ images, index, onIndexChange, onOpen, tall }) => {
  const startX = useRef<number | null>(null);
  const current = images[index];
  const total = images.length;
  if (!current || total === 0) return null;

  const go = (delta: number) => {
    onIndexChange((index + delta + total) % total);
  };

  const isControl = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest('button'));

  return (
    <div className="space-y-2">
      <div
        className={`relative overflow-hidden rounded-xl bg-black/40 select-none touch-pan-y ${tall ? 'h-[70vh]' : 'h-64 sm:h-80'}`}
        onPointerDown={(e) => {
          if (isControl(e.target)) return;
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current == null || isControl(e.target)) {
            startX.current = null;
            return;
          }
          const delta = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(delta) < SWIPE_THRESHOLD) {
            onOpen?.();
            return;
          }
          go(delta < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          startX.current = null;
        }}
      >
        <img
          src={current.url}
          alt={current.name || 'ผลงาน'}
          draggable={false}
          className="h-full w-full object-contain"
        />
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-lg text-white hover:bg-black/75"
              aria-label="รูปก่อนหน้า"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-lg text-white hover:bg-black/75"
              aria-label="รูปถัดไป"
            >
              ›
            </button>
            <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-cyan-100">
              {index + 1} / {total}
            </span>
          </>
        )}
      </div>
      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onIndexChange(i)}
              className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border ${
                i === index ? 'border-cyan-300' : 'border-white/10 opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const YearPicker: React.FC<{
  years: number[];
  value: number;
  onChange: (year: number) => void;
  size?: 'lg' | 'md';
}> = ({ years, value, onChange, size = 'lg' }) => {
  const ordered = [...years].sort((a, b) => a - b);
  const idx = Math.max(0, ordered.indexOf(value));
  const prev = ordered[idx - 1];
  const next = ordered[idx + 1];
  const large = size === 'lg';

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-cyan-400/15 via-[#0d1b2a] to-[#07111c] shadow-[0_0_40px_rgba(34,211,238,.12)] ${
        large ? 'px-4 py-5 sm:px-6 sm:py-6' : 'px-3 py-4'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(34,211,238,.18),transparent_55%)]" />
      <div className="relative flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={prev == null}
          onClick={() => prev != null && onChange(prev)}
          className={`flex shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white transition hover:border-cyan-400/40 hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-30 ${
            large ? 'h-14 w-14' : 'h-11 w-11'
          }`}
          aria-label="ปีก่อนหน้า"
        >
          <ChevronLeft className={large ? 'h-7 w-7' : 'h-5 w-5'} />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-cyan-300">ปีผลงาน</p>
          <p className={`mt-1 font-black tracking-tight text-white ${large ? 'text-5xl sm:text-6xl' : 'text-4xl'}`}>
            {value}
          </p>
          <div className="mt-3 flex justify-center gap-1.5">
            {ordered.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => onChange(year)}
                className={`h-1.5 rounded-full transition ${
                  year === value ? 'w-8 bg-cyan-300' : 'w-1.5 bg-white/25 hover:bg-white/50'
                }`}
                aria-label={`เลือกปี ${year}`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={next == null}
          onClick={() => next != null && onChange(next)}
          className={`flex shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white transition hover:border-cyan-400/40 hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-30 ${
            large ? 'h-14 w-14' : 'h-11 w-11'
          }`}
          aria-label="ปีถัดไป"
        >
          <ChevronRight className={large ? 'h-7 w-7' : 'h-5 w-5'} />
        </button>
      </div>
    </div>
  );
};

const AdminTeamDigitalWorksPage: React.FC = () => {
  const { user } = useAuth();
  const [works, setWorks] = useState<TeamDigitalWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TeamDigitalCategory>('all');
  const [ownerFilter, setOwnerFilter] = useState<'all' | string>('all');
  const [yearFilter, setYearFilter] = useState(TEAMDIGITAL_DEFAULT_YEAR);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [linkInput, setLinkInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<TeamDigitalWork | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [imageLightbox, setImageLightbox] = useState(false);
  const [setupHint, setSetupHint] = useState(false);

  const previewImages = useMemo(
    () => (preview ? preview.media.filter((m) => m.kind === 'image') : []),
    [preview],
  );
  const previewOtherMedia = useMemo(
    () => (preview ? preview.media.filter((m) => m.kind !== 'image') : []),
    [preview],
  );

  const openPreview = (work: TeamDigitalWork) => {
    setPreview(work);
    setImageIndex(0);
    setImageLightbox(false);
  };

  const loadWorks = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setError('ยังไม่ได้ตั้งค่า Supabase');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: loadErr } = await supabase
      .from(TEAMDIGITAL_TABLE)
      .select('id, title, category, year, owners, description, media, created_by_email, created_at, updated_at')
      .order('updated_at', { ascending: false });
    if (loadErr && /category|year/i.test(loadErr.message)) {
      const fallback = await supabase
        .from(TEAMDIGITAL_TABLE)
        .select('id, title, category, owners, description, media, created_by_email, created_at, updated_at')
        .order('updated_at', { ascending: false });
      const fallback2 = fallback.error
        ? await supabase
            .from(TEAMDIGITAL_TABLE)
            .select('id, title, owners, description, media, created_by_email, created_at, updated_at')
            .order('updated_at', { ascending: false })
        : fallback;
      if (!fallback2.error) {
        setSetupHint(true);
        setError('ยังไม่มีคอลัมน์หมวดหมู่หรือปี — รัน SQL ใน Supabase ก่อน');
        setWorks(((fallback2.data ?? []) as Record<string, unknown>[]).map(normalizeWorkRow));
        setLoading(false);
        return;
      }
    }
    if (loadErr) {
      const missing = /does not exist|schema cache|could not find/i.test(loadErr.message);
      setSetupHint(missing);
      setError(missing ? 'ยังไม่มีตารางเก็บผลงาน — รัน SQL ใน Supabase ก่อน' : loadErr.message);
      setWorks([]);
      setLoading(false);
      return;
    }
    setSetupHint(false);
    setWorks(((data ?? []) as Record<string, unknown>[]).map(normalizeWorkRow));
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadWorks();
  }, [loadWorks]);

  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (imageLightbox) setImageLightbox(false);
        else setPreview(null);
        return;
      }
      if (previewImages.length < 2) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setImageIndex((i) => (i - 1 + previewImages.length) % previewImages.length);
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setImageIndex((i) => (i + 1) % previewImages.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview, previewImages.length, imageLightbox]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return works.filter((w) => {
      if (w.year !== yearFilter) return false;
      if (categoryFilter !== 'all' && w.category !== categoryFilter) return false;
      if (ownerFilter !== 'all' && !w.owners.includes(ownerFilter)) return false;
      if (!q) return true;
      const hay = [
        w.title,
        String(w.year),
        teamDigitalCategoryLabel(w.category),
        w.description,
        ...w.owners,
        ...w.media.map((m) => `${m.name || ''} ${m.url}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [works, query, categoryFilter, ownerFilter, yearFilter]);

  const yearOptions = useMemo(
    () => teamDigitalYearChoices(works.map((w) => w.year)),
    [works],
  );

  const openCreate = () => {
    setEditingId(null);
    setDraft(emptyDraft(yearFilter));
    setLinkInput('');
    setEditorOpen(true);
  };

  const openEdit = (work: TeamDigitalWork) => {
    setEditingId(work.id);
    setDraft({
      title: work.title,
      category: work.category,
      year: work.year,
      owners: work.owners.filter((o) => TEAMDIGITAL_MEMBERS.includes(o)),
      description: work.description,
      media: [...work.media],
    });
    setLinkInput('');
    setEditorOpen(true);
    setPreview(null);
    setImageLightbox(false);
  };

  const toggleOwner = (name: string) => {
    if (!TEAMDIGITAL_MEMBERS.includes(name)) return;
    setDraft((d) =>
      d.owners.includes(name)
        ? { ...d, owners: d.owners.filter((x) => x !== name) }
        : { ...d, owners: [...d.owners, name] },
    );
  };

  const addLink = () => {
    const url = linkInput.trim();
    if (!url) return;
    const withProtocol = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    setDraft((d) => ({ ...d, media: [...d.media, makeMediaItem(guessMediaKind(withProtocol), withProtocol)] }));
    setLinkInput('');
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const next: TeamDigitalMediaItem[] = [];
      for (const file of Array.from(files)) {
        const isVideo = file.type.startsWith('video/');
        const isImage = file.type.startsWith('image/');
        if (!isVideo && !isImage) throw new Error('รองรับเฉพาะรูปภาพหรือวิดีโอ');
        if (isImage && file.size > MAX_IMAGE_BYTES) throw new Error(`รูป ${file.name} ใหญ่เกิน 12 MB`);
        if (isVideo && file.size > MAX_VIDEO_BYTES) throw new Error(`วิดีโอ ${file.name} ใหญ่เกิน 80 MB`);
        const url = await uploadTeamDigitalFile(file);
        next.push(makeMediaItem(isVideo ? 'video' : 'image', url, file.name));
      }
      setDraft((d) => ({ ...d, media: [...d.media, ...next] }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'อัปโหลดไม่สำเร็จ');
    } finally {
      setUploading(false);
    }
  };

  const saveDraft = async () => {
    const title = draft.title.trim();
    if (!title) {
      setError('กรุณาใส่ชื่อผลงาน');
      return;
    }
    if (!isTeamDigitalCategory(draft.category)) {
      setError('กรุณาเลือกหมวดหมู่');
      return;
    }
    if (!Number.isInteger(draft.year) || draft.year < 2000 || draft.year > 2100) {
      setError('กรุณาเลือกปี');
      return;
    }
    const owners = draft.owners.filter((o) => TEAMDIGITAL_MEMBERS.includes(o));
    if (owners.length === 0) {
      setError('กรุณาเลือกผู้รับผิดชอบจากทีม IT อย่างน้อย 1 คน');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      title,
      category: draft.category,
      year: draft.year,
      owners,
      description: draft.description.trim(),
      media: draft.media,
      created_by_email: user?.email ?? null,
      updated_at: new Date().toISOString(),
    };
    const res = editingId
      ? await supabase.from(TEAMDIGITAL_TABLE).update(payload).eq('id', editingId)
      : await supabase.from(TEAMDIGITAL_TABLE).insert(payload);
    setSaving(false);
    if (res.error) {
      const missingSchema = /category|year/i.test(res.error.message);
      setSetupHint(missingSchema);
      setError(
        missingSchema
          ? 'ยังไม่มีคอลัมน์หมวดหมู่หรือปี — รัน SQL ใน Supabase ก่อน'
          : res.error.message,
      );
      return;
    }
    setEditorOpen(false);
    await loadWorks();
  };

  const removeWork = async (work: TeamDigitalWork) => {
    if (!window.confirm(`ลบผลงาน “${work.title}” ?`)) return;
    const { error: delErr } = await supabase.from(TEAMDIGITAL_TABLE).delete().eq('id', work.id);
    if (delErr) {
      setError(delErr.message);
      return;
    }
    if (preview?.id === work.id) {
      setPreview(null);
      setImageLightbox(false);
    }
    await loadWorks();
  };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#07111c] text-slate-100">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 45% at 10% -10%, rgba(34,211,238,.28), transparent 55%), radial-gradient(ellipse 50% 40% at 100% 0%, rgba(255,204,0,.16), transparent 50%), linear-gradient(rgba(34,211,238,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,.06) 1px, transparent 1px)',
          backgroundSize: 'auto, auto, 28px 28px, 28px 28px',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-cyan-300">Team Digital Archive</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">เก็บผลงาน TeamDigital</h1>
            <p className="mt-1 max-w-xl text-sm text-slate-400">
              บันทึกชื่อผลงาน ผู้รับผิดชอบหลายคน รายละเอียด และไฟล์/ลิงก์ประกอบ
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,.35)] hover:bg-cyan-300"
          >
            + เพิ่มผลงาน
          </button>
        </header>

        <div className="mb-5 flex flex-col gap-3">
          <YearPicker years={yearOptions} value={yearFilter} onChange={setYearFilter} />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อผลงาน ผู้รับผิดชอบ หรือรายละเอียด"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/50"
            />
            <p className="shrink-0 text-xs text-slate-500">{filtered.length} ผลงาน</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                categoryFilter === 'all' ? 'bg-cyan-400 text-slate-950' : 'border border-white/10 text-slate-300'
              }`}
            >
              ทั้งหมด
            </button>
            {TEAMDIGITAL_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategoryFilter(c.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  categoryFilter === c.id ? 'bg-cyan-400 text-slate-950' : 'border border-white/10 text-slate-300'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">ผู้รับผิดชอบ</span>
            <button
              type="button"
              onClick={() => setOwnerFilter('all')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                ownerFilter === 'all' ? 'bg-cyan-400 text-slate-950' : 'border border-white/10 text-slate-300'
              }`}
            >
              ทุกคน
            </button>
            {TEAMDIGITAL_MEMBERS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setOwnerFilter(name)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  ownerFilter === name ? 'bg-cyan-400 text-slate-950' : 'border border-white/10 text-slate-300'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
            {error}
            {setupHint && (
              <code className="mt-2 block whitespace-pre-wrap text-xs text-amber-50/90">
                รันไฟล์ backend/supabase/sql/teamdigital_works.sql, teamdigital_works_category.sql และ teamdigital_works_year.sql ใน Supabase SQL Editor
              </code>
            )}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-16 text-center text-slate-400">กำลังโหลดผลงาน...</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-cyan-400/30 bg-cyan-400/5 px-6 py-16 text-center">
            <p className="text-lg font-semibold text-white">
              {works.length === 0 ? 'ยังไม่มีผลงานในคลัง' : 'ไม่พบผลงานตามตัวกรองนี้'}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {works.length === 0
                ? 'เริ่มเก็บงานชิ้นแรกของทีม Digital ได้เลย'
                : `ลองเปลี่ยนหมวดหมู่ ผู้รับผิดชอบ คำค้นหา หรือดูปีอื่นจากตัวเลือกปีด้านบน`}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((work) => {
              const cover = work.media.find((m) => m.kind === 'image') || work.media[0];
              return (
                <article
                  key={work.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0d1b2a]/90 shadow-[0_12px_40px_rgba(0,0,0,.28)] transition hover:-translate-y-0.5 hover:border-cyan-400/35"
                >
                  <button type="button" className="block w-full text-left" onClick={() => openPreview(work)}>
                    <div className="relative h-36 overflow-hidden bg-gradient-to-br from-cyan-500/20 to-slate-900">
                      {cover?.kind === 'image' ? (
                        <img src={cover.url} alt="" className="h-full w-full object-cover opacity-90 transition group-hover:scale-[1.03]" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-cyan-200/70">
                          {cover?.kind === 'video' ? 'Video' : 'TeamDigital'}
                        </div>
                      )}
                      <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                        {teamDigitalCategoryLabel(work.category)}
                      </span>
                      <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                        {work.media.length} ไฟล์/ลิงก์
                      </span>
                    </div>
                    <div className="space-y-2 p-4">
                      <h2 className="line-clamp-2 text-base font-semibold text-white">{work.title}</h2>
                      <div className="flex flex-wrap gap-1.5">
                        {work.owners.map((o) => (
                          <span key={o} className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 text-[11px] text-cyan-100">
                            {o}
                          </span>
                        ))}
                      </div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">{work.description || 'ไม่มีรายละเอียด'}</p>
                      <p className="text-[10px] text-slate-500">ปี {work.year} · {formatWhen(work.updated_at)}</p>
                    </div>
                  </button>
                  <div className="flex gap-2 border-t border-white/5 px-4 py-3">
                    <button type="button" onClick={() => openEdit(work)} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/15">
                      แก้ไข
                    </button>
                    <button type="button" onClick={() => void removeWork(work)} className="rounded-lg px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10">
                      ลบ
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" onClick={() => { setPreview(null); setImageLightbox(false); }}>
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0b1724] p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                  {teamDigitalCategoryLabel(preview.category)} · ปี {preview.year}
                </p>
                <h3 className="text-xl font-bold text-white">{preview.title}</h3>
              </div>
              <button type="button" onClick={() => { setPreview(null); setImageLightbox(false); }} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white">ปิด</button>
            </div>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {preview.owners.map((o) => (
                <span key={o} className="rounded-full bg-cyan-400/15 px-2.5 py-1 text-xs text-cyan-100">{o}</span>
              ))}
            </div>
            {previewImages.length > 0 && (
              <div className="mb-4">
                <ImageCarousel
                  images={previewImages}
                  index={Math.min(imageIndex, previewImages.length - 1)}
                  onIndexChange={setImageIndex}
                  onOpen={() => setImageLightbox(true)}
                />
                <p className="mt-1 text-[11px] text-slate-500">เลื่อนซ้ายขวา หรือกดลูกศร เพื่อดูรูปอื่น · แตะรูปเพื่อขยาย</p>
              </div>
            )}
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{preview.description || '—'}</p>
            {previewOtherMedia.length > 0 && (
              <div className="mt-4 space-y-3">
                {previewOtherMedia.map((item) => (
                  <MediaPreview key={item.id} item={item} />
                ))}
              </div>
            )}
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => openEdit(preview)} className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950">แก้ไข</button>
            </div>
          </div>
        </div>
      )}

      {preview && imageLightbox && previewImages.length > 0 && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setImageLightbox(false)}
        >
          <button
            type="button"
            onClick={() => setImageLightbox(false)}
            className="absolute right-4 top-4 rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white"
          >
            ปิด
          </button>
          <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <ImageCarousel
              images={previewImages}
              index={Math.min(imageIndex, previewImages.length - 1)}
              onIndexChange={setImageIndex}
              tall
            />
          </div>
        </div>
      )}

      {editorOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" onClick={() => setEditorOpen(false)}>
          <div className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0b1724] p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white">{editingId ? 'แก้ไขผลงาน' : 'เพิ่มผลงานใหม่'}</h3>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">ชื่อผลงาน</span>
                <input
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400/50"
                  placeholder="เช่น Resource Hub Leave System"
                />
              </label>

              <div>
                <YearPicker
                  years={yearOptions}
                  value={draft.year}
                  onChange={(year) => setDraft((d) => ({ ...d, year }))}
                  size="md"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-400">หมวดหมู่</span>
                <div className="flex flex-wrap gap-2">
                  {TEAMDIGITAL_CATEGORIES.map((c) => {
                    const selected = draft.category === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, category: c.id }))}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                          selected
                            ? 'bg-cyan-400 text-slate-950'
                            : 'border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/40'
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-400">ผู้รับผิดชอบ · ทีม IT (เลือกได้มากกว่า 1 คน)</span>
                <div className="flex flex-wrap gap-2">
                  {TEAMDIGITAL_MEMBERS.map((name) => {
                    const selected = draft.owners.includes(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => toggleOwner(name)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                          selected
                            ? 'bg-cyan-400 text-slate-950'
                            : 'border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/40'
                        }`}
                      >
                        {selected ? '✓ ' : ''}
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-400">รายละเอียดงาน</span>
                <textarea
                  value={draft.description}
                  onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                  rows={5}
                  className="w-full resize-y rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400/50"
                  placeholder="สรุปขอบเขตงาน สิ่งที่ทำ และผลลัพธ์"
                />
              </label>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-400">รูปภาพ / วิดีโอ / ลิงก์</span>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-cyan-400/35 bg-cyan-400/5 px-4 py-6 text-center hover:bg-cyan-400/10">
                  <span className="text-sm font-medium text-cyan-100">{uploading ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปหรือวิดีโอ'}</span>
                  <span className="mt-1 text-[11px] text-slate-500">JPG PNG WEBP GIF · MP4 WEBM MOV</span>
                  <input type="file" accept={ACCEPT_MEDIA} multiple className="hidden" disabled={uploading} onChange={(e) => void onFiles(e.target.files)} />
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    value={linkInput}
                    onChange={(e) => setLinkInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addLink();
                      }
                    }}
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400/50"
                    placeholder="วางลิงก์ YouTube / Drive / เว็บ"
                  />
                  <button type="button" onClick={addLink} className="rounded-xl bg-white/10 px-3 py-2 text-xs text-white">ใส่ลิงก์</button>
                </div>
                <div className="mt-3 space-y-2">
                  {draft.media.map((item) => (
                    <div key={item.id} className="rounded-xl border border-white/10 p-2">
                      <MediaPreview item={item} compact />
                      <button
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, media: d.media.filter((m) => m.id !== item.id) }))}
                        className="mt-2 text-xs text-rose-300"
                      >
                        เอาออก
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setEditorOpen(false)} className="rounded-xl px-4 py-2 text-sm text-slate-300">ยกเลิก</button>
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => void saveDraft()}
                className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึกผลงาน'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTeamDigitalWorksPage;
