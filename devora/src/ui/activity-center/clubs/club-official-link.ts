// Where a club's "View Official Page" button goes, and what it says.
// Most clubs have their own VictorsLink page (victorslink.hellorubric.com/?s=<id>).
// Clubs VictorsLink doesn't list point to the VictorsLink club directory instead ("Find on VictorsLink").

// ===== IMPORTS =====

import { sanitizeSafeHttpsUrl } from "@/backend/firebase/safe-http-url";
import type { Club } from "@/types/clubs";

// ===== NAMED CONSTANTS =====

export const VICTORSLINK_CLUB_DIRECTORY_URL = "https://victorslink.hellorubric.com/search?type=societies";
const OFFICIAL_PAGE_LABEL = "View Official Page";
const DIRECTORY_LABEL = "Find on VictorsLink";

// ===== MAIN FUNCTIONS =====

/**
 * The safe https link for a club's official page, plus the button text.
 */
export function readClubOfficialLink(club: Pick<Club, "link">): { href: string; label: string } {
  const safeLink = sanitizeSafeHttpsUrl(club.link);
  if (!safeLink || safeLink === VICTORSLINK_CLUB_DIRECTORY_URL) {
    return { href: VICTORSLINK_CLUB_DIRECTORY_URL, label: DIRECTORY_LABEL };
  }
  return { href: safeLink, label: OFFICIAL_PAGE_LABEL };
}
