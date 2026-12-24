export type EvaEvaluationTemplate = {
  id: string;
  name: string;
  /** หัวข้อใหญ่บนฟอร์มผู้ตอบ (ใส่ก่อนชื่อแบบประเมินได้ หรือไม่ใส่ก็ได้) */
  heading?: string;
  description?: string;
  /** ข้อความหลังส่งคำตอบ — หัวข้อ (ว่าง = ใช้ค่าเริ่มต้นตามภาษา) */
  submittedTitle?: string;
  /** ข้อความหลังส่งคำตอบ — รายละเอียด (ว่าง = ใช้ค่าเริ่มต้นตามภาษา) */
  submittedBody?: string;
  /** ภาษา UI ของฟอร์มผู้ตอบ — คำถามยังเป็นข้อความที่พิมพ์ใน editor */
  language?: EvaFormLanguage;
  /** แปล EN ไว้ล่วงหน้า (sync กับ updatedAt) */
  englishSnapshot?: EvaEnglishSnapshot;
  prompts: EvaPrompt[];
  updatedAt: string;
};

export type EvaFormLanguage = 'th' | 'en';

/** เนื้อหาภาษาอังกฤษที่แปลไว้ล่วงหน้า — โหลดฟอร์มผู้ตอบได้ทันที */
export type EvaEnglishSnapshot = {
  heading?: string;
  name: string;
  description?: string;
  prompts: EvaPrompt[];
  /** ตรงกับ template.updatedAt ตอนที่แปล */
  syncedAt: string;
};

export type EvaDescriptionWeight = 'normal' | 'bold';
export type EvaDescriptionAlign = 'left' | 'center';
/** สไตล์ต่อบรรทัดในบล็อกคำอธิบาย */
export type EvaDescriptionLineStyle = 'normal' | 'bold' | 'small';

export type EvaDescriptionLine = {
  text: string;
  style: EvaDescriptionLineStyle;
};

export type EvaPromptType =
  | 'text'
  | 'choice'
  | 'scored_choice'
  | 'multi_choice'
  | 'rating_1_5'
  | 'commitment_table'
  | 'fill_sentence'
  /** ข้อความอธิบายระหว่างโจทย์ — ผู้ตอบไม่ต้องกรอก */
  | 'description';

/** แถวในตาราง COMMITMENT / BY WHEN / HOW I'LL KNOW */
export type EvaCommitmentRow = {
  commitment: string;
  /** ข้อความตัวอย่างในช่อง BY WHEN (แสดงเป็น placeholder) */
  byWhenPlaceholder?: string;
  /** ข้อความตัวอย่างในช่อง HOW I'LL KNOW (แสดงเป็น placeholder) */
  howKnowPlaceholder?: string;
};

/** รูปแบบเลข / ข้อความนำหน้าหัวข้อโจทย์บนฟอร์มผู้ตอบ */
export type EvaPromptNumberStyle = 'auto' | 'none' | 'fixed';

/** ข้อย่อยของโจทย์ rating 1-5 */
export type EvaRatingSubItem = {
  text: string;
  numberStyle?: EvaPromptNumberStyle;
  /** เมื่อ numberStyle === 'fixed' */
  fixedNumberPrefix?: string;
};

export type EvaPrompt = {
  id: string;
  title: string;
  type: EvaPromptType;
  /** auto = 1. 2. … ตามลำดับที่แสดง, none = ไม่มี, fixed = ใช้ fixedNumberPrefix ตามที่พิมพ์ */
  promptNumberStyle?: EvaPromptNumberStyle;
  /** เมื่อ promptNumberStyle === 'fixed' */
  fixedNumberPrefix?: string;
  /** @deprecated อ่านแล้วแปลงเป็น promptNumberStyle ใน normalize */
  showNumberPrefix?: boolean;
  options?: string[];
  /** ใช้เมื่อ type === 'scored_choice' */
  correctOption?: string;
  /** @deprecated อ่านผ่าน getEvaRatingSubItems — เก็บซ้ำเพื่อ backward compat */
  ratingItems?: string[];
  ratingSubItems?: EvaRatingSubItem[];
  commitmentHeaders?: [string, string, string];
  commitmentRows?: EvaCommitmentRow[];
  /** บรรทัดนำภาษาอังกฤษ (เช่น ONE SENTENCE — ...) */
  fillIntroEn?: string;
  /** บรรทัดนำภาษาไทย */
  fillIntroTh?: string;
  /** ข้อความก่อนช่องว่างแรก */
  fillLeadIn?: string;
  /** ข้อความระหว่างสองช่องว่าง */
  fillBridge?: string;
  /** ข้อความหลังช่องว่างที่สอง */
  fillClosing?: string;
  /** @deprecated ใช้ descriptionLines แทน — อ่านแล้วแปลงใน getDescriptionLines */
  descriptionWeight?: EvaDescriptionWeight;
  /** จัดตำแหน่งทั้งบล็อก — ใช้เมื่อ type === 'description' */
  descriptionAlign?: EvaDescriptionAlign;
  /** บรรทัดคำอธิบายพร้อมสไตล์ต่อบรรทัด */
  descriptionLines?: EvaDescriptionLine[];
};

function parseDescriptionLineStyle(raw: unknown): EvaDescriptionLineStyle {
  if (raw === 'bold' || raw === 'small') return raw;
  return 'normal';
}

export function descriptionLinesToTitle(lines: EvaDescriptionLine[]): string {
  return lines.map((l) => l.text).join('\n');
}

/** โจทย์ที่ต้องกรอกคำตอบบนฟอร์ม (ไม่มีข้อความโจทย์ = ไม่บังคับ) */
export function isEvaPromptRequiredForAnswer(prompt: EvaPrompt): boolean {
  if (prompt.type === 'description') return false;
  return Boolean(prompt.title?.trim());
}

export type EvaExportAnswer = {
  prompt?: string;
  promptId?: string;
  subPrompt?: string;
  answer?: string;
  promptType?: string;
  correctAnswer?: string;
  isCorrect?: boolean;
};

/** ชื่อคอลัมน์ Excel — โจทย์ให้คะแนนไม่สร้างคอลัมน์รายข้อ */
export function getEvaExportColumnKey(answer: EvaExportAnswer): string | null {
  if (answer.promptType === 'scored_choice') {
    return null;
  }
  if (answer.subPrompt) {
    return `${answer.prompt || '-'} :: ${answer.subPrompt}`;
  }
  return answer.prompt || '-';
}

export function isEvaScoredChoiceCorrect(answer: EvaExportAnswer): boolean {
  if (answer.isCorrect === true) return true;
  if (answer.isCorrect === false) return false;
  if (!answer.correctAnswer) return false;
  return (answer.answer || '').trim() === answer.correctAnswer.trim();
}

