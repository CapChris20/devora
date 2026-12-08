// Finds directory clubs whose name looks like what a student typed on "Register a new club".
// Powers the "Is your club one of these?" pop-up, so officers claim the scraped club instead of making a duplicate.
// Also used for the directory search on the register form.

// ===== IMPORTS =====

import type { Club } from "@/types/clubs";

// ===== NAMED CONSTANTS =====

// Manipulate here: how many look-alike clubs the pop-up shows, and how similar they must be
const MAX_SUGGESTIONS = 3;
const MIN_SIMILARITY = 0.5;
const MAX_TYPED_NAME_LENGTH = 120;

// Words every club name has — ignored when comparing ("Robotics Club" vs "Robotics Society" should match)
const FILLER_WORDS = new Set([
  "the", "of", "and", "at", "for", "a", "an", "in", "on", "club", "clubs", "society", "association",
  "organization", "org", "student", "students", "chapter", "team", "group", "um", "umd", "umich",
  "dearborn", "university", "michigan", "college", "campus",
]);

// ===== HELPER FUNCTIONS =====

// "The Robotics Club @ UM-Dearborn" -> ["robotics"]
function readMeaningfulWords(rawName: string): string[] {
  return rawName
    .slice(0, MAX_TYPED_NAME_LENGTH)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !FILLER_WORDS.has(word));
}

// Share of meaningful words the two names have in common (0 to 1)
function shareOfCommonWords(firstWords: string[], secondWords: string[]): number {
  if (firstWords.length === 0 || secondWords.length === 0) return 0;
  const secondWordSet = new Set(secondWords);
  const commonCount = firstWords.filter((word) => secondWordSet.has(word)).length;
  return commonCount / Math.max(firstWords.length, secondWords.length);
}

// How alike a typed name is to one club (0 to 1)
function similarityToClub(typedName: string, typedWords: string[], club: Club): number {
  const typedLower = typedName.trim().toLowerCase();
  const shortNameLower = club.shortName.toLowerCase();
  const nameLower = club.name.toLowerCase();

  // 1. Typed the club's abbreviation or exact name
  if (typedLower === shortNameLower || typedLower === nameLower) return 1;

  // 2. One name contains the other ("Women Engineers" inside "Society of Women Engineers")
  const isLongEnoughToContain = typedLower.length >= 4;
  if (isLongEnoughToContain && (nameLower.includes(typedLower) || typedLower.includes(nameLower))) return 0.9;

  // 3. Typed name contains the abbreviation as its own word ("ACM chapter")
  if (typedWords.includes(shortNameLower) && shortNameLower.length >= 2) return 0.85;

  // 4. Same meaningful words
  return shareOfCommonWords(typedWords, readMeaningfulWords(club.name));
}

// ===== MAIN FUNCTIONS =====

/**
 * Directory clubs that look like the typed name, best first.
 * @param typedName - What the student typed as their club name
 * @param directoryClubs - Every club the Clubs tab knows about (scraped + registered)
 * @returns Up to 3 look-alikes
 */
export function findLookAlikeClubs(typedName: string, directoryClubs: Club[]): Club[] {
  const typedWords = readMeaningfulWords(typedName);
  if (typedName.trim().length < 2) return [];

  return directoryClubs
    .map((club) => ({ club, similarity: similarityToClub(typedName, typedWords, club) }))
    .filter((entry) => entry.similarity >= MIN_SIMILARITY)
    .sort((first, second) => second.similarity - first.similarity)
    .slice(0, MAX_SUGGESTIONS)
    .map((entry) => entry.club);
}

/**
 * Directory search for "Find my club": name or abbreviation contains the typed text.
 */
export function searchDirectoryByName(typedText: string, directoryClubs: Club[], maxResults: number): Club[] {
  const searchText = typedText.trim().toLowerCase().slice(0, MAX_TYPED_NAME_LENGTH);
  if (searchText.length === 0) return [];
  return directoryClubs
    .filter((club) => club.name.toLowerCase().includes(searchText) || club.shortName.toLowerCase().includes(searchText))
    .slice(0, maxResults);
}
