import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { isAdminAuthenticated } from '../lib/auth';
import {
  fetchEvaEditorTemplatesFromSupabase,
  upsertEvaEditorTemplateToSupabase,
} from '../lib/evaSupabaseTemplates';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  createNewEvaDashboardInstance,
  loadEvaDashboardStore,
  loadEvaDashboardStoreAsync,
  removeDashboardFromStore,
  saveEvaDashboardStoreAsync,
  type EvaDashboardInstance,
  upsertDashboardInStore,
} from '../lib/evaDashboardConfig';
import { EvaDescriptionLinesEditor } from './EvaDescriptionLinesEditor';
import {
  type EvaEvaluationTemplate,
  type EvaPrompt,
  type EvaDescriptionAlign,
  type EvaDescriptionLine,
  type EvaPromptNumberStyle,
  type EvaPromptType,
  type EvaCommitmentRow,
  type EvaRatingSubItem,
  descriptionLinesToTitle,
  getDescriptionAlign,
  getDescriptionLines,
  getEvaRatingSubItems,
  getRatingSubItemNumberStyle,
  EVA_TEMPLATE_STORAGE_KEY,
  EVA_DEFAULT_COMMITMENT_HEADERS,
  EVA_DEFAULT_FILL_BRIDGE,
  EVA_DEFAULT_FILL_CLOSING,
  EVA_DEFAULT_FILL_INTRO_EN,
  EVA_DEFAULT_FILL_INTRO_TH,
  EVA_DEFAULT_FILL_LEAD_IN,
  buildEvaExportSheetRows,
  defaultEvaCommitmentRows,
  ensurePttGspInnoTour2EvaTemplate,
  ensureThaiBeverageCanLimitedEvaTemplate,
  evaBaseIdFromName,
  evaUniqueIdFromName,
  getEvaFormLanguage,
  getPromptNumberStyle,
  isPttGspInnoTour2EvaTemplate,
  isThaiBeverageCanLimitedEvaTemplate,
  loadStoredEvaTemplates,
  PTT_GSP_INNO_TOUR_2_EVA_ID,
  THAI_BEVERAGE_CAN_LIMITED_EVA_ID,
  type EvaExportAnswer,
} from '../lib/evaTemplates';
import { downloadThaiBeverageCanEvaStyledExcel } from '../lib/evaThaiBeverageExcel';
import {
  buildEvaEnglishSnapshotForTemplate,
  isEvaEnglishSnapshotCurrent,
} from '../lib/evaTranslate';

type EvaEditorPageMode = 'templates' | 'dashboard';

const DEFAULT_TEMPLATES: EvaEvaluationTemplate[] = [
  {
    id: evaBaseIdFromName('แบบประเมิน InnoClub'),
    name: 'แบบประเมิน InnoClub',
    description: 'โปรดอ่านคำอธิบายและตอบคำถามให้ครบทุกข้อ',
    prompts: [
      {
        id: 'prompt-1',
        title: 'ความพึงพอใจโดยรวมต่อกิจกรรม',
        type: 'rating_1_5',
        ratingItems: ['คำถาม 1', 'คำถาม 2', 'คำถาม 3', 'คำถาม 4'],
      },
    ],
    updatedAt: new Date().toISOString(),
  },
];
const RESPONSE_STORAGE_KEY = 'minddojo.eva-editor.responses.v1';
const OTHER_OPTION_TOKEN = '__OTHER_OPTION__';
const OTHER_OPTION_PREFIX = `${OTHER_OPTION_TOKEN}::`;

const isOtherOption = (value: string) =>
  value === OTHER_OPTION_TOKEN || value.startsWith(OTHER_OPTION_PREFIX);

const getOtherOptionLabel = (value: string) =>
  value.startsWith(OTHER_OPTION_PREFIX) ? value.slice(OTHER_OPTION_PREFIX.length) || 'Other:' : 'Other:';

const buildOtherOptionValue = (label: string) => `${OTHER_OPTION_PREFIX}${label.trim() || 'Other:'}`;

function newEvaBlockId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
}

function applyRatingSubItems(prompt: EvaPrompt, subItems: EvaRatingSubItem[]): EvaPrompt {
  const ratingSubItems = subItems
    .map((item) => {
      const text = item.text.trim();
      if (!text) return null;
      const style = getRatingSubItemNumberStyle(item);
      const next: EvaRatingSubItem = { text };
      if (style !== 'auto') next.numberStyle = style;
      if (style === 'fixed') next.fixedNumberPrefix = item.fixedNumberPrefix ?? '';
      return next;
    })
    .filter((item): item is EvaRatingSubItem => item !== null);
  return {
    ...prompt,
    ratingSubItems,
    ratingItems: ratingSubItems.map((item) => item.text),
  };
}

function EvaNumberStyleControls({
  groupName,
  style,
  fixedPrefix,
  onStyleChange,
  onFixedPrefixChange,
}: {
  groupName: string;
  style: EvaPromptNumberStyle;
  fixedPrefix: string;
  onStyleChange: (style: EvaPromptNumberStyle) => void;
  onFixedPrefixChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2 text-xs text-gray-600">
      <p className="font-medium text-gray-700">เลข / ข้อความนำหน้า</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
          <input
            type="radio"
            name={groupName}
            checked={style === 'auto'}
            onChange={() => onStyleChange('auto')}
            className="border-gray-300 bg-gray-100 accent-yellow-400"
          />
          อัตโนมัติ (1. 2. …)
        </label>
        <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
          <input
            type="radio"
            name={groupName}
            checked={style === 'none'}
            onChange={() => onStyleChange('none')}
            className="border-gray-300 bg-gray-100 accent-yellow-400"
          />
          ไม่มีนำหน้า
        </label>
        <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
          <input
            type="radio"
            name={groupName}
            checked={style === 'fixed'}
            onChange={() => onStyleChange('fixed')}
            className="border-gray-300 bg-gray-100 accent-yellow-400"
          />
          กำหนดเอง
        </label>
      </div>
      {style === 'fixed' && (
        <input
          type="text"
          value={fixedPrefix}
          onChange={(e) => onFixedPrefixChange(e.target.value)}
          placeholder="เช่น ก. หรือ Q1a. (ใส่ช่องว่างท้ายได้)"
          className="w-full max-w-md rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 placeholder:text-gray-500"
        />
      )}
    </div>
  );
}

function makeNewTextPrompt(): EvaPrompt {
  return { id: newEvaBlockId('prompt'), title: '', type: 'text' };
}

function makeNewDescriptionPrompt(): EvaPrompt {
  return {
    id: newEvaBlockId('desc'),
    title: '',
    type: 'description',
    descriptionLines: [{ text: '', style: 'normal' }],
  };
}


function readTemplates(): EvaEvaluationTemplate[] {
  const base =
    typeof window === 'undefined'
      ? DEFAULT_TEMPLATES
      : (() => {
          const stored = loadStoredEvaTemplates();
          return stored.length === 0 ? DEFAULT_TEMPLATES : stored;
        })();
  const tba = ensureThaiBeverageCanLimitedEvaTemplate(base);
  const ptt = ensurePttGspInnoTour2EvaTemplate(tba.templates);
  const templates = ptt.templates;
  if ((tba.added || ptt.added) && typeof window !== 'undefined') {
    localStorage.setItem(EVA_TEMPLATE_STORAGE_KEY, JSON.stringify(templates));
  }
  return templates;
}

type SaveOptions = { upsertTemplateId?: string; deleteTemplateId?: string };