/** ค่าในเซลล์ Excel — โจทย์ให้คะแนนส่งออกเป็นคะแนน 1/0 เท่านั้น */
export function getEvaExportCellValue(answer: EvaExportAnswer): string | number {
  if (answer.promptType === 'scored_choice') {
    return isEvaScoredChoiceCorrect(answer) ? 1 : 0;
  }
  return answer.answer || '';
}

export function getEvaExportTotalScoreLabel(answers: EvaExportAnswer[]): string {
  const scored = answers.filter((a) => a.promptType === 'scored_choice');
  if (scored.length === 0) return '';
  const score = scored.filter((a) => isEvaScoredChoiceCorrect(a)).length;
  return `${score}/${scored.length}`;
}

const EVA_NAME_PROMPT = /ชื่อ|นามสกุล|\bname\b/i;
const PTT_SATISFACTION_PROMPT = 'ประเมินความพึงพอใจในการดูงาน';

export function getEvaExportUserName(answers: EvaExportAnswer[]): string {
  const cleaned = (answers[0]?.answer || '').replace(/\s+/g, ' ').trim();
  return cleaned || 'ไม่ระบุชื่อ';
}

function isEvaNamePrompt(prompt?: string): boolean {
  return EVA_NAME_PROMPT.test(prompt || '');
}

/** คีย์คอลัมน์ของแต่ละคำตอบ — ถ้าชื่อโจทย์ซ้ำในชุดเดียวกัน จะแยกคอลัมน์ไม่ให้ทับกัน */
export function getEvaExportColumnKeys(answers: EvaExportAnswer[]): Array<string | null> {
  const baseKeys = answers.map((answer) => getEvaExportColumnKey(answer));
  const counts = new Map<string, number>();
  for (const key of baseKeys) {
    if (!key) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const seen = new Map<string, number>();
  return baseKeys.map((key, idx) => {
    if (!key) return null;
    if ((counts.get(key) || 0) < 2) return key;
    const occurrence = (seen.get(key) || 0) + 1;
    seen.set(key, occurrence);
    const prompt = answers[idx]?.prompt || '';
    if (prompt.includes(PTT_SATISFACTION_PROMPT)) {
      const place = occurrence === 1 ? 'ARV' : occurrence === 2 ? 'Microsoft Thailand' : `ชุดที่ ${occurrence}`;
      return `${place} · ${key}`;
    }
    return `${key} (${occurrence})`;
  });
}

export function buildEvaExportSheetRows(
  entries: Array<{ createdAt: string; answers: EvaExportAnswer[] }>,
  formatDate: (iso: string) => string
): Record<string, string | number>[] {
  if (entries.length === 0) return [];

  const groups = new Map<string, Array<{ createdAt: string; answers: EvaExportAnswer[] }>>();
  entries.forEach((entry, index) => {
    // แบบที่ข้อแรกไม่ใช่ชื่อผู้ตอบ ห้ามยุบหลายคนเป็นแถวเดียวจากข้อความคำตอบ
    const groupKey = isEvaNamePrompt(entry.answers[0]?.prompt)
      ? getEvaExportUserName(entry.answers)
      : `submission:${index}:${entry.createdAt}`;
    const list = groups.get(groupKey) || [];
    groups.set(groupKey, [...list, entry]);
  });

  groups.forEach((subs, userName) => {
    groups.set(
      userName,
      [...subs].sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''))
    );
  });

  const hasScored = entries.some((entry) =>
    entry.answers.some((answer) => answer.promptType === 'scored_choice')
  );

  const maxAttempts = Math.max(...Array.from(groups.values()).map((subs) => subs.length), 1);

  const questionKeys = Array.from(
    new Set(
      entries.flatMap((entry) => getEvaExportColumnKeys(entry.answers).filter((key): key is string => Boolean(key)))
    )
  );

  const sortedUsers = Array.from(groups.entries()).sort((a, b) => {
    const latestA = a[1][a[1].length - 1]?.createdAt || '';
    const latestB = b[1][b[1].length - 1]?.createdAt || '';
    return latestB.localeCompare(latestA);
  });

  return sortedUsers.map(([groupKey, submissions], idx) => {
    const latest = submissions[submissions.length - 1];
    const named = isEvaNamePrompt(latest?.answers[0]?.prompt);
    const row: Record<string, string | number> = {
      ลำดับ: idx + 1,
      ชื่อ: named ? groupKey : `ผู้ตอบ ${idx + 1}`,
    };

    for (let attemptIdx = 0; attemptIdx < maxAttempts; attemptIdx++) {
      const attemptNum = attemptIdx + 1;
      const submission = submissions[attemptIdx];
      row[`ครั้งที่ ${attemptNum} เวลา`] = submission ? formatDate(submission.createdAt) : '';
      if (hasScored) {
        row[`ครั้งที่ ${attemptNum} คะแนน`] = submission
          ? getEvaExportTotalScoreLabel(submission.answers)
          : '';
      }
    }

    questionKeys.forEach((key) => {
      row[key] = '';
    });
    const latestKeys = latest ? getEvaExportColumnKeys(latest.answers) : [];
    latest?.answers.forEach((answer, answerIdx) => {
      const key = latestKeys[answerIdx];
      if (!key) return;
      row[key] = getEvaExportCellValue(answer);
    });

    return row;
  });
}

/** ข้อย่อยของโจทย์ rating 1-5 ที่มีข้อความ — ว่าง = แสดงแค่ข้อโจทย์หลักกับปุ่ม 1–5 */
export function getRatingSubItemNumberStyle(item: EvaRatingSubItem): EvaPromptNumberStyle {
  if (item.numberStyle === 'auto' || item.numberStyle === 'none' || item.numberStyle === 'fixed') {
    return item.numberStyle;
  }
  return 'auto';
}

export function formatEvaRatingSubItemPrefix(item: EvaRatingSubItem, itemIdx: number): string {
  if (!item.text.trim()) return '';
  const style = getRatingSubItemNumberStyle(item);
  if (style === 'none') return '';
  if (style === 'fixed') return item.fixedNumberPrefix ?? '';
  return `${itemIdx + 1}. `;
}

export function getEvaRatingSubItems(prompt: EvaPrompt): EvaRatingSubItem[] {
  if (prompt.type !== 'rating_1_5') return [];
  if (Array.isArray(prompt.ratingSubItems)) {
    const items = prompt.ratingSubItems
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
    if (items.length > 0) return items;
  }
  return (prompt.ratingItems ?? [])
    .map((s) => s.trim())
    .filter(Boolean)
    .map((text) => ({ text }));
}

