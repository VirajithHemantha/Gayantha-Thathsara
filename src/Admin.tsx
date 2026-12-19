import React, { useEffect, useState } from "react";
import {
  BRIDE_NAME,
  GROOM_NAME,
  PREFIXES,
  buildGreeting,
  buildInviteLink,
  buildMessage,
  getDisplayName,
  isValidName,
} from "./wedding";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API is unavailable on non-HTTPS pages and in some in-app browsers
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

const fieldClass =
  "w-full rounded-xl border border-theme-200 bg-white px-4 py-3 text-base text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-theme-500 focus:ring-2 focus:ring-theme-200";
const copyButtonClass =
  "flex-1 rounded-xl border border-theme-700 px-4 py-3 text-sm font-semibold text-theme-800 transition-colors hover:bg-theme-50 disabled:cursor-not-allowed disabled:border-stone-200 disabled:text-stone-400 disabled:hover:bg-transparent";

export default function Admin() {
  const [prefixCode, setPrefixCode] = useState(PREFIXES[0].code);
  const [guestName, setGuestName] = useState("");
  const [link, setLink] = useState("");
  const [toast, setToast] = useState<{ text: string } | null>(null);

  useEffect(() => {
    document.title = `Invitation Links | ${BRIDE_NAME} & ${GROOM_NAME}`;
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const valid = isValidName(guestName);
  const displayName = valid ? getDisplayName(prefixCode, guestName) : "";

  const generate = (e: React.FormEvent) => {
    e.preventDefault();
    if (valid) setLink(buildInviteLink(window.location.origin, prefixCode, guestName));
  };

  const copy = async (text: string, success: string) => {
    const ok = await copyText(text);
    setToast({ text: ok ? success : "Could not copy. Please select the text and copy it." });
  };

  return (
    <main className="h-[100dvh] w-full overflow-y-auto bg-theme-50 px-4 py-10 font-montserrat text-stone-800">
      <div className="mx-auto w-full max-w-lg">
        <header className="mb-8 text-center">
          <h1 className="font-playball text-4xl text-theme-800">{BRIDE_NAME} & {GROOM_NAME}</h1>
          <p className="mt-2 text-sm text-stone-600">Create a personal invitation link for each guest</p>
        </header>

        <form onSubmit={generate} className="space-y-5 rounded-2xl border border-theme-100 bg-white p-6 shadow-sm">
          <div>
            <label htmlFor="prefix" className="mb-2 block text-sm font-semibold">Select Prefix</label>
            {/* Editing either field clears the old link so it can't be copied for the wrong guest */}
            <select
              id="prefix"
              value={prefixCode}
              onChange={(e) => { setPrefixCode(e.target.value); setLink(""); }}
              className={fieldClass}
            >
              {PREFIXES.map((p) => <option key={p.label} value={p.code}>{p.label}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="guest" className="mb-2 block text-sm font-semibold">Guest Name</label>
            <input
              id="guest"
              type="text"
              autoComplete="off"
              maxLength={80}
              value={guestName}
              onChange={(e) => { setGuestName(e.target.value); setLink(""); }}
              placeholder="e.g. Sanjaya"
              className={fieldClass}
            />
          </div>

          <p className="min-h-6 break-words text-theme-800" aria-live="polite">
            {displayName && buildGreeting(displayName)}
          </p>

          <button
            type="submit"
            disabled={!valid}
            className="w-full rounded-xl bg-theme-800 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-theme-900 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            Generate Link
          </button>

          {link && (
            <div>
              <p className="mb-2 text-sm font-semibold">Generated Link</p>
              <a href={link} target="_blank" rel="noopener noreferrer" className="block break-all rounded-xl bg-theme-50 px-4 py-3 text-sm text-theme-700 underline">
                {link}
              </a>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" disabled={!link} onClick={() => copy(link, "Link copied!")} className={copyButtonClass}>
              Copy Link Only
            </button>
            <button type="button" disabled={!link} onClick={() => copy(buildMessage(displayName, link), "Message copied!")} className={copyButtonClass}>
              Copy Full Message
            </button>
          </div>
        </form>

        {link && (
          <section className="mt-6 rounded-2xl border border-theme-100 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold">Message Preview</h2>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-700">{buildMessage(displayName, link)}</p>
          </section>
        )}
      </div>

      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center px-4">
        {toast && <span className="rounded-full bg-stone-900 px-5 py-3 text-sm text-white shadow-lg">{toast.text}</span>}
      </div>
    </main>
  );
}