const EvaEditorPage: React.FC = () => {
  const isAdmin = isAdminAuthenticated();
  const [pageMode, setPageMode] = useState<EvaEditorPageMode>('templates');
  const [dashStore, setDashStore] = useState(() => loadEvaDashboardStore());
  const [selectedDashId, setSelectedDashId] = useState(() => {
    const s = loadEvaDashboardStore();
    return s.editorSelectedDashboardId ?? s.dashboards[0]?.id ?? '';
  });
  const [draftDashboard, setDraftDashboard] = useState<EvaDashboardInstance>(() => {
    const s = loadEvaDashboardStore();
    const id = s.editorSelectedDashboardId ?? s.dashboards[0]?.id ?? '';
    return s.dashboards.find((d) => d.id === id) ?? s.dashboards[0]!;
  });
  const [dashShowPw, setDashShowPw] = useState(false);
  const [templates, setTemplates] = useState<EvaEvaluationTemplate[]>(() => readTemplates());
  const [selectedId, setSelectedId] = useState<string>(() => readTemplates()[0]?.id || '');
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newPromptTitle, setNewPromptTitle] = useState('');
  const [newPromptType, setNewPromptType] = useState<EvaPromptType>('text');
  const [newPromptOptions, setNewPromptOptions] = useState<string[]>(['ตัวเลือก 1', 'ตัวเลือก 2']);
  const [newPromptCorrectOption, setNewPromptCorrectOption] = useState('ตัวเลือก 1');
  const [newPromptRatingSubItems, setNewPromptRatingSubItems] = useState<EvaRatingSubItem[]>([]);
  const [newCommitmentHeaders, setNewCommitmentHeaders] = useState<[string, string, string]>(() => [
    ...EVA_DEFAULT_COMMITMENT_HEADERS,
  ]);
  const [newCommitmentRows, setNewCommitmentRows] = useState<EvaCommitmentRow[]>(() =>
    defaultEvaCommitmentRows().map((r) => ({ ...r }))
  );
  const [newFillIntroEn, setNewFillIntroEn] = useState(EVA_DEFAULT_FILL_INTRO_EN);
  const [newFillIntroTh, setNewFillIntroTh] = useState(EVA_DEFAULT_FILL_INTRO_TH);
  const [newFillLeadIn, setNewFillLeadIn] = useState(EVA_DEFAULT_FILL_LEAD_IN);
  const [newFillBridge, setNewFillBridge] = useState(EVA_DEFAULT_FILL_BRIDGE);
  const [newFillClosing, setNewFillClosing] = useState(EVA_DEFAULT_FILL_CLOSING);
  const [newDescriptionLines, setNewDescriptionLines] = useState<EvaDescriptionLine[]>([
    { text: '', style: 'normal' },
  ]);
  const [newDescriptionAlign, setNewDescriptionAlign] = useState<EvaDescriptionAlign>('left');
  const [message, setMessage] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [exportingTemplateId, setExportingTemplateId] = useState<string | null>(null);
  const [exportDateFrom, setExportDateFrom] = useState('');
  const [exportDateTo, setExportDateTo] = useState('');
  const englishSyncTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const englishSyncInFlightRef = useRef<Set<string>>(new Set());
  const [englishSyncingId, setEnglishSyncingId] = useState<string | null>(null);

  const selectedTemplate = useMemo(
    () => templates.find((item) => item.id === selectedId) || null,
    [templates, selectedId]
  );

  const buildPublicLink = (id: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    // ไม่ percent-encode ทั้งสตริง — ให้ไทย/อังกฤษอ่านง่ายตอนคัดลอก
    // เข้ารหัสเฉพาะอักขระที่ทำให้ URL พังจริง ๆ
    const safeId = id
      .split('/')
      .map((part) =>
        part.replace(/[#?&%\\\s]/g, (ch) => encodeURIComponent(ch))
      )
      .join('/');
    return `${origin}/evaluation/form/${safeId}`;
  };

  const buildPublicPath = (id: string) => `/evaluation/form/${id}`;

  const syncTemplateToSupabase = async (template: EvaEvaluationTemplate) => {
    if (!isSupabaseConfigured) return;
    const result = await upsertEvaEditorTemplateToSupabase(template);
    if (!result.ok) {
      setSyncError(
        /does not exist|could not find the table/i.test(result.error || '')
          ? 'ยังไม่พบตาราง eva_editor_templates ใน Supabase'
          : `บันทึก Supabase ไม่สำเร็จ: ${result.error}`
      );
      return;
    }
    if (!result.headingSynced && template.heading?.trim()) {
      setSyncError(
        'บันทึกแบบประเมินแล้ว แต่ Heading ยังเก็บเฉพาะในเครื่อง — รัน migration คอลัมน์ heading ใน Supabase เพื่อ sync ข้ามอุปกรณ์'
      );
    } else {
      setSyncError(null);
    }
  };

  const persistDashboardConfig = async () => {
    const latest = loadEvaDashboardStore();
    let nextStore = upsertDashboardInStore(latest, draftDashboard, { editorSelectedId: selectedDashId });
    nextStore = { ...nextStore, editorSelectedDashboardId: selectedDashId };
    const saved = await saveEvaDashboardStoreAsync(nextStore);
    setDashStore(nextStore);
    if (saved.ok) {
      setMessage('บันทึกการตั้งค่า Dashboard แล้ว (sync Supabase สำเร็จ)');
      setSyncError(null);
    } else {
      setMessage('บันทึกลงเครื่องแล้ว แต่ sync Supabase ไม่สำเร็จ');
      setSyncError(saved.errorMessage);
    }
  };

  const refreshDashboardEditorState = async () => {
    const loaded = await loadEvaDashboardStoreAsync();
    const s = loaded.store;
    setDashStore(s);
    const sid = s.editorSelectedDashboardId ?? s.dashboards[0]?.id ?? '';
    setSelectedDashId(sid);
    const inst = s.dashboards.find((d) => d.id === sid) ?? s.dashboards[0];
    if (inst) setDraftDashboard({ ...inst });
    if (loaded.errorMessage) setSyncError(loaded.errorMessage);
  };

  const addDashboardSlot = async () => {
    const nextInst = createNewEvaDashboardInstance();
    const latest = loadEvaDashboardStore();
    let nextStore = upsertDashboardInStore(latest, nextInst, { editorSelectedId: nextInst.id });
    nextStore = { ...nextStore, editorSelectedDashboardId: nextInst.id };
    const saved = await saveEvaDashboardStoreAsync(nextStore);
    setDashStore(nextStore);
    setSelectedDashId(nextInst.id);
    setDraftDashboard(nextInst);
    setMessage(saved.ok ? 'สร้าง Dashboard ใหม่แล้ว — ตั้งชื่อและกดบันทึกเมื่อพร้อม' : 'สร้าง Dashboard แล้ว แต่ sync Supabase ไม่สำเร็จ');
    if (!saved.ok) setSyncError(saved.errorMessage);
  };

  const deleteSelectedDashboard = async () => {
    const latest = loadEvaDashboardStore();
    if (latest.dashboards.length <= 1) {
      setMessage('ต้องมีอย่างน้อยหนึ่ง Dashboard');
      return;
    }
    const nextStore = removeDashboardFromStore(latest, selectedDashId);
    if (!nextStore) {
      setMessage('ต้องมีอย่างน้อยหนึ่ง Dashboard');
      return;
    }
    const saved = await saveEvaDashboardStoreAsync(nextStore);
    setDashStore(nextStore);
    const nid = nextStore.editorSelectedDashboardId ?? nextStore.dashboards[0].id;
    setSelectedDashId(nid);
    const inst = nextStore.dashboards.find((d) => d.id === nid)!;
    setDraftDashboard(inst);
    setMessage(saved.ok ? 'ลบ Dashboard แล้ว' : 'ลบ Dashboard แล้ว แต่ sync Supabase ไม่สำเร็จ');
    if (!saved.ok) setSyncError(saved.errorMessage);
  };

  const restrictDashboardList = draftDashboard.visibleTemplateIds !== null;

  const deleteTemplateFromSupabase = async (templateId: string) => {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase.from('eva_editor_templates').delete().eq('id', templateId);
    if (error) {
      setSyncError(`ลบจาก Supabase ไม่สำเร็จ: ${error.message}`);
    } else {
      setSyncError(null);
    }
  };

  const runEnglishSnapshotSync = useCallback(async (templateId: string, snapshotAt?: string) => {
    if (englishSyncInFlightRef.current.has(templateId)) return;

    const currentTemplates = readTemplates();
    const target = currentTemplates.find((item) => item.id === templateId);
    if (!target || getEvaFormLanguage(target) !== 'en') return;
    if (snapshotAt && target.updatedAt !== snapshotAt) return;
    if (isEvaEnglishSnapshotCurrent(target)) return;

    englishSyncInFlightRef.current.add(templateId);
    setEnglishSyncingId(templateId);
    try {
      const snap = await buildEvaEnglishSnapshotForTemplate(target);
      if (!snap) return;

      setTemplates((latest) => {
        const live = latest.find((item) => item.id === templateId);
        if (!live || live.updatedAt !== target.updatedAt) return latest;

        const next = latest.map((item) =>
          item.id === templateId ? { ...item, englishSnapshot: snap } : item
        );
        if (typeof window !== 'undefined') {
          localStorage.setItem(EVA_TEMPLATE_STORAGE_KEY, JSON.stringify(next));
        }
        const synced = next.find((item) => item.id === templateId);
        if (synced) void syncTemplateToSupabase(synced);
        return next;
      });
    } catch {
      /* public form still has live-translate fallback */
    } finally {
      englishSyncInFlightRef.current.delete(templateId);
      setEnglishSyncingId((current) => (current === templateId ? null : current));
    }
  }, []);

  const scheduleEnglishSnapshotSync = useCallback(
    (templateId: string, snapshotAt?: string) => {
      const timers = englishSyncTimersRef.current;
      const existing = timers.get(templateId);
      if (existing) clearTimeout(existing);

      timers.set(
        templateId,
        setTimeout(() => {
          timers.delete(templateId);
          void runEnglishSnapshotSync(templateId, snapshotAt);
        }, 2000)
      );
    },
    [runEnglishSnapshotSync]
  );

  const saveTemplates = (next: EvaEvaluationTemplate[], options?: SaveOptions) => {
    setTemplates(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(EVA_TEMPLATE_STORAGE_KEY, JSON.stringify(next));
    }
    if (options?.upsertTemplateId) {
      const target = next.find((item) => item.id === options.upsertTemplateId);
      if (target) {
        void syncTemplateToSupabase(target);
        if (getEvaFormLanguage(target) === 'en') {
          scheduleEnglishSnapshotSync(target.id, target.updatedAt);
        }
      }
    }
    if (options?.deleteTemplateId) {
      void deleteTemplateFromSupabase(options.deleteTemplateId);
    }
  };

  useEffect(() => {
    if (!selectedTemplate) return;
    if (getEvaFormLanguage(selectedTemplate) !== 'en') return;
    if (isEvaEnglishSnapshotCurrent(selectedTemplate)) return;
    void runEnglishSnapshotSync(selectedTemplate.id, selectedTemplate.updatedAt);
  }, [
    selectedId,
    selectedTemplate?.language,
    selectedTemplate?.englishSnapshot?.syncedAt,
    runEnglishSnapshotSync,
  ]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      const seeded = templates.find((t) => t.id === THAI_BEVERAGE_CAN_LIMITED_EVA_ID);
      if (seeded) setSelectedId(seeded.id);
      return;
    }
    const loadTemplatesFromSupabase = async () => {
      const { templates: mapped, error, headingColumnAvailable } =
        await fetchEvaEditorTemplatesFromSupabase();
      if (error) {
        setSyncError(
          /does not exist|could not find the table/i.test(error)
            ? 'ยังไม่พบตาราง eva_editor_templates ใน Supabase'
            : `โหลดข้อมูล Supabase ไม่สำเร็จ: ${error}`
        );
        return;
      }
      const source = mapped.length > 0 ? mapped : readTemplates();
      const beforeTba = source.find((t) => isThaiBeverageCanLimitedEvaTemplate(t));
      const beforePtt = source.find((t) => isPttGspInnoTour2EvaTemplate(t));
      const tbaEnsured = ensureThaiBeverageCanLimitedEvaTemplate(source);
      const { templates: next, added: addedPtt } = ensurePttGspInnoTour2EvaTemplate(tbaEnsured.templates);
      setTemplates(next);
      if (typeof window !== 'undefined') {
        localStorage.setItem(EVA_TEMPLATE_STORAGE_KEY, JSON.stringify(next));
      }
      if (tbaEnsured.added) {
        void syncTemplateToSupabase(tbaEnsured.added);
      }
      if (addedPtt) {
        void syncTemplateToSupabase(addedPtt);
        setSelectedId(addedPtt.id);
        setMessage('สร้างแบบประเมิน PTT GSP : Inno Tour #2 แล้ว');
      } else if (tbaEnsured.added) {
        setSelectedId(tbaEnsured.added.id);
        setMessage('สร้างแบบประเมิน THAI BEVERAGE CAN LIMITED EVA แล้ว');
      } else {
        const pttTpl = next.find((t) => isPttGspInnoTour2EvaTemplate(t));
        const tba = next.find((t) => isThaiBeverageCanLimitedEvaTemplate(t)) || next[0];
        const focus = pttTpl || tba;
        if (focus) {
          setSelectedId(focus.id);
          const upgradedPtt =
            beforePtt &&
            pttTpl &&
            (beforePtt.prompts.length !== pttTpl.prompts.length ||
              beforePtt.updatedAt !== pttTpl.updatedAt);
          if (pttTpl && (upgradedPtt || !mapped.some((t) => t.id === pttTpl.id))) {
            void syncTemplateToSupabase(pttTpl);
          }
          const upgraded =
            beforeTba &&
            tba &&
            isThaiBeverageCanLimitedEvaTemplate(tba) &&
            (beforeTba.prompts.length !== tba.prompts.length ||
              beforeTba.updatedAt !== tba.updatedAt);
          if (upgraded || (tba && !mapped.some((t) => t.id === tba.id))) {
            void syncTemplateToSupabase(tba);
          }
        }
      }
      setSyncError(
        headingColumnAvailable
          ? null
          : 'Supabase ยังไม่มีคอลัมน์ heading — รัน migration แล้ว Heading จะ sync ได้ (ตอนนี้ใช้จากเครื่อง/localStorage)'
      );
    };
    void loadTemplatesFromSupabase();
    // seed TBA EVA once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void refreshDashboardEditorState();
  }, []);

  const addTemplate = () => {
    const name = newTemplateName.trim();
    if (!name) return;
    const existingIds = new Set(templates.map((t) => t.id));
    const nextItem: EvaEvaluationTemplate = {
      id: evaUniqueIdFromName(name, existingIds),
      name,
      description: '',
      language: 'th',
      prompts: [],
      updatedAt: new Date().toISOString(),
    };
    const next = [nextItem, ...templates];
    saveTemplates(next, { upsertTemplateId: nextItem.id });
    setSelectedId(nextItem.id);
    setNewTemplateName('');
    setMessage('เพิ่มแบบประเมินใหม่แล้ว');
  };

  const updateTemplateName = (name: string) => {
    if (!selectedTemplate) return;
    const next = templates.map((item) =>
      item.id === selectedTemplate.id
        ? { ...item, name, updatedAt: new Date().toISOString() }
        : item
    );
    saveTemplates(next, { upsertTemplateId: selectedTemplate.id });
  };

  const syncTemplateLinkFromName = () => {
    if (!selectedTemplate) return;
    const nextName = selectedTemplate.name.trim();
    if (!nextName) return;
    const existingIds = new Set(
      templates
        .filter((item) => item.id !== selectedTemplate.id)
        .map((item) => item.id)
    );
    const nextId = evaUniqueIdFromName(nextName, existingIds);
    if (nextId === selectedTemplate.id) return;

    const previousId = selectedTemplate.id;
    const previousName = selectedTemplate.name;
    const next = templates.map((item) =>
      item.id === previousId
        ? { ...item, id: nextId, updatedAt: new Date().toISOString() }
        : item
    );
    saveTemplates(next, { upsertTemplateId: nextId, deleteTemplateId: previousId });
    if (isSupabaseConfigured) {
      void supabase
        .from('eva_editor_responses')
        .update({ template_id: nextId, template_name: nextName })
        .eq('template_id', previousId);
      void supabase
        .from('eva_editor_responses')
        .update({ template_id: nextId, template_name: nextName })
        .eq('template_name', previousName);
    }
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(RESPONSE_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) {
          const migrated = parsed.map((row) => {
            if (row?.templateId === previousId || row?.templateName === previousName) {
              return { ...row, templateId: nextId, templateName: nextName };
            }
            return row;
          });
          localStorage.setItem(RESPONSE_STORAGE_KEY, JSON.stringify(migrated));
        }
      } catch {
        // ignore local migration failure
      }
    }
    setSelectedId(nextId);
    setMessage('อัปเดตชื่อและลิงก์แบบประเมินแล้ว');
  };

  const updateTemplateHeading = (heading: string) => {
    if (!selectedTemplate) return;
    const next = templates.map((item) =>
      item.id === selectedTemplate.id
        ? { ...item, heading, updatedAt: new Date().toISOString() }
        : item
    );
    saveTemplates(next, { upsertTemplateId: selectedTemplate.id });
  };

  const updateTemplateDescription = (description: string) => {
    if (!selectedTemplate) return;
    const next = templates.map((item) =>
      item.id === selectedTemplate.id
        ? { ...item, description, updatedAt: new Date().toISOString() }
        : item
    );
    saveTemplates(next, { upsertTemplateId: selectedTemplate.id });
  };

  const updateTemplateSubmittedTitle = (submittedTitle: string) => {
    if (!selectedTemplate) return;
    const next = templates.map((item) =>
      item.id === selectedTemplate.id
        ? { ...item, submittedTitle, updatedAt: new Date().toISOString() }
        : item
    );
    saveTemplates(next, { upsertTemplateId: selectedTemplate.id });
  };

  const updateTemplateSubmittedBody = (submittedBody: string) => {
    if (!selectedTemplate) return;
    const next = templates.map((item) =>
      item.id === selectedTemplate.id
        ? { ...item, submittedBody, updatedAt: new Date().toISOString() }
        : item
    );
    saveTemplates(next, { upsertTemplateId: selectedTemplate.id });
  };

  const updateTemplateLanguage = (language: 'th' | 'en') => {
    if (!selectedTemplate) return;
    const next = templates.map((item) =>
      item.id === selectedTemplate.id
        ? {
            ...item,
            language,
            englishSnapshot: undefined,
            updatedAt: new Date().toISOString(),
          }
        : item
    );
    saveTemplates(next, { upsertTemplateId: selectedTemplate.id });
    if (language === 'en') {
      const updated = next.find((item) => item.id === selectedTemplate.id);
      if (updated) void runEnglishSnapshotSync(updated.id, updated.updatedAt);
    }
  };

  const deleteTemplate = () => {
    if (!selectedTemplate) return;
    if (!window.confirm(`ยืนยันการลบแบบประเมิน "${selectedTemplate.name}" ?`)) return;
    const next = templates.filter((item) => item.id !== selectedTemplate.id);
    saveTemplates(next, { deleteTemplateId: selectedTemplate.id });
    setSelectedId(next[0]?.id || '');
    setMessage('ลบแบบประเมินแล้ว');
  };

  const updateSelectedTemplate = (updater: (current: EvaEvaluationTemplate) => EvaEvaluationTemplate) => {
    if (!selectedTemplate) return;
    const next = templates.map((item) => (item.id === selectedTemplate.id ? updater(item) : item));
    saveTemplates(next, { upsertTemplateId: selectedTemplate.id });
  };

  const addPrompt = () => {
    if (!selectedTemplate) return;
    const title = newPromptTitle.trim();
    if (newPromptType === 'description') {
      if (!newDescriptionLines.some((l) => l.text.trim())) {
        setMessage('กรุณาพิมพ์เนื้อหาคำอธิบายอย่างน้อยหนึ่งบรรทัด');
        return;
      }
    } else if (!title && newPromptType !== 'text') return;
    const options =
      newPromptType === 'choice' || newPromptType === 'scored_choice' || newPromptType === 'multi_choice'
        ? newPromptOptions.map((line) => line.trim()).filter(Boolean)
        : undefined;
    const ratingSubItems =
      newPromptType === 'rating_1_5'
        ? newPromptRatingSubItems
            .map((item) => {
              const text = item.text.trim();
              if (!text) return null;
              const style = getRatingSubItemNumberStyle(item);
              const next: EvaRatingSubItem = { text };
              if (style !== 'auto') next.numberStyle = style;
              if (style === 'fixed') next.fixedNumberPrefix = item.fixedNumberPrefix ?? '';
              return next;
            })
            .filter((item): item is EvaRatingSubItem => item !== null)
        : undefined;
    const ratingItems = ratingSubItems?.map((item) => item.text);
    if (
      (newPromptType === 'choice' || newPromptType === 'scored_choice' || newPromptType === 'multi_choice') &&
      (!options || options.length < 2)
    ) {
      setMessage('โจทย์แบบตัวเลือกต้องมีอย่างน้อย 2 ข้อ');
      return;
    }
    if (newPromptType === 'scored_choice' && options && !options.includes(newPromptCorrectOption)) {
      setMessage('กรุณาเลือกคำตอบที่ถูกต้อง');
      return;
    }
    if (newPromptType === 'commitment_table') {
      const rows = newCommitmentRows.map((r) => ({
        commitment: r.commitment.trim(),
        byWhenPlaceholder: r.byWhenPlaceholder?.trim() || '',
        howKnowPlaceholder: r.howKnowPlaceholder?.trim() || '',
      }));
      if (!rows.some((r) => r.commitment)) {
        setMessage('โจทย์แบบตารางต้องมีอย่างน้อยหนึ่งแถวที่มีข้อความในคอลัมน์ COMMITMENT');
        return;
      }
    }
    const commitmentHeaders: [string, string, string] | undefined =
      newPromptType === 'commitment_table' ? [...newCommitmentHeaders] : undefined;
    const commitmentRows: EvaCommitmentRow[] | undefined =
      newPromptType === 'commitment_table'
        ? newCommitmentRows.map((r) => ({
            commitment: r.commitment.trim(),
            byWhenPlaceholder: r.byWhenPlaceholder?.trim() || '',
            howKnowPlaceholder: r.howKnowPlaceholder?.trim() || '',
          }))
        : undefined;
    const fillIntroEn = newPromptType === 'fill_sentence' ? newFillIntroEn.trim() : undefined;
    const fillIntroTh = newPromptType === 'fill_sentence' ? newFillIntroTh.trim() : undefined;
    const fillLeadIn = newPromptType === 'fill_sentence' ? newFillLeadIn : undefined;
    const fillBridge = newPromptType === 'fill_sentence' ? newFillBridge : undefined;
    const fillClosing = newPromptType === 'fill_sentence' ? newFillClosing : undefined;

    if (newPromptType === 'description') {
      const lines = newDescriptionLines.map((l) => ({
        text: l.text,
        style: l.style,
      }));
      const nextPrompt: EvaPrompt = {
        id: newEvaBlockId('desc'),
        title: descriptionLinesToTitle(lines),
        type: 'description',
        descriptionLines: lines,
        ...(newDescriptionAlign === 'center' ? { descriptionAlign: 'center' as const } : {}),
      };
      updateSelectedTemplate((item) => ({
        ...item,
        prompts: [...item.prompts, nextPrompt],
        updatedAt: new Date().toISOString(),
      }));
      setNewPromptTitle('');
      setNewPromptType('text');
      setNewPromptOptions(['ตัวเลือก 1', 'ตัวเลือก 2']);
      setNewPromptCorrectOption('ตัวเลือก 1');
      setNewPromptRatingSubItems([]);
      setNewCommitmentHeaders([...EVA_DEFAULT_COMMITMENT_HEADERS]);
      setNewCommitmentRows(defaultEvaCommitmentRows().map((r) => ({ ...r })));
      setNewFillIntroEn(EVA_DEFAULT_FILL_INTRO_EN);
      setNewFillIntroTh(EVA_DEFAULT_FILL_INTRO_TH);
      setNewFillLeadIn(EVA_DEFAULT_FILL_LEAD_IN);
      setNewFillBridge(EVA_DEFAULT_FILL_BRIDGE);
      setNewFillClosing(EVA_DEFAULT_FILL_CLOSING);
      setNewDescriptionLines([{ text: '', style: 'normal' }]);
      setNewDescriptionAlign('left');
      setMessage('เพิ่มคำอธิบายแล้ว');
      return;
    }

    const promptId = newEvaBlockId('prompt');

    const nextPrompt: EvaPrompt = {
      id: promptId,
      title,
      type: newPromptType,
      options,
      correctOption: newPromptType === 'scored_choice' ? newPromptCorrectOption : undefined,
      ratingItems,
      ratingSubItems,
      commitmentHeaders,
      commitmentRows,
      fillIntroEn,
      fillIntroTh,
      fillLeadIn,
      fillBridge,
      fillClosing,
    };
    updateSelectedTemplate((item) => ({
      ...item,
      prompts: [...item.prompts, nextPrompt],
      updatedAt: new Date().toISOString(),
    }));
    setNewPromptTitle('');
    setNewPromptType('text');
    setNewPromptOptions(['ตัวเลือก 1', 'ตัวเลือก 2']);
    setNewPromptCorrectOption('ตัวเลือก 1');
    setNewPromptRatingSubItems([]);
    setNewCommitmentHeaders([...EVA_DEFAULT_COMMITMENT_HEADERS]);
    setNewCommitmentRows(defaultEvaCommitmentRows().map((r) => ({ ...r })));
    setNewFillIntroEn(EVA_DEFAULT_FILL_INTRO_EN);
    setNewFillIntroTh(EVA_DEFAULT_FILL_INTRO_TH);
    setNewFillLeadIn(EVA_DEFAULT_FILL_LEAD_IN);
    setNewFillBridge(EVA_DEFAULT_FILL_BRIDGE);
    setNewFillClosing(EVA_DEFAULT_FILL_CLOSING);
    setMessage('เพิ่มโจทย์แล้ว');
  };

  const updatePromptTitle = (idx: number, value: string) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      prompts[idx] = { ...prompts[idx], title: value };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const setPromptNumberStyle = (idx: number, style: EvaPromptNumberStyle) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const cur = prompts[idx];
      if (cur.type === 'description') return item;
      const next: EvaPrompt = { ...cur };
      delete next.showNumberPrefix;
      if (style === 'auto') {
        delete next.promptNumberStyle;
        delete next.fixedNumberPrefix;
      } else if (style === 'none') {
        next.promptNumberStyle = 'none';
        delete next.fixedNumberPrefix;
      } else {
        next.promptNumberStyle = 'fixed';
        if (next.fixedNumberPrefix === undefined) next.fixedNumberPrefix = '';
      }
      prompts[idx] = next;
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptDescriptionLines = (idx: number, lines: EvaDescriptionLine[]) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const cur = prompts[idx];
      if (cur.type !== 'description') return item;
      const next: EvaPrompt = {
        ...cur,
        descriptionLines: lines,
        title: descriptionLinesToTitle(lines),
      };
      delete next.descriptionWeight;
      prompts[idx] = next;
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptDescriptionAlign = (idx: number, align: EvaDescriptionAlign) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const cur = prompts[idx];
      if (cur.type !== 'description') return item;
      const next: EvaPrompt = { ...cur };
      if (align === 'center') next.descriptionAlign = 'center';
      else delete next.descriptionAlign;
      prompts[idx] = next;
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptFixedNumberPrefix = (idx: number, value: string) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const cur = prompts[idx];
      if (cur.type === 'description' || getPromptNumberStyle(cur) !== 'fixed') return item;
      prompts[idx] = { ...cur, fixedNumberPrefix: value };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptType = (idx: number, type: EvaPromptType) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const current = prompts[idx];
      if (type === 'description') {
        const lines =
          current.type === 'description'
            ? getDescriptionLines(current)
            : [{ text: current.title, style: 'normal' as const }];
        const desc: EvaPrompt = {
          id: current.id,
          title: descriptionLinesToTitle(lines),
          type: 'description',
          descriptionLines: lines,
        };
        if (current.type === 'description' && current.descriptionAlign === 'center') {
          desc.descriptionAlign = 'center';
        }
        prompts[idx] = desc;
        return { ...item, prompts, updatedAt: new Date().toISOString() };
      }
      const next: EvaPrompt = {
        id: current.id,
        title: current.title,
        type,
      };
      const numStyle = getPromptNumberStyle(current);
      if (numStyle === 'none') {
        next.promptNumberStyle = 'none';
      } else if (numStyle === 'fixed') {
        next.promptNumberStyle = 'fixed';
        next.fixedNumberPrefix = current.fixedNumberPrefix ?? '';
      }
      if (type === 'choice' || type === 'scored_choice' || type === 'multi_choice') {
        next.options = current.options || ['ตัวเลือก 1', 'ตัวเลือก 2'];
        if (type === 'scored_choice') next.correctOption = current.correctOption || next.options[0] || '';
      }
      if (type === 'rating_1_5') {
        const subItems = getEvaRatingSubItems(current);
        next.ratingSubItems = subItems.map((item) => ({ ...item }));
        next.ratingItems = subItems.map((item) => item.text);
      }
      if (type === 'commitment_table') {
        next.commitmentHeaders = current.commitmentHeaders
          ? [...current.commitmentHeaders]
          : [...EVA_DEFAULT_COMMITMENT_HEADERS];
        next.commitmentRows =
          current.commitmentRows && current.commitmentRows.length > 0
            ? current.commitmentRows.map((r) => ({ ...r }))
            : defaultEvaCommitmentRows();
      }
      if (type === 'fill_sentence') {
        next.fillIntroEn = current.fillIntroEn ?? EVA_DEFAULT_FILL_INTRO_EN;
        next.fillIntroTh = current.fillIntroTh ?? EVA_DEFAULT_FILL_INTRO_TH;
        next.fillLeadIn = current.fillLeadIn ?? EVA_DEFAULT_FILL_LEAD_IN;
        next.fillBridge = current.fillBridge ?? EVA_DEFAULT_FILL_BRIDGE;
        next.fillClosing = current.fillClosing ?? EVA_DEFAULT_FILL_CLOSING;
      }
      prompts[idx] = next;
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptOptionItem = (idx: number, optionIdx: number, value: string) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const options = [...(prompts[idx].options || [''])];
      if (isOtherOption(options[optionIdx]) && value.trim() === '') {
        options.splice(optionIdx, 1);
      } else {
        options[optionIdx] = isOtherOption(options[optionIdx]) ? buildOtherOptionValue(value) : value;
      }
      const current = prompts[idx];
      const nextPrompt: EvaPrompt = { ...current, options };
      if (current.type === 'scored_choice') {
        if ((current.correctOption || '') === (current.options || [])[optionIdx]) {
          nextPrompt.correctOption = options[optionIdx] || '';
        } else if (!options.includes(current.correctOption || '')) {
          nextPrompt.correctOption = options[0] || '';
        }
      }
      prompts[idx] = nextPrompt;
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const addPromptOptionItem = (idx: number) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const options = [...(prompts[idx].options || [])];
      prompts[idx] = { ...prompts[idx], options: [...options, `ตัวเลือก ${options.length + 1}`] };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const removePromptOptionItem = (idx: number, optionIdx: number) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const options = [...(prompts[idx].options || [])].filter((_, i) => i !== optionIdx);
      const current = prompts[idx];
      const nextPrompt: EvaPrompt = { ...current, options };
      if (current.type === 'scored_choice' && !options.includes(current.correctOption || '')) {
        nextPrompt.correctOption = options[0] || '';
      }
      prompts[idx] = nextPrompt;
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const addOtherOptionItem = (idx: number) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const options = [...(prompts[idx].options || [])];
      if (!options.some((opt) => isOtherOption(opt))) {
        prompts[idx] = { ...prompts[idx], options: [...options, buildOtherOptionValue('Other:')] };
      }
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptCorrectOption = (idx: number, value: string) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const p = prompts[idx];
      if (p.type !== 'scored_choice') return item;
      prompts[idx] = { ...p, correctOption: value };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptRatingSubItemText = (idx: number, itemIdx: number, value: string) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const subItems = [...getEvaRatingSubItems(prompts[idx])];
      if (!subItems[itemIdx]) return item;
      subItems[itemIdx] = { ...subItems[itemIdx], text: value };
      prompts[idx] = applyRatingSubItems(prompts[idx], subItems);
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const setPromptRatingSubItemNumberStyle = (idx: number, itemIdx: number, style: EvaPromptNumberStyle) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const subItems = [...getEvaRatingSubItems(prompts[idx])];
      if (!subItems[itemIdx]) return item;
      const next: EvaRatingSubItem = { ...subItems[itemIdx] };
      if (style === 'auto') {
        delete next.numberStyle;
        delete next.fixedNumberPrefix;
      } else if (style === 'none') {
        next.numberStyle = 'none';
        delete next.fixedNumberPrefix;
      } else {
        next.numberStyle = 'fixed';
        if (next.fixedNumberPrefix === undefined) next.fixedNumberPrefix = '';
      }
      subItems[itemIdx] = next;
      prompts[idx] = applyRatingSubItems(prompts[idx], subItems);
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptRatingSubItemFixedPrefix = (idx: number, itemIdx: number, value: string) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const subItems = [...getEvaRatingSubItems(prompts[idx])];
      if (!subItems[itemIdx]) return item;
      subItems[itemIdx] = { ...subItems[itemIdx], fixedNumberPrefix: value };
      prompts[idx] = applyRatingSubItems(prompts[idx], subItems);
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const addPromptRatingItem = (idx: number) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const subItems = [...getEvaRatingSubItems(prompts[idx])];
      subItems.push({ text: `คำถาม ${subItems.length + 1}` });
      prompts[idx] = applyRatingSubItems(prompts[idx], subItems);
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const removePromptRatingItem = (idx: number, itemIdx: number) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const subItems = getEvaRatingSubItems(prompts[idx]).filter((_, i) => i !== itemIdx);
      prompts[idx] = applyRatingSubItems(prompts[idx], subItems);
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptCommitmentHeader = (idx: number, col: 0 | 1 | 2, value: string) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const p = prompts[idx];
      if (p.type !== 'commitment_table') return item;
      const h = [...(p.commitmentHeaders ?? [...EVA_DEFAULT_COMMITMENT_HEADERS])] as [string, string, string];
      h[col] = value;
      prompts[idx] = { ...p, commitmentHeaders: h };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptCommitmentRow = (pIdx: number, rowIdx: number, field: keyof EvaCommitmentRow, value: string) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const p = prompts[pIdx];
      if (p.type !== 'commitment_table') return item;
      const rows = [...(p.commitmentRows ?? defaultEvaCommitmentRows())];
      const row = { ...rows[rowIdx], [field]: value };
      rows[rowIdx] = row;
      prompts[pIdx] = { ...p, commitmentRows: rows };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const addPromptCommitmentRow = (pIdx: number) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const p = prompts[pIdx];
      if (p.type !== 'commitment_table') return item;
      const rows = [...(p.commitmentRows ?? defaultEvaCommitmentRows())];
      rows.push({ commitment: '', byWhenPlaceholder: '', howKnowPlaceholder: '' });
      prompts[pIdx] = { ...p, commitmentRows: rows };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const removePromptCommitmentRow = (pIdx: number, rowIdx: number) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const p = prompts[pIdx];
      if (p.type !== 'commitment_table') return item;
      const rows = [...(p.commitmentRows ?? [])].filter((_, i) => i !== rowIdx);
      prompts[pIdx] = { ...p, commitmentRows: rows.length > 0 ? rows : defaultEvaCommitmentRows() };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const updatePromptFillField = (
    pIdx: number,
    key: 'fillIntroEn' | 'fillIntroTh' | 'fillLeadIn' | 'fillBridge' | 'fillClosing',
    value: string
  ) =>
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const p = prompts[pIdx];
      if (p.type !== 'fill_sentence') return item;
      prompts[pIdx] = { ...p, [key]: value };
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });

  const removePrompt = (idx: number) =>
    updateSelectedTemplate((item) => ({
      ...item,
      prompts: item.prompts.filter((_, i) => i !== idx),
      updatedAt: new Date().toISOString(),
    }));

  const insertPromptAt = (insertIndex: number, prompt: EvaPrompt) => {
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const i = Math.max(0, Math.min(insertIndex, prompts.length));
      prompts.splice(i, 0, prompt);
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });
    setMessage('แทรกรายการแล้ว');
  };

  const movePrompt = (idx: number, delta: -1 | 1) => {
    updateSelectedTemplate((item) => {
      const prompts = [...item.prompts];
      const j = idx + delta;
      if (j < 0 || j >= prompts.length) return item;
      const tmp = prompts[idx];
      prompts[idx] = prompts[j];
      prompts[j] = tmp;
      return { ...item, prompts, updatedAt: new Date().toISOString() };
    });
  };

  const isDateInRange = (isoDate: string) => {
    if (!isoDate) return true;
    const value = new Date(isoDate);
    if (Number.isNaN(value.getTime())) return true;
    if (exportDateFrom) {
      const from = new Date(`${exportDateFrom}T00:00:00`);
      if (value < from) return false;
    }
    if (exportDateTo) {
      const to = new Date(`${exportDateTo}T23:59:59.999`);
      if (value > to) return false;
    }
    return true;
  };

  const sanitizeFileName = (name: string) =>
    name.replace(/[<>:"/\\|?*\u0000-\u001F]/g, '').trim().slice(0, 80) || 'แบบประเมิน';

  /** PostgREST: ค่าที่มี () ช่องว่าง ฯลฯ ต้องหุ้มด้วย "..." ไม่งั้น .or() จะ parse พลาดแล้วได้ผลว่าง */
  const quotePostgrestFilterValue = (value: string) => `"${String(value).replace(/"/g, '""')}"`;

  const downloadTemplateResponses = async (template: EvaEvaluationTemplate) => {
    setExportingTemplateId(template.id);
    setMessage(null);
    const localRaw = typeof window !== 'undefined' ? localStorage.getItem(RESPONSE_STORAGE_KEY) : null;
    const localRows = (() => {
      if (!localRaw) return [];
      try {
        const parsed = JSON.parse(localRaw) as Array<{
          templateId?: string;
          templateName?: string;
          answers?: EvaExportAnswer[];
          createdAt?: string;
        }>;
        return Array.isArray(parsed)
          ? parsed.filter((r) => r.templateId === template.id || r.templateName === template.name)
          : [];
      } catch {
        return [];
      }
    })();

    let remoteRows: Array<{ created_at?: string; answers_json?: EvaExportAnswer[] }> = [];
    if (isSupabaseConfigured) {
      const idFilter = quotePostgrestFilterValue(template.id);
      const nameFilter = quotePostgrestFilterValue(template.name);
      const { data, error } = await supabase
        .from('eva_editor_responses')
        .select('created_at, answers_json')
        .or(`template_id.eq.${idFilter},template_name.eq.${nameFilter}`)
        .order('created_at', { ascending: false });
      if (error) {
        setSyncError(`โหลดคำตอบจาก Supabase ไม่สำเร็จ: ${error.message}`);
      } else {
        remoteRows = (data || []) as typeof remoteRows;
      }
    }

    const normalized = [
      ...remoteRows.map((row) => ({
        createdAt: row.created_at || '',
        answers: Array.isArray(row.answers_json) ? row.answers_json : [],
      })),
      ...localRows.map((row) => ({
        createdAt: row.createdAt || '',
        answers: Array.isArray(row.answers) ? row.answers : [],
      })),
    ];

    const deduped = Array.from(
      new Map(
        normalized.map((entry) => {
          const key = `${entry.createdAt}::${JSON.stringify(entry.answers)}`;
          return [key, entry];
        })
      ).values()
    ).filter((entry) => isDateInRange(entry.createdAt));

    if (deduped.length === 0) {
      setMessage('ยังไม่มีคำตอบสำหรับแบบประเมินนี้');
      setExportingTemplateId(null);
      return;
    }

    const dateSuffix =
      exportDateFrom || exportDateTo
        ? `_${exportDateFrom || 'ต้นช่วง'}-${exportDateTo || 'ปลายช่วง'}`
        : '';
    const fileName = `ผลประเมิน_${sanitizeFileName(template.name)}${dateSuffix}.xlsx`;

    try {
      if (isThaiBeverageCanLimitedEvaTemplate(template)) {
        await downloadThaiBeverageCanEvaStyledExcel(template, deduped, fileName);
        setMessage(`ดาวน์โหลด Excel เรทติ้งรายคนแล้ว (${deduped.length} คน)`);
      } else {
        const sheetRows = buildEvaExportSheetRows(deduped, (createdAt) => createdAt || '-');
        const ws = XLSX.utils.json_to_sheet(sheetRows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'ผลคำตอบ');
        XLSX.writeFile(wb, fileName);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'ดาวน์โหลด Excel ไม่สำเร็จ');
    } finally {
      setExportingTemplateId(null);
    }
  };

  if (!isAdmin) {
    return (
      <div className="md-page px-6 py-10">
        <div className="max-w-3xl mx-auto rounded-2xl border border-red-300 bg-red-50 p-6">
          <h1 className="text-2xl font-bold text-red-700">Eva editor</h1>
          <p className="text-red-800 mt-3">หน้านี้สำหรับผู้ดูแลระบบเท่านั้น กรุณาเข้าสู่ระบบแอดมินก่อนใช้งาน</p>
          <Link to="/admin/login" className="inline-block mt-5 rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black hover:bg-yellow-300 transition-colors">
            ไปหน้า Admin Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="md-page">
      <header className="border-b border-[#D6D4CC] px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl md:text-2xl font-bold text-yellow-800">Eva editor</h1>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex rounded-xl border border-gray-200 bg-white p-1">
              <button
                type="button"
                onClick={() => {
                  setMessage(null);
                  setPageMode('templates');
                }}
                className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                  pageMode === 'templates'
                    ? 'bg-yellow-400/25 text-yellow-900'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                แก้ไขแบบประเมิน
              </button>
              <button
                type="button"
                onClick={() => {
                  setMessage(null);
                  setPageMode('dashboard');
                  void refreshDashboardEditorState();
                }}
                className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                  pageMode === 'dashboard'
                    ? 'bg-yellow-400/25 text-yellow-900'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                แก้ไข Dashboard
              </button>
            </div>
            <Link to="/admin" className="text-sm text-gray-700 hover:text-gray-900">
              กลับหน้าแอดมิน
            </Link>
          </div>
        </div>
      </header>

      {pageMode === 'dashboard' ? (
        <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
          <p className="text-sm text-gray-600 leading-relaxed">
            ตั้งค่าได้หลาย Dashboard — แยกลิงก์ด้วย <span className="font-mono text-gray-700">?dash=id</span> บันทึกใน
            Supabase (พร้อม cache ในเครื่อง)
          </p>

          <section className="rounded-2xl border border-[#D6D4CC] bg-white p-5 space-y-4">
            <h2 className="font-semibold text-yellow-900">เลือก / จัดการ Dashboard</h2>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 items-stretch sm:items-end">
              <div className="flex-1 min-w-[180px]">
                <label className="text-sm text-gray-600">เลือก Dashboard ที่จะแก้ไข</label>
                <select
                  value={selectedDashId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const inst = dashStore.dashboards.find((d) => d.id === id);
                    if (!inst) return;
                    setSelectedDashId(id);
                    setDraftDashboard({ ...inst });
                  }}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                >
                  {dashStore.dashboards.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.id === selectedDashId
                        ? draftDashboard.label.trim() || draftDashboard.dashboardTitle || d.id
                        : (d.label || '').trim() || d.dashboardTitle || d.id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void addDashboardSlot()}
                  className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100"
                >
                  + สร้าง Dashboard ใหม่
                </button>
                <button
                  type="button"
                  disabled={dashStore.dashboards.length <= 1}
                  onClick={() => void deleteSelectedDashboard()}
                  className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-100 disabled:opacity-40 disabled:pointer-events-none"
                >
                  ลบที่เลือก
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600">ชื่อภายใน (แสดงในรายการ editor)</label>
              <input
                value={draftDashboard.label}
                onChange={(e) => setDraftDashboard((c) => ({ ...c, label: e.target.value }))}
                placeholder="เช่น Dashboard การอบรม A"
                className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
              />
              <p className="mt-1 text-[11px] text-gray-500">
                ชื่อในรายการเลือกด้านบนและหัวข้อลิงก์ด้านล่างใช้ค่านี้เดียวกัน (บันทึกแล้ว sync ไป Supabase)
              </p>
            </div>
            {selectedDashId && draftDashboard.id === selectedDashId && (
              <div className="rounded-xl border border-yellow-400/25 bg-yellow-50 p-3 space-y-2">
                <p className="text-xs font-medium text-gray-600">ลิงก์ของ Dashboard นี้ (เปิดแท็บใหม่)</p>
                <p className="text-sm font-semibold text-yellow-900">
                  {draftDashboard.label.trim() || '(ตั้งชื่อภายในก่อนหรือกรอกที่ช่องด้านบน)'}
                </p>
                <div className="flex gap-2 items-stretch">
                  <input
                    readOnly
                    value={`${typeof window !== 'undefined' ? window.location.origin : ''}/evaluation/dashboard?dash=${draftDashboard.id}`}
                    onFocus={(e) => e.currentTarget.select()}
                    className="flex-1 min-w-0 rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-xs text-gray-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const url = `${window.location.origin}/evaluation/dashboard?dash=${draftDashboard.id}`;
                      try {
                        await navigator.clipboard.writeText(url);
                        setMessage('คัดลอกลิงก์ Dashboard แล้ว');
                      } catch {
                        setMessage('คัดลอกลิงก์ไม่สำเร็จ');
                      }
                    }}
                    className="shrink-0 rounded-lg bg-yellow-400 px-3 py-2 text-xs font-bold text-black hover:bg-yellow-300"
                  >
                    คัดลอก
                  </button>
                </div>
                <p className="text-[11px] text-gray-500 font-mono break-all">
                  ?dash={draftDashboard.id}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`/evaluation/dashboard?dash=${draftDashboard.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-lg border border-gray-200 bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-900 hover:bg-gray-100"
                  >
                    ไปที่ หน้า Dashboard ของแบบประเมินนี้
                  </a>
                </div>
              </div>
            )}
            <p className="text-xs text-gray-500">
              <span className="text-gray-600">dash id (พารามิเตอร์ </span>
              <span className="font-mono text-gray-600">?dash=</span>
              <span className="text-gray-600">): </span>
              <span className="font-mono text-gray-700 break-all">{draftDashboard.id}</span>
            </p>
          </section>

          <section className="rounded-2xl border border-[#D6D4CC] bg-white p-5 space-y-4">
            <h2 className="font-semibold text-yellow-900">ข้อความหน้า Login Dashboard</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-600">หัวข้อ (Title)</label>
                <input
                  value={draftDashboard.loginTitle}
                  onChange={(e) => setDraftDashboard((c) => ({ ...c, loginTitle: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">ข้อความใต้หัวข้อ</label>
                <textarea
                  value={draftDashboard.loginSubtitle}
                  onChange={(e) => setDraftDashboard((c) => ({ ...c, loginSubtitle: e.target.value }))}
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 resize-y"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">ข้อความหมายเหตุด้านบนแบบฟอร์ม (ปล่อยว่างได้)</label>
                <textarea
                  value={draftDashboard.loginNote}
                  onChange={(e) => setDraftDashboard((c) => ({ ...c, loginNote: e.target.value }))}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 resize-y"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-600">ป้ายกำกับช่อง Username</label>
                  <input
                    value={draftDashboard.usernameLabel}
                    onChange={(e) => setDraftDashboard((c) => ({ ...c, usernameLabel: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600">ป้ายกำกับช่อง Password</label>
                  <input
                    value={draftDashboard.passwordLabel}
                    onChange={(e) => setDraftDashboard((c) => ({ ...c, passwordLabel: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-600">ข้อความปุ่มเข้าระบบ</label>
                  <input
                    value={draftDashboard.loginButtonText}
                    onChange={(e) => setDraftDashboard((c) => ({ ...c, loginButtonText: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600">ข้อความเมื่อผิดรหัส</label>
                  <input
                    value={draftDashboard.loginErrorMessage}
                    onChange={(e) => setDraftDashboard((c) => ({ ...c, loginErrorMessage: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#D6D4CC] bg-white p-5 space-y-4">
            <h2 className="font-semibold text-yellow-900">รหัสเข้าสู่ Dashboard</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-600">Username</label>
                <input
                  value={draftDashboard.username}
                  onChange={(e) => setDraftDashboard((c) => ({ ...c, username: e.target.value }))}
                  autoComplete="off"
                  className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Password</label>
                <div className="mt-1 flex gap-2">
                  <input
                    type={dashShowPw ? 'text' : 'password'}
                    value={draftDashboard.password}
                    onChange={(e) => setDraftDashboard((c) => ({ ...c, password: e.target.value }))}
                    autoComplete="new-password"
                    className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setDashShowPw((v) => !v)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 whitespace-nowrap"
                  >
                    {dashShowPw ? 'ซ่อน' : 'แสดง'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#D6D4CC] bg-white p-5 space-y-4">
            <h2 className="font-semibold text-yellow-900">หน้ารายการ Dashboard</h2>
            <div>
              <label className="text-sm text-gray-600">หัวข้อแถบบนเมื่อเข้าระบบแล้ว</label>
              <input
                value={draftDashboard.dashboardTitle}
                onChange={(e) => setDraftDashboard((c) => ({ ...c, dashboardTitle: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[#D6D4CC] bg-white p-5 space-y-4">
            <h2 className="font-semibold text-yellow-900">แบบประเมินที่แสดงบน Dashboard</h2>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={restrictDashboardList}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setDraftDashboard((c) => ({
                    ...c,
                    visibleTemplateIds: checked ? templates.map((t) => t.id) : null,
                  }));
                }}
                className="mt-1 shrink-0"
              />
              <span className="text-sm text-gray-700 leading-relaxed">
                จำกัดเฉพาะแบบประเมินที่เลือก (ถ้าไม่เลือกกล่องนี้ จะ<strong>แสดงแบบประเมินทั้งหมด</strong>ที่มีในระบบบน Dashboard)
              </span>
            </label>
            {restrictDashboardList && (
              <div className="rounded-lg border border-[#D6D4CC] bg-gray-50 p-3 max-h-64 overflow-y-auto space-y-2">
                {templates.length === 0 ? (
                  <p className="text-sm text-gray-500">ยังไม่มีแบบประเมิน ให้ไปที่แท็บ &quot;แก้ไขแบบประเมิน&quot; เพื่อสร้างก่อน</p>
                ) : (
                  templates.map((item) => {
                    const ids = draftDashboard.visibleTemplateIds ?? [];
                    const checked = ids.includes(item.id);
                    return (
                      <label key={item.id} className="flex items-start gap-2 cursor-pointer py-1">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(ev) => {
                            const next = ev.target.checked
                              ? [...new Set([...ids, item.id])]
                              : ids.filter((id) => id !== item.id);
                            setDraftDashboard((c) => ({ ...c, visibleTemplateIds: next }));
                          }}
                          className="mt-1 shrink-0"
                        />
                        <span className="text-sm text-gray-800 leading-snug">{item.name}</span>
                      </label>
                    );
                  })
                )}
              </div>
            )}
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                void persistDashboardConfig();
              }}
              className="rounded-xl bg-yellow-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-yellow-300 transition-colors"
            >
              บันทึกการตั้งค่า Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                void refreshDashboardEditorState();
                setMessage('โหลดค่าล่าสุดจากระบบแล้ว');
              }}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-800 hover:bg-gray-100 transition-colors"
            >
              โหลดค่าที่บันทึกไว้
            </button>
          </div>
          {message && <p className="text-sm text-emerald-800">{message}</p>}
          {syncError && <p className="text-sm text-amber-800">{syncError}</p>}
        </main>
      ) : (
      <main className="max-w-7xl mx-auto px-6 py-8 grid lg:grid-cols-[320px_minmax(0,1fr)] gap-6">
        <section className="rounded-2xl border border-[#D6D4CC] bg-white p-4 h-fit">
          <h2 className="font-semibold text-gray-800 mb-3">รายการแบบประเมิน</h2>
          <div className="mb-3 rounded-lg border border-[#D6D4CC] bg-white p-3 space-y-2">
            <p className="text-xs text-gray-600">กรองช่วงวันที่ก่อนดาวน์โหลด Excel</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={exportDateFrom}
                onChange={(e) => setExportDateFrom(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs"
              />
              <input
                type="date"
                value={exportDateTo}
                onChange={(e) => setExportDateTo(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setExportDateFrom('');
                setExportDateTo('');
              }}
              className="text-xs text-gray-700 underline underline-offset-2 hover:text-gray-900"
            >
              ล้างช่วงวันที่
            </button>
          </div>
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {templates.map((item) => (
              <div
                key={item.id}
                className={`rounded-lg border px-3 py-2 transition-colors ${
                  selectedId === item.id
                    ? 'border-yellow-500 bg-yellow-50 text-yellow-800'
                    : 'border-[#D6D4CC] bg-white text-gray-800'
                }`}
              >
                <button type="button" onClick={() => setSelectedId(item.id)} className="w-full text-left">
                  <p className="font-medium truncate">{item.name}</p>
                  <p className="text-xs text-gray-600 mt-1">{item.prompts.length} รายการ</p>
                </button>
                <p className="mt-1.5 text-[10px] leading-snug text-gray-500 break-all font-mono" title={buildPublicPath(item.id)}>
                  {buildPublicPath(item.id)}
                </p>
                <a
                  href={buildPublicPath(item.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-xs text-yellow-800 hover:text-yellow-900 underline underline-offset-2"
                >
                  เปิดลิงก์
                </a>
                <button
                  type="button"
                  onClick={() => downloadTemplateResponses(item)}
                  disabled={exportingTemplateId === item.id}
                  className="mt-2 ml-3 inline-block text-xs rounded-md bg-emerald-50 border border-emerald-300 px-2.5 py-1.5 text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                >
                  {exportingTemplateId === item.id ? 'กำลังสร้างไฟล์...' : 'Download Excel'}
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            <input
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              placeholder="ชื่อแบบประเมินใหม่"
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
            />
            <button
              type="button"
              onClick={addTemplate}
              className="w-full rounded-lg bg-yellow-400 px-3 py-2 text-sm font-semibold text-black hover:bg-yellow-300 transition-colors"
            >
              เพิ่มแบบประเมิน
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[#D6D4CC] bg-white p-5">
          {!selectedTemplate ? (
            <p className="text-gray-600">ยังไม่มีแบบประเมิน กรุณาเพิ่มรายการใหม่</p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[220px]">
                  <label className="text-sm text-gray-600">Heading แบบประเมิน (ไม่บังคับ)</label>
                  <input
                    value={selectedTemplate.heading || ''}
                    onChange={(e) => updateTemplateHeading(e.target.value)}
                    placeholder="หัวข้อใหญ่บนฟอร์มผู้ตอบ — ใส่ก่อนชื่อแบบประเมินได้"
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-900"
                  />
                  <label className="text-sm text-gray-600 mt-3 block">ชื่อแบบประเมิน</label>
                  <input
                    value={selectedTemplate.name}
                    onChange={(e) => updateTemplateName(e.target.value)}
                    onBlur={syncTemplateLinkFromName}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-900"
                  />
                  <label className="text-sm text-gray-600 mt-3 block">คำอธิบายใต้ชื่อแบบประเมิน</label>
                  <textarea
                    value={selectedTemplate.description || ''}
                    onChange={(e) => updateTemplateDescription(e.target.value)}
                    rows={3}
                    placeholder="เช่น โปรดตอบตามความคิดเห็นจริง ใช้เวลาประมาณ 3-5 นาที"
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 resize-y"
                  />
                  <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-500/5 p-3 space-y-3">
                    <p className="text-sm font-semibold text-emerald-800">ข้อความหลังส่งคำตอบ</p>
                    <p className="text-[11px] text-gray-500">
                      แสดงเมื่อผู้ตอบกดส่งแบบประเมินสำเร็จ — ว่างไว้จะใช้ข้อความเริ่มต้น
                    </p>
                    <div>
                      <label className="text-sm text-gray-600">หัวข้อ</label>
                      <input
                        value={selectedTemplate.submittedTitle || ''}
                        onChange={(e) => updateTemplateSubmittedTitle(e.target.value)}
                        placeholder="ส่งคำตอบเรียบร้อย"
                        className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">รายละเอียด</label>
                      <textarea
                        value={selectedTemplate.submittedBody || ''}
                        onChange={(e) => updateTemplateSubmittedBody(e.target.value)}
                        rows={2}
                        placeholder="ขอบคุณสำหรับการทำแบบประเมิน"
                        className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 resize-y"
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm text-gray-600">ภาษาบนฟอร์มผู้ตอบ</p>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-gray-800">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                        <input
                          type="radio"
                          name={`eva-lang-${selectedTemplate.id}`}
                          checked={getEvaFormLanguage(selectedTemplate) === 'th'}
                          onChange={() => updateTemplateLanguage('th')}
                          className="border-gray-300 bg-gray-100 accent-yellow-400"
                        />
                        ไทย
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                        <input
                          type="radio"
                          name={`eva-lang-${selectedTemplate.id}`}
                          checked={getEvaFormLanguage(selectedTemplate) === 'en'}
                          onChange={() => updateTemplateLanguage('en')}
                          className="border-gray-300 bg-gray-100 accent-yellow-400"
                        />
                        English
                      </label>
                    </div>
                    <p className="mt-1 text-[11px] text-gray-500">
                      เลือก English แล้วใช้ลิงก์ผู้ตอบได้เลย — ระบบแปลโจทย์ให้อัตโนมัติ
                    </p>
                    {englishSyncingId === selectedTemplate.id ? (
                      <p className="mt-1 text-[11px] text-yellow-800">กำลังแปลเป็นภาษาอังกฤษ...</p>
                    ) : null}
                  </div>
                  <div className="mt-3 rounded-xl border border-yellow-400/25 bg-yellow-400/5 p-3 space-y-2">
                    <p className="text-xs font-semibold text-yellow-900">ลิงก์สำหรับผู้ตอบแบบประเมิน</p>
                    <div className="flex gap-2 items-stretch">
                      <input
                        readOnly
                        value={buildPublicLink(selectedTemplate.id)}
                        onFocus={(e) => e.currentTarget.select()}
                        className="flex-1 min-w-0 rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-xs text-gray-900 font-mono break-all"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(buildPublicLink(selectedTemplate.id));
                            setMessage('คัดลอกลิงก์ผู้ใช้แล้ว');
                          } catch {
                            setMessage('คัดลอกลิงก์ไม่สำเร็จ');
                          }
                        }}
                        className="shrink-0 rounded-lg bg-yellow-400 px-3 py-2 text-xs font-bold text-black hover:bg-yellow-300 transition-colors"
                      >
                        คัดลอก
                      </button>
                    </div>
                    <p className="text-[11px] text-gray-500 break-all">
                      path: <span className="font-mono text-gray-600">{buildPublicPath(selectedTemplate.id)}</span>
                    </p>
                    <a
                      href={buildPublicPath(selectedTemplate.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex text-xs rounded-md bg-gray-100 px-2.5 py-1.5 text-gray-800 hover:bg-gray-100 transition-colors"
                    >
                      เปิดลิงก์ในแท็บใหม่
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={deleteTemplate}
                  className="rounded-lg bg-red-50 border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 transition-colors"
                >
                  ลบแบบประเมิน
                </button>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">
                  โจทย์และคำอธิบาย ({selectedTemplate.prompts.length})
                </h3>
                <div className="space-y-3">
                  {selectedTemplate.prompts.map((prompt, idx) => (
                    <div key={`${selectedTemplate.id}-${prompt.id}`} className="rounded-lg border border-[#D6D4CC] bg-white p-3">
                      <div className="flex items-start gap-2 mb-2">
                        <span className="text-sm text-gray-600 pt-2 w-7 shrink-0 text-right tabular-nums">{idx + 1}.</span>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          {prompt.type === 'description' && (
                            <span className="inline-block rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                              คำอธิบาย
                            </span>
                          )}
                          {prompt.type === 'description' ? (
                            <EvaDescriptionLinesEditor
                              fieldId={`${selectedTemplate.id}-${prompt.id}`}
                              lines={getDescriptionLines(prompt)}
                              align={getDescriptionAlign(prompt)}
                              onLinesChange={(lines) => updatePromptDescriptionLines(idx, lines)}
                              onAlignChange={(a) => updatePromptDescriptionAlign(idx, a)}
                            />
                          ) : (
                            <textarea
                              value={prompt.title}
                              onChange={(e) => updatePromptTitle(idx, e.target.value)}
                              rows={2}
                              placeholder="ข้อความโจทย์ที่ผู้ตอบเห็น"
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 resize-y"
                            />
                          )}
                          {prompt.type !== 'description' && (
                            <div className="space-y-2 text-xs text-gray-600">
                              <p className="font-medium text-gray-700">เลข / ข้อความนำหน้าบนฟอร์มผู้ตอบ</p>
                              <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                                  <input
                                    type="radio"
                                    name={`eva-num-${selectedTemplate.id}-${prompt.id}`}
                                    checked={getPromptNumberStyle(prompt) === 'auto'}
                                    onChange={() => setPromptNumberStyle(idx, 'auto')}
                                    className="border-gray-300 bg-gray-100 accent-yellow-400"
                                  />
                                  อัตโนมัติ (1. 2. …)
                                </label>
                                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                                  <input
                                    type="radio"
                                    name={`eva-num-${selectedTemplate.id}-${prompt.id}`}
                                    checked={getPromptNumberStyle(prompt) === 'none'}
                                    onChange={() => setPromptNumberStyle(idx, 'none')}
                                    className="border-gray-300 bg-gray-100 accent-yellow-400"
                                  />
                                  ไม่มีนำหน้า
                                </label>
                                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                                  <input
                                    type="radio"
                                    name={`eva-num-${selectedTemplate.id}-${prompt.id}`}
                                    checked={getPromptNumberStyle(prompt) === 'fixed'}
                                    onChange={() => setPromptNumberStyle(idx, 'fixed')}
                                    className="border-gray-300 bg-gray-100 accent-yellow-400"
                                  />
                                  กำหนดเอง
                                </label>
                              </div>
                              {getPromptNumberStyle(prompt) === 'fixed' && (
                                <input
                                  type="text"
                                  value={prompt.fixedNumberPrefix ?? ''}
                                  onChange={(e) => updatePromptFixedNumberPrefix(idx, e.target.value)}
                                  placeholder="เช่น Q1. หรือ ข้อ ก. (ใส่ช่องว่างท้ายได้)"
                                  className="w-full max-w-md rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-900 placeholder:text-gray-500"
                                />
                              )}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removePrompt(idx)}
                          className="rounded-lg bg-red-50 border border-red-300 px-2.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors shrink-0"
                        >
                          ลบ
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-2 pl-8 sm:pl-9">
                        <button
                          type="button"
                          onClick={() => insertPromptAt(idx, makeNewTextPrompt())}
                          className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100"
                        >
                          แทรกโจทย์ด้านบน
                        </button>
                        <button
                          type="button"
                          onClick={() => insertPromptAt(idx, makeNewDescriptionPrompt())}
                          className="rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                        >
                          แทรกคำอธิบายด้านบน
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => movePrompt(idx, -1)}
                          className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-800 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          เลื่อนขึ้น
                        </button>
                        <button
                          type="button"
                          disabled={idx >= selectedTemplate.prompts.length - 1}
                          onClick={() => movePrompt(idx, 1)}
                          className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-800 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          เลื่อนลง
                        </button>
                      </div>
                      <div className="space-y-2 pl-6">
                        <select
                          value={prompt.type}
                          onChange={(e) => updatePromptType(idx, e.target.value as EvaPromptType)}
                          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                        >
                          <option value="text">คำตอบแบบข้อความ</option>
                          <option value="choice">คำตอบแบบช้อยส์</option>
                          <option value="scored_choice">ช้อยส์แบบมีคำตอบถูก / คิดคะแนน</option>
                          <option value="multi_choice">คำตอบแบบเลือกได้หลายอัน</option>
                          <option value="rating_1_5">เลือกระดับ 1-5</option>
                          <option value="commitment_table">ตาราง COMMITMENT / BY WHEN / HOW</option>
                          <option value="fill_sentence">เติมช่องว่าง — คำมั่นผู้นำ (ประโยคเดียว)</option>
                          <option value="description">คำอธิบาย (ไม่ต้องตอบ)</option>
                        </select>
                        {prompt.type === 'description' && (
                          <p className="text-xs text-gray-500 leading-relaxed">
                            แสดงเป็นข้อความบนฟอร์มผู้ตอบเท่านั้น (ไม่แสดงคำว่า &quot;คำอธิบาย&quot;) — เลือกสไตล์ต่อบรรทัด: ปกติ / ตัวหนา / ตัวเล็ก
                          </p>
                        )}
                        {prompt.type !== 'description' && (
                          <>
                        {(prompt.type === 'choice' || prompt.type === 'scored_choice' || prompt.type === 'multi_choice') && (
                          <div className="space-y-2">
                            {(prompt.options || []).map((option, optionIdx) => (
                              <div key={`${prompt.id}-option-${optionIdx}`} className="flex items-center gap-2">
                                {prompt.type === 'scored_choice' && (
                                  <label className="inline-flex items-center gap-1.5 text-xs text-emerald-800">
                                    <input
                                      type="radio"
                                      name={`correct-${prompt.id}`}
                                      checked={(prompt.correctOption || '') === option}
                                      onChange={() => updatePromptCorrectOption(idx, option)}
                                      className="accent-emerald-400"
                                    />
                                    ถูก
                                  </label>
                                )}
                                <input
                                  value={isOtherOption(option) ? getOtherOptionLabel(option) : option}
                                  onChange={(e) => updatePromptOptionItem(idx, optionIdx, e.target.value)}
                                  className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                                />
                                <button
                                  type="button"
                                  onClick={() => removePromptOptionItem(idx, optionIdx)}
                                  className="rounded-lg bg-red-50 border border-red-300 px-2.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                                >
                                  ลบ
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => addPromptOptionItem(idx)}
                              className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                            >
                              + เพิ่มตัวเลือก
                            </button>
                            {prompt.type !== 'scored_choice' && (
                              <button
                                type="button"
                                onClick={() => addOtherOptionItem(idx)}
                                className="ml-2 rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
                              >
                                + เพิ่ม Other:
                              </button>
                            )}
                            {prompt.type === 'scored_choice' && (
                              <p className="text-xs text-emerald-800">
                                เลือก radio “ถูก” ด้านหน้าตัวเลือกที่เป็นคำตอบถูก
                              </p>
                            )}
                          </div>
                        )}
                        {prompt.type === 'rating_1_5' && (
                          <div className="space-y-3">
                            <p className="text-xs text-gray-500 leading-relaxed">
                              ข้อย่อย (ไม่บังคับ) — ถ้าไม่เพิ่ม ผู้ตอบจะเห็นแค่ข้อโจทย์หลักกับปุ่ม 1–5
                            </p>
                            {getEvaRatingSubItems(prompt).map((subItem, itemIdx) => (
                              <div
                                key={`${prompt.id}-rating-item-${itemIdx}`}
                                className="space-y-2 rounded-lg border border-[#D6D4CC] bg-gray-50 p-3"
                              >
                                <div className="flex items-start gap-2">
                                  <input
                                    value={subItem.text}
                                    onChange={(e) => updatePromptRatingSubItemText(idx, itemIdx, e.target.value)}
                                    placeholder="ข้อความข้อย่อย"
                                    className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => removePromptRatingItem(idx, itemIdx)}
                                    className="rounded-lg bg-red-50 border border-red-300 px-2.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors shrink-0"
                                  >
                                    ลบ
                                  </button>
                                </div>
                                <EvaNumberStyleControls
                                  groupName={`eva-rating-sub-${selectedTemplate.id}-${prompt.id}-${itemIdx}`}
                                  style={getRatingSubItemNumberStyle(subItem)}
                                  fixedPrefix={subItem.fixedNumberPrefix ?? ''}
                                  onStyleChange={(style) => setPromptRatingSubItemNumberStyle(idx, itemIdx, style)}
                                  onFixedPrefixChange={(value) =>
                                    updatePromptRatingSubItemFixedPrefix(idx, itemIdx, value)
                                  }
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => addPromptRatingItem(idx)}
                              className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                            >
                              + เพิ่มข้อย่อย
                            </button>
                          </div>
                        )}
                        {prompt.type === 'commitment_table' && (
                          <div className="space-y-3 rounded-lg border border-[#D6D4CC] bg-gray-50 p-3">
                            <p className="text-xs text-gray-500">หัวตาราง (3 คอลัมน์)</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {([0, 1, 2] as const).map((col) => (
                                <input
                                  key={col}
                                  value={(prompt.commitmentHeaders ?? EVA_DEFAULT_COMMITMENT_HEADERS)[col]}
                                  onChange={(e) => updatePromptCommitmentHeader(idx, col, e.target.value)}
                                  className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                                />
                              ))}
                            </div>
                            <p className="text-xs text-gray-500">แถว — คอลัมน์ 2–3 ใช้เป็นข้อความตัวอย่าง (placeholder) บนฟอร์มผู้ตอบ</p>
                            {(prompt.commitmentRows ?? defaultEvaCommitmentRows()).map((row, ri) => (
                              <div key={`${prompt.id}-er-${ri}`} className="space-y-2 rounded border border-gray-200 p-2">
                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => removePromptCommitmentRow(idx, ri)}
                                    className="text-xs text-red-700 hover:underline"
                                  >
                                    ลบแถว
                                  </button>
                                </div>
                                <input
                                  value={row.commitment}
                                  onChange={(e) => updatePromptCommitmentRow(idx, ri, 'commitment', e.target.value)}
                                  placeholder="ข้อความ COMMITMENT"
                                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                                />
                                <input
                                  value={row.byWhenPlaceholder || ''}
                                  onChange={(e) =>
                                    updatePromptCommitmentRow(idx, ri, 'byWhenPlaceholder', e.target.value)
                                  }
                                  placeholder="placeholder BY WHEN (เช่น By end of week)"
                                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                                />
                                <input
                                  value={row.howKnowPlaceholder || ''}
                                  onChange={(e) =>
                                    updatePromptCommitmentRow(idx, ri, 'howKnowPlaceholder', e.target.value)
                                  }
                                  placeholder="placeholder HOW I'LL KNOW..."
                                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => addPromptCommitmentRow(idx)}
                              className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800"
                            >
                              + เพิ่มแถว
                            </button>
                          </div>
                        )}
                        {prompt.type === 'fill_sentence' && (
                          <div className="space-y-2 rounded-lg border border-[#D6D4CC] bg-gray-50 p-3">
                            <input
                              value={prompt.fillIntroEn ?? ''}
                              onChange={(e) => updatePromptFillField(idx, 'fillIntroEn', e.target.value)}
                              placeholder="หัวข้อ EN"
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                            />
                            <input
                              value={prompt.fillIntroTh ?? ''}
                              onChange={(e) => updatePromptFillField(idx, 'fillIntroTh', e.target.value)}
                              placeholder="หัวข้อ TH"
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                            />
                            <input
                              value={prompt.fillLeadIn ?? ''}
                              onChange={(e) => updatePromptFillField(idx, 'fillLeadIn', e.target.value)}
                              placeholder="ก่อนช่องว่างแรก (เช่น I commit to )"
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                            />
                            <input
                              value={prompt.fillBridge ?? ''}
                              onChange={(e) => updatePromptFillField(idx, 'fillBridge', e.target.value)}
                              placeholder="ระหว่างช่องว่าง"
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                            />
                            <input
                              value={prompt.fillClosing ?? ''}
                              onChange={(e) => updatePromptFillField(idx, 'fillClosing', e.target.value)}
                              placeholder="หลังช่องว่างที่สอง (เช่น .)"
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                            />
                          </div>
                        )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[#D6D4CC] bg-white p-3">
                <label className="text-sm text-gray-600">เพิ่มโจทย์ใหม่</label>
                <select
                  value={newPromptType}
                  onChange={(e) => setNewPromptType(e.target.value as EvaPromptType)}
                  className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                >
                  <option value="text">คำตอบแบบข้อความ</option>
                  <option value="choice">คำตอบแบบช้อยส์</option>
                  <option value="scored_choice">ช้อยส์แบบมีคำตอบถูก / คิดคะแนน</option>
                  <option value="multi_choice">คำตอบแบบเลือกได้หลายอัน</option>
                  <option value="rating_1_5">เลือกระดับ 1-5</option>
                  <option value="commitment_table">ตาราง COMMITMENT / BY WHEN / HOW</option>
                  <option value="fill_sentence">เติมช่องว่าง — คำมั่นผู้นำ (ประโยคเดียว)</option>
                  <option value="description">คำอธิบาย (ไม่ต้องตอบ)</option>
                </select>
                {newPromptType === 'description' ? (
                  <div className="mt-2">
                    <EvaDescriptionLinesEditor
                      fieldId="new-desc-block"
                      lines={newDescriptionLines}
                      align={newDescriptionAlign}
                      onLinesChange={setNewDescriptionLines}
                      onAlignChange={setNewDescriptionAlign}
                    />
                    <p className="mt-1 text-xs text-gray-500">ไม่บังคับให้ผู้ตอบกรอก — ใช้แบ่งช่วงหรืออธิบายบริบท</p>
                  </div>
                ) : (
                  <textarea
                    value={newPromptTitle}
                    onChange={(e) => setNewPromptTitle(e.target.value)}
                    rows={3}
                    placeholder="พิมพ์โจทย์ที่ต้องการเพิ่ม..."
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 resize-y"
                  />
                )}
                {(newPromptType === 'choice' || newPromptType === 'scored_choice' || newPromptType === 'multi_choice') && (
                  <div className="mt-2 space-y-2">
                    {newPromptOptions.map((option, idx) => (
                      <div key={`new-option-${idx}`} className="flex items-center gap-2">
                        {newPromptType === 'scored_choice' && (
                          <label className="inline-flex items-center gap-1.5 text-xs text-emerald-800">
                            <input
                              type="radio"
                              name="new-scored-correct"
                              checked={newPromptCorrectOption === option}
                              onChange={() => setNewPromptCorrectOption(option)}
                              className="accent-emerald-400"
                            />
                            ถูก
                          </label>
                        )}
                        <input
                          value={isOtherOption(option) ? getOtherOptionLabel(option) : option}
                          onChange={(e) =>
                            setNewPromptOptions((prev) => {
                              const oldOption = prev[idx];
                              const nextOption = isOtherOption(oldOption)
                                ? buildOtherOptionValue(e.target.value)
                                : e.target.value;
                              const next = prev
                                .map((item, i) => {
                                  if (i !== idx) return item;
                                  if (isOtherOption(item) && e.target.value.trim() === '') return '';
                                  return nextOption;
                                })
                                .filter((item) => item !== '');
                              if (newPromptCorrectOption === oldOption) {
                                setNewPromptCorrectOption(nextOption);
                              } else if (!next.includes(newPromptCorrectOption)) {
                                setNewPromptCorrectOption(next[0] || '');
                              }
                              return next;
                            })
                          }
                          className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setNewPromptOptions((prev) => {
                              const next = prev.filter((_, i) => i !== idx);
                              if (!next.includes(newPromptCorrectOption)) {
                                setNewPromptCorrectOption(next[0] || '');
                              }
                              return next;
                            })
                          }
                          className="rounded-lg bg-red-50 border border-red-300 px-2.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                        >
                          ลบ
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setNewPromptOptions((prev) => [...prev, `ตัวเลือก ${prev.length + 1}`])}
                      className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                    >
                      + เพิ่มตัวเลือก
                    </button>
                    {newPromptType !== 'scored_choice' && (
                      <button
                        type="button"
                        onClick={() =>
                          setNewPromptOptions((prev) =>
                            prev.some((item) => isOtherOption(item))
                              ? prev
                              : [...prev, buildOtherOptionValue('Other:')]
                          )
                        }
                        className="ml-2 rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
                      >
                        + เพิ่ม Other:
                      </button>
                    )}
                    {newPromptType === 'scored_choice' && (
                      <p className="text-xs text-emerald-800">
                        เลือก radio “ถูก” ด้านหน้าตัวเลือกที่เป็นคำตอบถูก ระบบจะคิดคะแนนหลังส่ง
                      </p>
                    )}
                  </div>
                )}
                {newPromptType === 'rating_1_5' && (
                  <div className="mt-2 space-y-3">
                    <p className="text-xs text-gray-500 leading-relaxed">
                      ข้อย่อย (ไม่บังคับ) — ถ้าไม่เพิ่ม ผู้ตอบจะเห็นแค่ข้อโจทย์หลักกับปุ่ม 1–5
                    </p>
                    {newPromptRatingSubItems.map((subItem, idx) => (
                      <div key={`new-rating-item-${idx}`} className="space-y-2 rounded-lg border border-[#D6D4CC] bg-gray-50 p-3">
                        <div className="flex items-start gap-2">
                          <input
                            value={subItem.text}
                            onChange={(e) =>
                              setNewPromptRatingSubItems((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, text: e.target.value } : item))
                              )
                            }
                            placeholder="ข้อความข้อย่อย"
                            className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                          />
                          <button
                            type="button"
                            onClick={() => setNewPromptRatingSubItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="rounded-lg bg-red-50 border border-red-300 px-2.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors shrink-0"
                          >
                            ลบ
                          </button>
                        </div>
                        <EvaNumberStyleControls
                          groupName={`eva-new-rating-sub-${idx}`}
                          style={getRatingSubItemNumberStyle(subItem)}
                          fixedPrefix={subItem.fixedNumberPrefix ?? ''}
                          onStyleChange={(style) =>
                            setNewPromptRatingSubItems((prev) =>
                              prev.map((item, i) => {
                                if (i !== idx) return item;
                                const next: EvaRatingSubItem = { ...item };
                                if (style === 'auto') {
                                  delete next.numberStyle;
                                  delete next.fixedNumberPrefix;
                                } else if (style === 'none') {
                                  next.numberStyle = 'none';
                                  delete next.fixedNumberPrefix;
                                } else {
                                  next.numberStyle = 'fixed';
                                  if (next.fixedNumberPrefix === undefined) next.fixedNumberPrefix = '';
                                }
                                return next;
                              })
                            )
                          }
                          onFixedPrefixChange={(value) =>
                            setNewPromptRatingSubItems((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, fixedNumberPrefix: value } : item))
                            )
                          }
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setNewPromptRatingSubItems((prev) => [...prev, { text: `คำถาม ${prev.length + 1}` }])
                      }
                      className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                    >
                      + เพิ่มข้อย่อย
                    </button>
                  </div>
                )}
                {(newPromptType === 'commitment_table' || newPromptType === 'fill_sentence' || newPromptType === 'description') && (
                  <p className="mt-2 text-xs text-gray-500">
                    {newPromptType === 'description'
                      ? 'ช่องด้านบนคือข้อความคำอธิบายที่ผู้ตอบจะเห็น (ไม่มีช่องกรอก)'
                      : 'ช่องชื่อโจทย์ด้านบนคือหัวข้อที่ผู้ตอบเห็นเหนือคำถาม (เช่น ตาราง Accountability)'}
                  </p>
                )}
                {newPromptType === 'commitment_table' && (
                  <div className="mt-2 space-y-3 rounded-lg border border-[#D6D4CC] bg-gray-50 p-3">
                    <button
                      type="button"
                      onClick={() => {
                        setNewCommitmentHeaders([...EVA_DEFAULT_COMMITMENT_HEADERS]);
                        setNewCommitmentRows(defaultEvaCommitmentRows().map((r) => ({ ...r })));
                      }}
                      className="rounded-lg bg-sky-50 border border-sky-300 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                    >
                      ใส่ตัวอย่าง Accountability / Whale Done
                    </button>
                    <p className="text-xs text-gray-500">หัวตาราง (3 คอลัมน์)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {([0, 1, 2] as const).map((col) => (
                        <input
                          key={col}
                          value={newCommitmentHeaders[col]}
                          onChange={(e) =>
                            setNewCommitmentHeaders((prev) => {
                              const n = [...prev] as [string, string, string];
                              n[col] = e.target.value;
                              return n;
                            })
                          }
                          className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs"
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-500">
                      แต่ละแถว: คอลัมน์ 2–3 เป็นข้อความตัวอย่าง (placeholder) บนฟอร์มผู้ตอบ
                    </p>
                    {newCommitmentRows.map((row, ri) => (
                      <div key={`new-ct-${ri}`} className="space-y-1 rounded border border-gray-200 p-2">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setNewCommitmentRows((prev) =>
                                prev.length <= 1 ? prev : prev.filter((_, i) => i !== ri)
                              )
                            }
                            className="text-xs text-red-700 hover:underline"
                          >
                            ลบแถว
                          </button>
                        </div>
                        <input
                          value={row.commitment}
                          onChange={(e) =>
                            setNewCommitmentRows((prev) =>
                              prev.map((r, i) => (i === ri ? { ...r, commitment: e.target.value } : r))
                            )
                          }
                          placeholder="COMMITMENT"
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                        />
                        <input
                          value={row.byWhenPlaceholder || ''}
                          onChange={(e) =>
                            setNewCommitmentRows((prev) =>
                              prev.map((r, i) => (i === ri ? { ...r, byWhenPlaceholder: e.target.value } : r))
                            )
                          }
                          placeholder="placeholder BY WHEN"
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                        />
                        <input
                          value={row.howKnowPlaceholder || ''}
                          onChange={(e) =>
                            setNewCommitmentRows((prev) =>
                              prev.map((r, i) => (i === ri ? { ...r, howKnowPlaceholder: e.target.value } : r))
                            )
                          }
                          placeholder="placeholder HOW I'LL KNOW"
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setNewCommitmentRows((prev) => [
                          ...prev,
                          { commitment: '', byWhenPlaceholder: '', howKnowPlaceholder: '' },
                        ])
                      }
                      className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800"
                    >
                      + เพิ่มแถว
                    </button>
                  </div>
                )}
                {newPromptType === 'fill_sentence' && (
                  <div className="mt-2 space-y-2 rounded-lg border border-[#D6D4CC] bg-gray-50 p-3">
                    <button
                      type="button"
                      onClick={() => {
                        setNewFillIntroEn(EVA_DEFAULT_FILL_INTRO_EN);
                        setNewFillIntroTh(EVA_DEFAULT_FILL_INTRO_TH);
                        setNewFillLeadIn(EVA_DEFAULT_FILL_LEAD_IN);
                        setNewFillBridge(EVA_DEFAULT_FILL_BRIDGE);
                        setNewFillClosing(EVA_DEFAULT_FILL_CLOSING);
                      }}
                      className="rounded-lg bg-sky-50 border border-sky-300 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                    >
                      ใส่ตัวอย่างประโยคคำมั่นผู้นำ
                    </button>
                    <input
                      value={newFillIntroEn}
                      onChange={(e) => setNewFillIntroEn(e.target.value)}
                      placeholder="หัวข้อ EN"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                    />
                    <input
                      value={newFillIntroTh}
                      onChange={(e) => setNewFillIntroTh(e.target.value)}
                      placeholder="หัวข้อ TH"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900"
                    />
                    <input
                      value={newFillLeadIn}
                      onChange={(e) => setNewFillLeadIn(e.target.value)}
                      placeholder="ก่อนช่องว่างแรก"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={newFillBridge}
                      onChange={(e) => setNewFillBridge(e.target.value)}
                      placeholder="ระหว่างช่องว่าง"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={newFillClosing}
                      onChange={(e) => setNewFillClosing(e.target.value)}
                      placeholder="หลังช่องว่างที่สอง"
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={addPrompt}
                  className="mt-2 rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  เพิ่มโจทย์
                </button>
              </div>
            </div>
          )}
          {message && <p className="mt-4 text-sm text-emerald-800">{message}</p>}
          {syncError && <p className="mt-2 text-sm text-amber-800">{syncError}</p>}
        </section>
      </main>
      )}
    </div>
  );
};

export default EvaEditorPage;
