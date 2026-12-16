/** ตรวจว่าเปิดใน iframe / โหมดฝังเว็บ (?embed=1) */

export function isEmbedded(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('embed') || '').toLowerCase();
    if (q === '1' || q === 'true' || q === 'yes') return true;
  } catch {
    /* ignore */
  }
  try {
    return window.self !== window.top;
  } catch {
    // cross-origin parent → ถือว่าถูกฝัง
    return true;
  }
}

/** ใส่คลาสบน <html> สำหรับโหมดฝัง */
export function applyEmbedModeClass(): void {
  if (typeof document === 'undefined') return;
  if (!isEmbedded()) return;
  document.documentElement.classList.add('md-embedded');
  document.body?.classList.add('md-embedded');
}