/** คีย์เก็บคำตอบ rating 1-5 ต่อข้อโจทย์ */
export function getEvaRatingAnswerKeys(prompt: EvaPrompt): string[] {
  const subItems = getEvaRatingSubItems(prompt);
  if (subItems.length > 0) {
    return subItems.map((_, itemIdx) => `${prompt.id}::${itemIdx}`);
  }
  return [`${prompt.id}::0`];
}

/** บรรทัดคำอธิบายที่มีข้อความ — บรรทัดว่างไม่แสดงบนฟอร์ม */
export function getVisibleDescriptionLines(prompt: EvaPrompt): EvaDescriptionLine[] {
  return getDescriptionLines(prompt).filter((l) => l.text.trim().length > 0);
}

/** อ่านบรรทัดคำอธิบาย (รองรับข้อมูลเก่าที่ใช้ title + descriptionWeight) */
export function getDescriptionLines(prompt: EvaPrompt): EvaDescriptionLine[] {
  if (Array.isArray(prompt.descriptionLines) && prompt.descriptionLines.length > 0) {
    return prompt.descriptionLines.map((l) => ({
      text: typeof l.text === 'string' ? l.text : '',
      style: parseDescriptionLineStyle(l.style),
    }));
  }
  const legacyBold = prompt.descriptionWeight === 'bold';
  const parts = (prompt.title || '').split('\n');
  if (parts.length === 0) return [{ text: '', style: 'normal' }];
  return parts.map((text) => ({ text, style: legacyBold ? 'bold' : 'normal' }));
}

export function getDescriptionAlign(prompt: EvaPrompt): EvaDescriptionAlign {
  return prompt.descriptionAlign === 'center' ? 'center' : 'left';
}

export function evaDescriptionLineClassName(style: EvaDescriptionLineStyle): string {
  if (style === 'bold') return 'font-bold text-base md:text-lg text-gray-950';
  if (style === 'small') return 'font-normal text-sm md:text-base text-gray-800';
  return 'font-normal text-base md:text-lg text-gray-900';
}

/** class คอนเทนเนอร์บล็อกคำอธิบายบนฟอร์มผู้ตอบ */
export function evaDescriptionBlockClassName(prompt: EvaPrompt): string {
  const align = getDescriptionAlign(prompt) === 'center' ? 'text-center' : 'text-left';
  return `space-y-1.5 leading-relaxed ${align}`;
}

/** @deprecated ใช้ getDescriptionLines + evaDescriptionLineClassName */
export function evaDescriptionBodyClassName(prompt: EvaPrompt): string {
  return `${evaDescriptionBlockClassName(prompt)} whitespace-pre-line [overflow-wrap:anywhere]`;
}

export function getPromptNumberStyle(prompt: EvaPrompt): EvaPromptNumberStyle {
  if (
    prompt.promptNumberStyle === 'auto' ||
    prompt.promptNumberStyle === 'none' ||
    prompt.promptNumberStyle === 'fixed'
  ) {
    return prompt.promptNumberStyle;
  }
  if (prompt.showNumberPrefix === false) return 'none';
  return 'auto';
}

export const EVA_DEFAULT_COMMITMENT_HEADERS: [string, string, string] = [
  'COMMITMENT',
  'BY WHEN',
  "HOW I'LL KNOW I DID IT",
];

export function defaultEvaCommitmentRows(): EvaCommitmentRow[] {
  return [
    {
      commitment: "The accountability conversation I've been avoiding:",
      byWhenPlaceholder: '',
      howKnowPlaceholder: '',
    },
    {
      commitment: "The person I'll give a Whale Done to this week:",
      byWhenPlaceholder: 'By end of week',
      howKnowPlaceholder: '',
    },
    {
      commitment: "The one leadership behavior I'll START doing:",
      byWhenPlaceholder: '',
      howKnowPlaceholder: '',
    },
    {
      commitment: "The one leadership behavior I'll STOP doing:",
      byWhenPlaceholder: '',
      howKnowPlaceholder: '',
    },
    {
      commitment: "Something I'll do specifically to understand my team better:",
      byWhenPlaceholder: '',
      howKnowPlaceholder: '',
    },
  ];
}

export const EVA_DEFAULT_FILL_INTRO_EN = 'ONE SENTENCE — MY LEADERSHIP INTENTION GOING FORWARD:';
export const EVA_DEFAULT_FILL_INTRO_TH = 'คำมั่นสัญญาด้านความเป็นผู้นำของฉัน:';
export const EVA_DEFAULT_FILL_LEAD_IN = 'I commit to ';
export const EVA_DEFAULT_FILL_BRIDGE = ' so that my team can ';
export const EVA_DEFAULT_FILL_CLOSING = '.';

export const EVA_TEMPLATE_STORAGE_KEY = 'minddojo.eva-editor.templates.v1';

export function parseEvaFormLanguage(raw: unknown): EvaFormLanguage {
  return raw === 'en' ? 'en' : 'th';
}

export function getEvaFormLanguage(template: Pick<EvaEvaluationTemplate, 'language'> | null | undefined): EvaFormLanguage {
  return parseEvaFormLanguage(template?.language);
}

/** อ่าน prompts_json จาก Supabase — รองรับ array เดิม, { language, prompts }, และ english snapshot */
export function parseEvaPromptsJson(raw: unknown): {
  prompts: EvaPrompt[];
  language: EvaFormLanguage;
  englishSnapshot?: EvaEnglishSnapshot;
  submittedTitle?: string;
  submittedBody?: string;
} {
  if (Array.isArray(raw)) {
    return { prompts: raw as EvaPrompt[], language: 'th' };
  }
  if (raw && typeof raw === 'object') {
    const o = raw as {
      prompts?: unknown;
      language?: unknown;
      english?: unknown;
      submittedTitle?: unknown;
      submittedBody?: unknown;
    };
    if (Array.isArray(o.prompts)) {
      let englishSnapshot: EvaEnglishSnapshot | undefined;
      if (o.english && typeof o.english === 'object') {
        const e = o.english as Partial<EvaEnglishSnapshot>;
        if (Array.isArray(e.prompts) && typeof e.syncedAt === 'string') {
          englishSnapshot = {
            heading: typeof e.heading === 'string' ? e.heading : undefined,
            name: typeof e.name === 'string' ? e.name : '',
            description: typeof e.description === 'string' ? e.description : undefined,
            prompts: e.prompts as EvaPrompt[],
            syncedAt: e.syncedAt,
          };
        }
      }
      return {
        prompts: o.prompts as EvaPrompt[],
        language: parseEvaFormLanguage(o.language),
        englishSnapshot,
        submittedTitle: typeof o.submittedTitle === 'string' ? o.submittedTitle : undefined,
        submittedBody: typeof o.submittedBody === 'string' ? o.submittedBody : undefined,
      };
    }
  }
  return { prompts: [], language: 'th' };
}

