import type { PersonItem, PublicationItem } from "./types";

const ACADEMIC_TITLE_TOKENS = new Set([
  "prof",
  "assoc",
  "assist",
  "asst",
  "dr",
  "ogr",
  "uyesi",
  "doc",
  "ars",
  "gor",
  "msc",
  "phd",
  "bsc",
  "ba",
  "ma",
  "md",
  "eng",
  "muh",
  "uzm",
]);

export function asciiFold(input: string): string {
  return (input || "")
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .replace(/ı/g, "i")
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function isOrganizationPerson(person: Pick<PersonItem, "name" | "group_slug">): boolean {
  const n = asciiFold(person.name);
  return (
    n.includes("partner") ||
    n.includes("ortaklar") ||
    person.group_slug === "partners"
  );
}

interface ParsedName {
  firstInitial: string;
  givenName: string;
  lastSurname: string;
  compoundSurname: string;
}

export function parsePersonName(rawName: string): ParsedName | null {
  const cleaned = asciiFold(rawName)
    .replace(/[(),]/g, " ")
    .split(/\s+/)
    .map((tok) => tok.replace(/^\.+|\.+$/g, ""))
    .filter((tok) => tok.length > 0 && !ACADEMIC_TITLE_TOKENS.has(tok));

  if (cleaned.length < 2) return null;

  const first = cleaned[0];
  const lastSurname = cleaned[cleaned.length - 1];
  if (!first || !lastSurname || lastSurname.length < 2) return null;

  const firstInitial = first[0];
  const givenName = first.length > 1 ? first : "";
  const compoundSurname =
    cleaned.length >= 3 ? cleaned.slice(1).join(" ") : lastSurname;

  return {
    firstInitial,
    givenName,
    lastSurname,
    compoundSurname,
  };
}

export function personMatchesPublication(
  person: PersonItem,
  pub: PublicationItem
): boolean {
  if (isOrganizationPerson(person)) return false;

  if (Array.isArray(pub.author_ids) && pub.author_ids.includes(person.id)) {
    return true;
  }

  const parsed =
    parsePersonName(person.name) ||
    parsePersonName(person.display_name_en) ||
    parsePersonName(person.display_name_tr);

  if (!parsed) return false;

  const badgeValues = (pub.badges || [])
    .flatMap((b) => [b.value_en, b.value_tr])
    .join(" ");

  const haystack = asciiFold(
    `${pub.citation_en || ""} ${pub.citation_tr || ""} ${badgeValues}`
  );

  const { firstInitial, givenName, lastSurname, compoundSurname } = parsed;
  const escLast = escapeRegExp(lastSurname);
  const escCompound = escapeRegExp(compoundSurname);
  const escInit = escapeRegExp(firstInitial);

  // 1) Full name match ("yunus eroglu" or "eroglu, yunus")
  if (givenName.length >= 2) {
    const escGiven = escapeRegExp(givenName);
    const fullForward = new RegExp(`\\b${escGiven}\\s+(?:[a-z]+\\s+)?${escLast}\\b`);
    const fullReverse = new RegExp(`\\b${escLast},\\s*${escGiven}\\b`);
    if (fullForward.test(haystack) || fullReverse.test(haystack)) {
      return true;
    }
  }

  // 2) APA format ("eroglu, y." / "seckiner, s. u." / "ulusam seckiner, s.")
  const apaLast = new RegExp(`\\b${escLast},\\s*${escInit}(?:\\.|\\b)`);
  if (apaLast.test(haystack)) return true;

  if (compoundSurname !== lastSurname) {
    const apaCompound = new RegExp(`\\b${escCompound},\\s*${escInit}(?:\\.|\\b)`);
    if (apaCompound.test(haystack)) return true;
  }

  // 3) Initial-first format ("y. eroglu" / "s. u. seckiner")
  const forwardInit = new RegExp(
    `\\b${escInit}\\.?\\s+(?:[a-z]\\.?\\s+)?${escLast}\\b`
  );
  if (forwardInit.test(haystack)) return true;

  return false;
}

export interface ParsedApaCitation {
  authors: string;
  year: string;
  title: string;
  venue: string;
}

export function extractFromApaCitation(
  citation: string,
  fallbackYear?: number
): ParsedApaCitation {
  const text = (citation || "").trim();
  if (!text) {
    return {
      authors: "",
      year: fallbackYear ? String(fallbackYear) : "",
      title: "",
      venue: "",
    };
  }

  const match = text.match(
    /^(.*?)\((\d{4}[a-z]?)\)\.\s*([^.?!]+[.?!]?)\s*(.*)$/
  );
  if (!match) {
    return {
      authors: "",
      year: fallbackYear ? String(fallbackYear) : "",
      title: text.slice(0, 140),
      venue: "",
    };
  }

  const rawAuthors = match[1].trim().replace(/[.,&\s]+$/, "");
  const year = match[2].trim();
  const rawTitle = match[3].trim();
  const title = rawTitle.endsWith(".")
    ? rawTitle.slice(0, -1).trim()
    : rawTitle;
  const venue = match[4].trim();

  return {
    authors: rawAuthors,
    year,
    title,
    venue,
  };
}
