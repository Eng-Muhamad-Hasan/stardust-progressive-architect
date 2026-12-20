var TOAST_ID = 'orbit-toast';
var hideTimer: ReturnType<typeof setTimeout> | null = null;

/** Shows a short message at the bottom of the screen. A second call replaces the first. */
export function showLegacyToast(message: string, durationMs?: number): void {
  if (typeof document === 'undefined') return;
  hideLegacyToast();

  var toast = document.createElement('div');
  toast.id = TOAST_ID;
  toast.setAttribute('role', 'status');
  toast.style.position = 'fixed';
  toast.style.left = '50%';
  toast.style.bottom = '24px';
  toast.style.transform = 'translateX(-50%)';
  toast.style.padding = '10px 16px';
  toast.style.borderRadius = '6px';
  toast.style.background = '#1f2430';
  toast.style.color = '#ffffff';
  toast.style.zIndex = '1000';
  toast.appendChild(document.createTextNode(message));
  document.body.appendChild(toast);

  hideTimer = setTimeout(hideLegacyToast, durationMs || 4000);
}

export function hideLegacyToast(): void {
  if (hideTimer !== null) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
  if (typeof document === 'undefined') return;
  var existing = document.getElementById(TOAST_ID);
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing);
  }
}