export function encodeEvaPromptsJson(template: EvaEvaluationTemplate): unknown {
  const language = parseEvaFormLanguage(template.language);
  const submittedTitle = template.submittedTitle?.trim() || '';
  const submittedBody = template.submittedBody?.trim() || '';
  const hasSubmittedCopy = Boolean(submittedTitle || submittedBody);
  const hasEnglishSnapshot =
    Boolean(template.englishSnapshot) &&
    template.englishSnapshot?.syncedAt === template.updatedAt;

  if (language === 'th' && !hasSubmittedCopy) return template.prompts;

  const payload: Record<string, unknown> = {
    prompts: template.prompts,
  };
  if (language === 'en') payload.language = 'en';
  if (submittedTitle) payload.submittedTitle = submittedTitle;
  if (submittedBody) payload.submittedBody = submittedBody;
  if (hasEnglishSnapshot) {
    payload.english = template.englishSnapshot;
  }
  return payload;
}

export type EvaPublicFormCopy = {
  loading: string;
  loadFailed: string;
  notFoundTitle: string;
  notFoundBody: string;
  backHome: string;
  submittedTitle: string;
  submittedBody: string;
  yourScore: string;
  scoreHint: string;
  formKicker: string;
  pleaseSpecify: string;
  enterPlaceholder: string;
  pleaseAnswer: string;
  pleaseAnswerAll: string;
  saveFailed: string;
  submit: string;
  translating: string;
  rowLabel: (n: number) => string;
  fullSentence: string;
};

const EVA_PUBLIC_FORM_COPY: Record<EvaFormLanguage, EvaPublicFormCopy> = {
  th: {
    loading: 'กำลังโหลดแบบประเมิน...',
    loadFailed: 'โหลดแบบประเมินไม่สำเร็จ กรุณาลองใหม่',
    notFoundTitle: 'ไม่พบแบบประเมิน',
    notFoundBody: 'ลิงก์นี้อาจไม่ถูกต้อง หรือแบบประเมินถูกลบไปแล้ว',
    backHome: 'กลับหน้าหลัก',
    submittedTitle: 'ส่งคำตอบเรียบร้อย',
    submittedBody: 'ขอบคุณสำหรับการทำแบบประเมิน',
    yourScore: 'คะแนนของคุณ',
    scoreHint: 'คิดจากข้อที่เป็นช้อยส์แบบมีคำตอบถูก',
    formKicker: 'แบบประเมิน',
    pleaseSpecify: 'โปรดระบุ...',
    enterPlaceholder: 'ระบุ...',
    pleaseAnswer: 'กรุณาตอบคำถาม',
    pleaseAnswerAll: 'กรุณาตอบคำถามให้ครบทุกข้อ',
    saveFailed: 'บันทึกไม่สำเร็จ กรุณาลองใหม่',
    submit: 'ส่งแบบประเมิน',
    translating: 'กำลังแปลเนื้อหาเป็นภาษาอังกฤษ...',
    rowLabel: (n) => `แถว ${n}`,
    fullSentence: 'ประโยคเต็ม (รวมเทมเพลต)',
  },
  en: {
    loading: 'Loading evaluation...',
    loadFailed: 'Could not load this evaluation. Please try again.',
    notFoundTitle: 'Evaluation not found',
    notFoundBody: 'This link may be invalid, or the evaluation was removed.',
    backHome: 'Back to home',
    submittedTitle: 'Submitted',
    submittedBody: 'Thank you for completing the evaluation.',
    yourScore: 'Your score',
    scoreHint: 'Based on scored multiple-choice items',
    formKicker: 'Evaluation',
    pleaseSpecify: 'Please specify...',
    enterPlaceholder: 'Enter...',
    pleaseAnswer: 'Please answer this question',
    pleaseAnswerAll: 'Please answer all questions',
    saveFailed: 'Could not save. Please try again.',
    submit: 'Submit',
    translating: 'Translating content to English...',
    rowLabel: (n) => `Row ${n}`,
    fullSentence: 'Full sentence',
  },
};

export function getEvaPublicFormCopy(language: EvaFormLanguage | undefined): EvaPublicFormCopy {
  return EVA_PUBLIC_FORM_COPY[parseEvaFormLanguage(language)];
}

/** เดิมใช้ id นี้ — ยังรองรับลิงก์เก่า */
export const LEGACY_DEFAULT_TEMPLATE_ID = 'eva-innoclub-default';

/**
 * สร้าง id ในรูปแบบ eva-{ชื่อแบบประเมิน} อ่านง่ายใน URL
 * เก็บตัวอักษร/ตัวเลข (รวมไทย) ช่องว่างเป็น - ตัดสัญลักษณ์ที่ทำให้ลิงก์รก
 */
export function evaBaseIdFromName(name: string): string {
  const trimmed = name.trim() || 'แบบประเมิน';
  const slug = trimmed
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s_-]+/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
  return `eva-${slug || 'form'}`;
}

export function evaUniqueIdFromName(name: string, existingIds: ReadonlySet<string>): string {
  let id = evaBaseIdFromName(name);
  if (!existingIds.has(id)) return id;
  let n = 2;
  while (existingIds.has(`${id}-${n}`)) n += 1;
  return `${id}-${n}`;
}

export function migrateEvaTemplates(templates: EvaEvaluationTemplate[]): EvaEvaluationTemplate[] {
  return templates.map((t) => {
    const normalizedPrompts = Array.isArray(t.prompts)
      ? t.prompts.map((prompt, idx) => normalizePrompt(prompt, idx))
      : [];
    const language = parseEvaFormLanguage(t.language);
    if (t.id === LEGACY_DEFAULT_TEMPLATE_ID) {
      return {
        ...t,
        id: evaBaseIdFromName(t.name || 'แบบประเมิน InnoClub'),
        heading: typeof t.heading === 'string' ? t.heading : '',
        description: t.description || '',
        language,
        englishSnapshot: t.englishSnapshot,
        prompts: normalizedPrompts,
      };
    }
    return {
      ...t,
      heading: typeof t.heading === 'string' ? t.heading : '',
      description: t.description || '',
      language,
      englishSnapshot: t.englishSnapshot,
      prompts: normalizedPrompts,
    };
  });
}

function parseCommitmentRows(raw: unknown): EvaCommitmentRow[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const rows: EvaCommitmentRow[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Partial<EvaCommitmentRow>;
    const commitment = typeof o.commitment === 'string' ? o.commitment.trim() : '';
    if (!commitment) continue;
    rows.push({
      commitment,
      byWhenPlaceholder: typeof o.byWhenPlaceholder === 'string' ? o.byWhenPlaceholder : '',
      howKnowPlaceholder: typeof o.howKnowPlaceholder === 'string' ? o.howKnowPlaceholder : '',
    });
  }
  return rows.length > 0 ? rows : undefined;
}

