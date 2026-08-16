import type { AppTarget } from "./storage";

export type OpenResult = {
  opened: boolean;
  copied: boolean;
  label: string;
  hint: string;
};

function splitEmailDraft(draft: string): { subject: string; body: string } {
  const subjectMatch = draft.match(/^\s*subject:\s*(.+)\s*$/im);
  if (subjectMatch) {
    const subject = subjectMatch[1].trim();
    const body = draft.replace(subjectMatch[0], "").trim();
    return { subject, body };
  }
  const lines = draft.trim().split("\n");
  if (lines.length > 1 && lines[0].length < 80) {
    return { subject: lines[0].trim(), body: lines.slice(1).join("\n").trim() };
  }
  return { subject: "Quick note", body: draft.trim() };
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function openUrl(url: string) {
  const win = window.open(url, "_blank", "noopener,noreferrer");
  return Boolean(win);
}

/**
 * Open the real web/app destination with the draft.
 * Browser apps cannot type into Notion/Gmail like a desktop overlay —
 * we prefill via URL when possible, and always copy so the user can paste.
 */
export async function openInRealApp(
  app: AppTarget,
  draft: string,
): Promise<OpenResult> {
  const text = draft.trim();
  const copied = await copyText(text);

  switch (app) {
    case "gmail": {
      const { subject, body } = splitEmailDraft(text);
      const gmail = new URL("https://mail.google.com/mail/");
      gmail.searchParams.set("view", "cm");
      gmail.searchParams.set("fs", "1");
      gmail.searchParams.set("tf", "1");
      gmail.searchParams.set("su", subject);
      gmail.searchParams.set("body", body);
      const opened = openUrl(gmail.toString());
      // Also offer mailto as backup if popup blocked
      if (!opened) {
        const mail = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mail;
        return {
          opened: true,
          copied,
          label: "Email",
          hint: copied
            ? "Opened mail compose. Draft is also copied if you need to paste."
            : "Opened mail compose.",
        };
      }
      return {
        opened,
        copied,
        label: "Gmail",
        hint: copied
          ? "Opened Gmail compose with your draft. It’s also on your clipboard."
          : "Opened Gmail compose with your draft.",
      };
    }
    case "whatsapp": {
      const wa = new URL("https://api.whatsapp.com/send");
      wa.searchParams.set("text", text);
      const opened = openUrl(wa.toString());
      return {
        opened,
        copied,
        label: "WhatsApp",
        hint: opened
          ? "Opened WhatsApp with your message."
          : copied
            ? "Popup blocked — message copied. Open WhatsApp and paste."
            : "Could not open WhatsApp.",
      };
    }
    case "docs": {
      const opened = openUrl("https://docs.google.com/document/create");
      return {
        opened,
        copied,
        label: "Google Docs",
        hint: copied
          ? "Opened a new Google Doc. Press ⌘/Ctrl + V to paste your draft."
          : "Opened Google Docs. Copy your draft from Flow and paste it.",
      };
    }
    case "notion": {
      const opened = openUrl("https://www.notion.so/new");
      return {
        opened,
        copied,
        label: "Notion",
        hint: copied
          ? "Opened Notion. Press ⌘/Ctrl + V to paste your draft into the new page."
          : "Opened Notion. Paste your draft into the page.",
      };
    }
    case "cursor": {
      return {
        opened: false,
        copied,
        label: "Cursor",
        hint: copied
          ? "Draft copied. Open Cursor and paste into the editor (⌘/Ctrl + V)."
          : "Copy the draft manually, then paste into Cursor.",
      };
    }
    default:
      return {
        opened: false,
        copied,
        label: "App",
        hint: copied ? "Draft copied to clipboard." : "Nothing opened.",
      };
  }
}
