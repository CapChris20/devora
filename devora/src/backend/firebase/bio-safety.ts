// Keeps HTML and script code out of profile bios.
// React already shows such text as harmless plain text, but a bio like "<script>…</script>" should
// never be saved or shown to classmates. "<3" and "a < b" still count as normal text.

// ===== NAMED CONSTANTS =====

// Manipulate here: the sentence students see when a bio is rejected
export const BIO_HAS_CODE_MESSAGE = "Bios can't include HTML or code like <script>. Please write it as plain text.";

// Longest bio we bother checking (the forms cap bios well below this)
const MAX_CHECKED_BIO_LENGTH = 2000;

// vocab: regex = a text pattern. This one finds anything shaped like an HTML tag:
// "<" then an optional "/" then a letter or "!", with no space  →  <script, </div, <img, <!--
// (browsers never treat "< b" as a tag, so "a < b" stays allowed)
const HTML_TAG_PATTERN = /<\/?[a-z!]/i;
// "javascript:" links and inline handlers like onerror= / onclick=
const SCRIPT_HINT_PATTERN = /javascript\s*:|\bon[a-z]+\s*=/i;

// ===== MAIN FUNCTIONS =====

/**
 * True when the bio looks like HTML or script code instead of plain writing.
 */
export function bioContainsCode(bio: string | undefined | null): boolean {
  if (!bio) return false;
  const checkedBio = bio.slice(0, MAX_CHECKED_BIO_LENGTH);
  return HTML_TAG_PATTERN.test(checkedBio) || SCRIPT_HINT_PATTERN.test(checkedBio);
}

/**
 * Throw a friendly error before saving a bio that looks like code.
 */
export function assertBioIsPlainText(bio: string | undefined | null): void {
  if (bioContainsCode(bio)) {
    throw new Error(BIO_HAS_CODE_MESSAGE);
  }
}

/**
 * The bio to show classmates: the bio itself, or "" if an older saved bio looks like code.
 */
export function readDisplayableBio(bio: string | undefined | null): string {
  if (!bio || bioContainsCode(bio)) return "";
  return bio;
}