function parseRatingSubItems(obj: Partial<EvaPrompt>): EvaRatingSubItem[] {
  if (Array.isArray(obj.ratingSubItems)) {
    const out: EvaRatingSubItem[] = [];
    for (const row of obj.ratingSubItems) {
      if (!row || typeof row !== 'object') continue;
      const r = row as Partial<EvaRatingSubItem>;
      const text = typeof r.text === 'string' ? r.text.trim() : '';
      if (!text) continue;
      const item: EvaRatingSubItem = { text };
      if (r.numberStyle === 'none') item.numberStyle = 'none';
      else if (r.numberStyle === 'fixed') {
        item.numberStyle = 'fixed';
        item.fixedNumberPrefix = typeof r.fixedNumberPrefix === 'string' ? r.fixedNumberPrefix : '';
      } else if (r.numberStyle === 'auto') item.numberStyle = 'auto';
      out.push(item);
    }
    return out;
  }
  if (Array.isArray(obj.ratingItems)) {
    return obj.ratingItems.map((s) => String(s).trim()).filter(Boolean).map((text) => ({ text }));
  }
  return [];
}

function parseCommitmentHeaders(raw: unknown): [string, string, string] | undefined {
  if (!Array.isArray(raw) || raw.length < 3) return undefined;
  const a = String(raw[0] ?? '').trim();
  const b = String(raw[1] ?? '').trim();
  const c = String(raw[2] ?? '').trim();
  if (!a || !b || !c) return undefined;
  return [a, b, c];
}

function normalizePrompt(raw: unknown, idx: number): EvaPrompt {
  if (typeof raw === 'string') {
    return {
      id: `prompt-${idx + 1}`,
      title: raw,
      type: 'text',
    };
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Partial<EvaPrompt>;
    const type: EvaPromptType =
      obj.type === 'choice' ||
      obj.type === 'scored_choice' ||
      obj.type === 'multi_choice' ||
      obj.type === 'rating_1_5' ||
      obj.type === 'text' ||
      obj.type === 'commitment_table' ||
      obj.type === 'fill_sentence' ||
      obj.type === 'description'
        ? obj.type
        : 'text';
    const options =
      type === 'choice' || type === 'scored_choice' || type === 'multi_choice'
        ? (Array.isArray(obj.options) ? obj.options.filter(Boolean) : [])
        : undefined;
    const correctOption =
      type === 'scored_choice' && typeof obj.correctOption === 'string' ? obj.correctOption : undefined;
    const ratingSubItems = type === 'rating_1_5' ? parseRatingSubItems(obj) : undefined;
    const ratingItems =
      ratingSubItems && ratingSubItems.length > 0 ? ratingSubItems.map((item) => item.text) : undefined;
    const commitmentHeaders =
      type === 'commitment_table'
        ? parseCommitmentHeaders(obj.commitmentHeaders) ?? EVA_DEFAULT_COMMITMENT_HEADERS
        : undefined;
    const commitmentRows =
      type === 'commitment_table' ? parseCommitmentRows(obj.commitmentRows) ?? defaultEvaCommitmentRows() : undefined;
    const fillIntroEn = type === 'fill_sentence' && typeof obj.fillIntroEn === 'string' ? obj.fillIntroEn : undefined;
    const fillIntroTh = type === 'fill_sentence' && typeof obj.fillIntroTh === 'string' ? obj.fillIntroTh : undefined;
    const fillLeadIn = type === 'fill_sentence' && typeof obj.fillLeadIn === 'string' ? obj.fillLeadIn : undefined;
    const fillBridge = type === 'fill_sentence' && typeof obj.fillBridge === 'string' ? obj.fillBridge : undefined;
    const fillClosing = type === 'fill_sentence' && typeof obj.fillClosing === 'string' ? obj.fillClosing : undefined;
    if (type === 'description') {
      const descriptionExtra: Partial<Pick<EvaPrompt, 'descriptionAlign' | 'descriptionLines'>> = {};
      if (obj.descriptionAlign === 'center') descriptionExtra.descriptionAlign = 'center';
      const rawLines = obj.descriptionLines;
      if (Array.isArray(rawLines) && rawLines.length > 0) {
        descriptionExtra.descriptionLines = rawLines.map((l) => {
          const row = l as Partial<EvaDescriptionLine>;
          return {
            text: typeof row.text === 'string' ? row.text : '',
            style: parseDescriptionLineStyle(row.style),
          };
        });
      }
      const title =
        descriptionExtra.descriptionLines?.length
          ? descriptionLinesToTitle(descriptionExtra.descriptionLines)
          : typeof obj.title === 'string'
            ? obj.title
            : '';
      if (!descriptionExtra.descriptionLines?.length) {
        const legacyBold = obj.descriptionWeight === 'bold';
        descriptionExtra.descriptionLines = title.split('\n').map((text) => ({
          text,
          style: legacyBold ? ('bold' as const) : ('normal' as const),
        }));
        if (descriptionExtra.descriptionLines.length === 0) {
          descriptionExtra.descriptionLines = [{ text: '', style: 'normal' }];
        }
      }
      return {
        id: obj.id?.trim() || `prompt-${idx + 1}`,
        title,
        type: 'description' as const,
        ...descriptionExtra,
      };
    }
    const numberingExtra: Partial<Pick<EvaPrompt, 'promptNumberStyle' | 'fixedNumberPrefix'>> = (() => {
      const s = obj.promptNumberStyle;
      if (s === 'none') return { promptNumberStyle: 'none' as const };
      if (s === 'fixed')
        return {
          promptNumberStyle: 'fixed' as const,
          fixedNumberPrefix: typeof obj.fixedNumberPrefix === 'string' ? obj.fixedNumberPrefix : '',
        };
      if (s === 'auto') return {};
      if (obj.showNumberPrefix === false) return { promptNumberStyle: 'none' as const };
      return {};
    })();
    return {
      id: obj.id?.trim() || `prompt-${idx + 1}`,
      title: typeof obj.title === 'string' ? obj.title : '',
      type,
      ...numberingExtra,
      options,
      correctOption,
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
  }
  return {
    id: `prompt-${idx + 1}`,
    title: '',
    type: 'text',
  };
}

/** หา template จากพารามิเตอร์ใน URL (รองรับ id เก่า) */
/** โหลดจาก localStorage พร้อม migrate id เก่า (ไม่มีค่าเริ่มต้นแบบ editor) */
export function loadStoredEvaTemplates(): EvaEvaluationTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(EVA_TEMPLATE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EvaEvaluationTemplate[];
    if (!Array.isArray(parsed)) return [];
    const migrated = migrateEvaTemplates(parsed);
    if (parsed.some((t) => t.id === LEGACY_DEFAULT_TEMPLATE_ID)) {
      localStorage.setItem(EVA_TEMPLATE_STORAGE_KEY, JSON.stringify(migrated));
    }
    return migrated;
  } catch {
    return [];
  }
}

