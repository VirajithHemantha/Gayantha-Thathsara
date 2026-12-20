/** Couple names: the single source for both the invitation and the admin page. */
export const BRIDE_NAME = "Thathsara";
export const GROOM_NAME = "Gayantha";

/**
 * Prefix options. `code` is what the link carries (?t=family) so the invitation
 * can rebuild the display name. "Dear" adds nothing: the greeting already says it.
 */
export const PREFIXES = [
  { label: "Mr.", code: "mr", format: (name: string) => `Mr. ${name}` },
  { label: "Mrs.", code: "mrs", format: (name: string) => `Mrs. ${name}` },
  { label: "Miss", code: "miss", format: (name: string) => `Miss ${name}` },
  { label: "Mr. & Mrs.", code: "mr-mrs", format: (name: string) => `Mr. & Mrs. ${name}` },
  { label: "Family", code: "family", format: (name: string) => `${name} and Family` },
  { label: "Dear", code: "", format: (name: string) => name },
];

/** Tidies spacing, and capitalises names typed entirely in lowercase. */
export function normalizeName(raw: string) {
  const name = raw.replace(/[\s_]+/g, " ").trim();
  return name === name.toLowerCase()
    ? name.replace(/(^|[\s.&/-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase())
    : name;
}

export function isValidName(raw: string) {
  return /[\p{L}\p{N}]/u.test(raw);
}

export function getDisplayName(prefixCode: string, rawName: string) {
  const prefix = PREFIXES.find((p) => p.code === prefixCode);
  const name = normalizeName(rawName);
  return prefix ? prefix.format(name) : name;
}

export function buildInviteLink(baseUrl: string, prefixCode: string, rawName: string) {
  // Spaces become "_" for readability. Punctuation that encodeURIComponent leaves
  // alone is escaped too, as chat apps drop it from the end of a link.
  const slug = encodeURIComponent(normalizeName(rawName).replace(/ /g, "_")).replace(
    /[.!'()*~]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `${baseUrl.replace(/\/+$/, "")}/${slug}${prefixCode ? `?t=${prefixCode}` : ""}`;
}

/** Reads the guest's display name from the page URL; null on the plain invitation. */
export function getGuestFromLocation({ pathname, search }: { pathname: string; search: string }) {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  if (!slug || slug === "index.html" || slug.includes("/")) return null;
  try {
    const name = decodeURIComponent(slug);
    return isValidName(name) ? getDisplayName(new URLSearchParams(search).get("t") ?? "", name) : null;
  } catch {
    return null; // malformed link
  }
}

export function buildGreeting(displayName: string) {
  return `Dear ${displayName} ❤️`;
}

export function buildMessage(displayName: string, link: string) {
  return `${buildGreeting(displayName)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${GROOM_NAME} & ${BRIDE_NAME}`;
}
