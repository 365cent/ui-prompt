/**
 * Copies text to the clipboard using the async Clipboard API when permitted,
 * with an automatic textarea + execCommand("copy") fallback for embedded
 * webviews/iframes (e.g. VS Code Simple Browser) where clipboard-write policy
 * blocks navigator.clipboard.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy execCommand fallback
    }
  }

  if (typeof document === "undefined") return false;

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";

    // Append inside active dialog/popover if focus is trapped, else document.body
    const container =
      (document.activeElement?.closest(
        '[role="dialog"], [data-vaul-drawer]'
      ) as HTMLElement | null) || document.body;
    container.appendChild(textarea);

    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    const ok = document.execCommand("copy");
    container.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