export function findEvaTemplateByRouteId(
  list: EvaEvaluationTemplate[],
  templateId: string | undefined
): EvaEvaluationTemplate | null {
  if (!templateId) return null;
  const direct = list.find((item) => item.id === templateId);
  if (direct) return direct;
  if (templateId === LEGACY_DEFAULT_TEMPLATE_ID) {
    const migratedId = evaBaseIdFromName('แบบประเมิน InnoClub');
    return (
      list.find((item) => item.id === migratedId) ||
      list.find((item) => item.name === 'แบบประเมิน InnoClub') ||
      null
    );
  }
  return null;
}

export const THAI_BEVERAGE_CAN_LIMITED_EVA_NAME = 'THAI BEVERAGE CAN LIMITED EVA';
export const THAI_BEVERAGE_CAN_LIMITED_EVA_ID = evaBaseIdFromName(THAI_BEVERAGE_CAN_LIMITED_EVA_NAME);

function tbaRatingItems(texts: string[]): EvaRatingSubItem[] {
  return texts.map((text) => ({ text, numberStyle: 'auto' as const }));
}

function tbaDesc(
  id: string,
  lines: EvaDescriptionLine[],
  align: EvaDescriptionAlign = 'left'
): EvaPrompt {
  return {
    id,
    title: descriptionLinesToTitle(lines),
    type: 'description',
    promptNumberStyle: 'none',
    descriptionAlign: align,
    descriptionLines: lines,
  };
}

function tbaRating(id: string, title: string, items: string[]): EvaPrompt {
  const ratingSubItems = tbaRatingItems(items);
  return {
    id,
    title,
    type: 'rating_1_5',
    promptNumberStyle: 'none',
    ratingSubItems,
    ratingItems: ratingSubItems.map((item) => item.text),
  };
}

/** แบบประเมินทีม Amazing Race — Thai Beverage Can Limited */
export function createThaiBeverageCanLimitedEvaTemplate(
  existingIds: ReadonlySet<string> = new Set()
): EvaEvaluationTemplate {
  const id = existingIds.has(THAI_BEVERAGE_CAN_LIMITED_EVA_ID)
    ? evaUniqueIdFromName(THAI_BEVERAGE_CAN_LIMITED_EVA_NAME, existingIds)
    : THAI_BEVERAGE_CAN_LIMITED_EVA_ID;

  return {
    id,
    name: THAI_BEVERAGE_CAN_LIMITED_EVA_NAME,
    heading: 'Amazing Race · Team Behavior',
    description:
      'สำรวจพฤติกรรมการทำงานร่วมกันของทีมระหว่างกิจกรรม Amazing Race — สื่อสาร สนับสนุนช่วยเหลือ และประสานงานแก้ปัญหาร่วมกัน',
    language: 'th',
    prompts: [
      {
        id: 'tba-name',
        title: 'ชื่อ - นามสกุล',
        type: 'text',
        promptNumberStyle: 'none',
      },
      {
        id: 'tba-team',
        title: 'ทีม / กลุ่ม',
        type: 'text',
        promptNumberStyle: 'none',
      },
      tbaDesc('tba-purpose', [
        { text: 'จุดประสงค์ของแบบประเมิน', style: 'bold' },
        {
          text: 'แบบประเมินนี้จัดทำขึ้นเพื่อสำรวจพฤติกรรมการทำงานร่วมกันของทีมที่เกิดขึ้นระหว่างกิจกรรม Amazing Race ครอบคลุมด้านการสื่อสาร การสนับสนุนช่วยเหลือกัน และการประสานงานเพื่อแก้ไขปัญหาร่วมกัน',
          style: 'normal',
        },
        {
          text: 'ผลการประเมินจะนำไปใช้เพื่อสะท้อนจุดแข็งและค้นหาโอกาสในการพัฒนาการทำงานเป็นทีมให้มีประสิทธิภาพยิ่งขึ้น แบบประเมินนี้ไม่มีคำตอบที่ถูกหรือผิด จึงขอให้ประเมินจากพฤติกรรมที่เกิดขึ้นจริงระหว่างกิจกรรม',
          style: 'normal',
        },
      ]),
      tbaDesc('tba-guide', [
        { text: 'คำแนะนำในการทำแบบประเมิน', style: 'bold' },
        { text: '- อ่านข้อความแต่ละข้อและประเมินจากพฤติกรรมที่เกิดขึ้นจริงภายในทีม', style: 'normal' },
        {
          text: '- ตอบอย่างตรงไปตรงมาและเป็นกลาง โดยใช้ความรู้สึกและสิ่งที่สังเกตเห็นเป็นหลัก',
          style: 'normal',
        },
        {
          text: '- ไม่ควรใช้เวลาคิดกับแต่ละข้อมากเกินไป คำตอบแรกมักสะท้อนประสบการณ์ได้ดีที่สุด',
          style: 'normal',
        },
        {
          text: '- ใช้มาตราส่วน 1–5 และเลือกคะแนนที่ใกล้เคียงกับพฤติกรรมของทีมมากที่สุด',
          style: 'normal',
        },
        {
          text: '- ควรตอบให้ครบทุกข้อ โดยใช้เวลาทำแบบประเมินไม่เกิน 15 นาที',
          style: 'normal',
        },
      ]),
      tbaDesc('tba-scale', [
        { text: 'เกณฑ์การให้คะแนน', style: 'bold' },
        { text: '1 = ไม่ทำเลย', style: 'normal' },
        { text: '2 = ทำน้อย', style: 'normal' },
        { text: '3 = ทำบ้าง', style: 'normal' },
        { text: '4 = ทำบ่อย', style: 'normal' },
        { text: '5 = ทำตลอด', style: 'normal' },
      ]),
      tbaRating('tba-dim-1', 'มิติที่ 1: การสื่อสาร', [
        'กล้าแสดงความคิดเห็นหรือเสนอไอเดียของตนเองต่อทีม',
        'กล้าถามเมื่อไม่เข้าใจโจทย์หรือความคิดเห็นของสมาชิก',
        'รับฟังความคิดเห็นของสมาชิกต่างรุ่นโดยไม่ขัดจังหวะ',
        'อธิบายความคิดของตนเองให้สมาชิกเข้าใจอย่างชัดเจน',
        'ชวนสมาชิกที่ยังไม่ได้พูดให้มีส่วนร่วมในการสนทนา',
      ]),
      tbaRating('tba-dim-2', 'มิติที่ 2: การขอและให้ความช่วยเหลือ', [
        'กล้าบอกทีมเมื่อตนเองพบปัญหาหรือต้องการความช่วยเหลือ',
        'ขอคำแนะนำจากสมาชิกที่มีความรู้หรือประสบการณ์มากกว่า',
        'สังเกตและเสนอตัวช่วยสมาชิกโดยไม่ต้องรอให้ร้องขอ',
        'ถ่ายทอดความรู้หรือแนะนำวิธีทำงานให้สมาชิกที่มีประสบการณ์น้อยกว่า',
        'ร่วมแก้ไขปัญหากับสมาชิกจนสามารถทำภารกิจต่อได้',
      ]),
      tbaRating('tba-dim-3', 'มิติที่ 3: ความร่วมมือและความไว้วางใจ', [
        'เชื่อมั่นและเปิดโอกาสให้สมาชิกแต่ละคนรับผิดชอบหน้าที่ของตนเอง',
        'ยอมรับและนำความคิดเห็นที่แตกต่างมาประกอบการตัดสินใจ',
        'ปฏิบัติตามข้อตกลงและรับผิดชอบงานที่ได้รับมอบหมาย',
        'ร่วมมือกับสมาชิกต่างรุ่นเพื่อให้ทีมบรรลุเป้าหมาย',
        'สนับสนุนการตัดสินใจของทีม แม้ข้อสรุปจะแตกต่างจากความคิดเห็นของตนเอง',
      ]),
      tbaRating('tba-dim-4', 'มิติที่ 4: การประสานงานและแก้ปัญหาร่วมกัน', [
        'ทีมร่วมกันวางแผนก่อนเริ่มลงมือทำภารกิจ',
        'ทีมแบ่งหน้าที่ตามความถนัดของสมาชิกแต่ละคน',
        'สมาชิกแลกเปลี่ยนข้อมูลก่อนตัดสินใจเรื่องสำคัญ',
        'ทีมสามารถปรับแผนเมื่อพบปัญหาหรือสถานการณ์เปลี่ยนแปลง',
        'สมาชิกไว้วางใจและสนับสนุนให้แต่ละคนทำหน้าที่ของตนเอง',
      ]),
    ],
    updatedAt: new Date().toISOString(),
  };
}

export function isThaiBeverageCanLimitedEvaTemplate(
  template: Pick<EvaEvaluationTemplate, 'id' | 'name'> | null | undefined
): boolean {
  if (!template) return false;
  return (
    template.id === THAI_BEVERAGE_CAN_LIMITED_EVA_ID ||
    template.name.trim().toUpperCase() === THAI_BEVERAGE_CAN_LIMITED_EVA_NAME
  );
}

/** เติมช่องชื่อ/ทีมถ้ายังไม่มี — ไม่ทับโจทย์ที่แก้แล้ว */
export function upgradeThaiBeverageCanLimitedEvaTemplate(
  template: EvaEvaluationTemplate
): EvaEvaluationTemplate {
  if (!isThaiBeverageCanLimitedEvaTemplate(template)) return template;
  const hasName = template.prompts.some(
    (p) => p.type === 'text' && /ชื่อ/.test(p.title || '')
  );
  if (hasName) return template;
  const namePrompt: EvaPrompt = {
    id: 'tba-name',
    title: 'ชื่อ - นามสกุล',
    type: 'text',
    promptNumberStyle: 'none',
  };
  const teamPrompt: EvaPrompt = {
    id: 'tba-team',
    title: 'ทีม / กลุ่ม',
    type: 'text',
    promptNumberStyle: 'none',
  };
  return {
    ...template,
    prompts: [namePrompt, teamPrompt, ...template.prompts],
    updatedAt: new Date().toISOString(),
  };
}

/** เติมแบบประเมิน Thai Beverage Can ถ้ายังไม่มีในรายการ */
export function ensureThaiBeverageCanLimitedEvaTemplate(
  templates: EvaEvaluationTemplate[]
): { templates: EvaEvaluationTemplate[]; added: EvaEvaluationTemplate | null } {
  const upgraded = templates.map(upgradeThaiBeverageCanLimitedEvaTemplate);
  const exists = upgraded.some((t) => isThaiBeverageCanLimitedEvaTemplate(t));
  if (exists) return { templates: upgraded, added: null };
  const created = createThaiBeverageCanLimitedEvaTemplate(new Set(upgraded.map((t) => t.id)));
  return { templates: [created, ...upgraded], added: created };
}

export const PTT_GSP_INNO_TOUR_2_EVA_NAME = 'PTT GSP : Inno Tour #2';
export const PTT_GSP_INNO_TOUR_2_EVA_ID = evaBaseIdFromName(PTT_GSP_INNO_TOUR_2_EVA_NAME);

const PTT_GSP_SATISFACTION_ITEMS = [
  '3.1 เนื้อหาและประสบการณ์จากการดูงานสอดคล้องกับความต้องการเรียนรู้ของท่าน',
  '3.2 การบรรยายและการสาธิตมีความชัดเจน ช่วยให้เข้าใจแนวคิดและการประยุกต์ใช้เทคโนโลยี',
  '3.3 การเปิดโอกาสให้ซักถามและแลกเปลี่ยนความคิดเห็น',
  '3.4 ความเหมาะสมของระยะเวลาและการจัดกิจกรรมศึกษาดูงาน',
  '3.5 ความพึงพอใจโดยรวมต่อการศึกษาดูงาน ณ สถานที่นี้',
];

/** แบบประเมิน PTT GSP : Inno Tour #2 (ARV + Microsoft Thailand) */
export function createPttGspInnoTour2EvaTemplate(
  existingIds: ReadonlySet<string> = new Set()
): EvaEvaluationTemplate {
  const id = existingIds.has(PTT_GSP_INNO_TOUR_2_EVA_ID)
    ? evaUniqueIdFromName(PTT_GSP_INNO_TOUR_2_EVA_NAME, existingIds)
    : PTT_GSP_INNO_TOUR_2_EVA_ID;

  return {
    id,
    name: PTT_GSP_INNO_TOUR_2_EVA_NAME,
    heading: 'PTT GSP : Inno Tour #2',
    description:
      'แบบประเมินหลังการศึกษาดูงาน Inno Tour #2 — สถานที่ ARV และ Microsoft Thailand',
    language: 'th',
    prompts: [
      {
        id: 'ptt-gsp-name',
        title: 'ชื่อ-นามสกุล',
        type: 'text',
        promptNumberStyle: 'none',
      },
      {
        id: 'ptt-gsp-dept',
        title: 'สายงาน/หน่วยงาน',
        type: 'text',
        promptNumberStyle: 'none',
      },
      tbaDesc('ptt-gsp-scale', [
        { text: 'เกณฑ์ความพึงพอใจ (ข้อ 3 ของแต่ละสถานที่)', style: 'bold' },
        { text: '5 = มากที่สุด · 4 = มาก · 3 = ปานกลาง · 2 = น้อย · 1 = น้อยที่สุด', style: 'normal' },
      ]),

      // —— สถานที่ 1 : ARV ——
      tbaDesc('ptt-gsp-arv-heading', [
        { text: 'สถานที่ 1 : ARV', style: 'bold' },
      ]),
      {
        id: 'ptt-gsp-arv-q1',
        title:
          'จากการศึกษาดูงาน ท่านเห็นโอกาสในการนำ AI หรือหุ่นยนต์มาประยุกต์ใช้กับงานของ PTT GSP ในด้านใดบ้าง? โปรดยกตัวอย่างงานหรือปัญหาที่ต้องการพัฒนา พร้อมอธิบายประโยชน์ที่คาดว่าจะได้รับ',
        type: 'text',
        promptNumberStyle: 'fixed',
        fixedNumberPrefix: '1.',
      },
      {
        id: 'ptt-gsp-arv-q2',
        title:
          'หากต้องริเริ่มโครงการ AI หรือหุ่นยนต์ในหน่วยงานของท่าน ท่านจะนำบทเรียนใดจาก ARV มาใช้ และจะเตรียมความพร้อมอย่างไรเพื่อให้โครงการเกิดผลจริง?',
        type: 'text',
        promptNumberStyle: 'fixed',
        fixedNumberPrefix: '2.',
      },
      tbaRating(
        'ptt-gsp-arv-sat',
        'ARV · 3. ประเมินความพึงพอใจในการดูงาน (5 = มากที่สุด / 4 = มาก / 3 = ปานกลาง / 2 = น้อย / 1 = น้อยที่สุด)',
        PTT_GSP_SATISFACTION_ITEMS
      ),

      // —— สถานที่ 2 : Microsoft Thailand ——
      tbaDesc('ptt-gsp-ms-heading', [
        { text: 'สถานที่ 2 : Microsoft Thailand', style: 'bold' },
      ]),
      {
        id: 'ptt-gsp-ms-q1',
        title:
          'จากการศึกษาดูงาน แนวคิดหรือเทคโนโลยีใดของ Microsoft ที่ท่านเห็นว่าสามารถช่วยยกระดับการทำงานของ PTT GSP ได้มากที่สุด? เพราะเหตุใด และท่านจะนำมาประยุกต์ใช้กับงานใด?',
        type: 'text',
        promptNumberStyle: 'fixed',
        fixedNumberPrefix: '1.',
      },
      {
        id: 'ptt-gsp-ms-q2',
        title:
          'จากสิ่งที่ได้เรียนรู้ ท่านคิดว่า PTT GSP ควรเตรียมความพร้อมด้านใดบ้าง เพื่อให้บุคลากรนำ AI และเครื่องมือดิจิทัลมาใช้ในการทำงานได้อย่างมีประสิทธิภาพและปลอดภัย?',
        type: 'text',
        promptNumberStyle: 'fixed',
        fixedNumberPrefix: '2.',
      },
      tbaRating(
        'ptt-gsp-ms-sat',
        'Microsoft Thailand · 3. ประเมินความพึงพอใจในการดูงาน (5 = มากที่สุด / 4 = มาก / 3 = ปานกลาง / 2 = น้อย / 1 = น้อยที่สุด)',
        PTT_GSP_SATISFACTION_ITEMS
      ),
    ],
    updatedAt: new Date().toISOString(),
  };
}

export function isPttGspInnoTour2EvaTemplate(
  template: Pick<EvaEvaluationTemplate, 'id' | 'name'> | null | undefined
): boolean {
  if (!template) return false;
  const name = template.name.trim().toUpperCase();
  return (
    template.id === PTT_GSP_INNO_TOUR_2_EVA_ID ||
    name === PTT_GSP_INNO_TOUR_2_EVA_NAME.toUpperCase() ||
    (name.includes('PTT GSP') && name.includes('INNO TOUR'))
  );
}

/** เติม/อัปเดตเนื้อหาแบบประเมิน PTT GSP Inno Tour #2 */
export function upgradePttGspInnoTour2EvaTemplate(
  template: EvaEvaluationTemplate
): EvaEvaluationTemplate {
  if (!isPttGspInnoTour2EvaTemplate(template)) return template;
  const hasArv = template.prompts.some(
    (p) =>
      p.id === 'ptt-gsp-arv-q1' ||
      /สถานที่ 1\s*:\s*ARV/i.test(p.title || '') ||
      (p.descriptionLines ?? []).some((l) => /สถานที่ 1\s*:\s*ARV/i.test(l.text))
  );
  const hasMs = template.prompts.some(
    (p) =>
      p.id === 'ptt-gsp-ms-q1' ||
      /Microsoft Thailand/i.test(p.title || '') ||
      (p.descriptionLines ?? []).some((l) => /Microsoft Thailand/i.test(l.text))
  );
  if (!(hasArv && hasMs)) {
    const fresh = createPttGspInnoTour2EvaTemplate(new Set([template.id]));
    return {
      ...fresh,
      id: template.id,
      updatedAt: new Date().toISOString(),
    };
  }

  let changed = false;
  const prompts = template.prompts.map((prompt) => {
    if (prompt.id === 'ptt-gsp-arv-sat' && !prompt.title.startsWith('ARV')) {
      changed = true;
      return {
        ...prompt,
        title: 'ARV · 3. ประเมินความพึงพอใจในการดูงาน (5 = มากที่สุด / 4 = มาก / 3 = ปานกลาง / 2 = น้อย / 1 = น้อยที่สุด)',
      };
    }
    if (prompt.id === 'ptt-gsp-ms-sat' && !prompt.title.startsWith('Microsoft Thailand')) {
      changed = true;
      return {
        ...prompt,
        title:
          'Microsoft Thailand · 3. ประเมินความพึงพอใจในการดูงาน (5 = มากที่สุด / 4 = มาก / 3 = ปานกลาง / 2 = น้อย / 1 = น้อยที่สุด)',
      };
    }
    return prompt;
  });
  return changed ? { ...template, prompts, updatedAt: new Date().toISOString() } : template;
}

export function ensurePttGspInnoTour2EvaTemplate(
  templates: EvaEvaluationTemplate[]
): { templates: EvaEvaluationTemplate[]; added: EvaEvaluationTemplate | null } {
  const upgraded = templates.map(upgradePttGspInnoTour2EvaTemplate);
  const exists = upgraded.some((t) => isPttGspInnoTour2EvaTemplate(t));
  if (exists) return { templates: upgraded, added: null };
  const created = createPttGspInnoTour2EvaTemplate(new Set(upgraded.map((t) => t.id)));
  return { templates: [created, ...upgraded], added: created };
}
