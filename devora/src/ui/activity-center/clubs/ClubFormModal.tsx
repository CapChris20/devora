// Register / claim / edit a club — the pop-up officers use to put their club on Devora.
// Screens inside the modal:
//   "start" → pick "Find my club" or "My club isn't listed"
//   "find"  → search the scraped directory, tap "This is my club"
//   "claim" → check and update a directory club's info, then claim it
//   "new"   → fill in a brand-new club. Leaving the name box (or pressing Register) pops up
//             "Is your club one of these?" with look-alike directory clubs, so nobody makes a duplicate.
//   "edit"  → a manager updates their club's info
// Styles: club-hub.css (ch- classes).

"use client";

// ===== IMPORTS =====

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { PlusCircle, Search, X } from "lucide-react";

import {
  CLUB_CATEGORIES,
  CLUB_DESCRIPTION_MAX_LENGTH,
  CLUB_INSTAGRAM_MAX_LENGTH,
  CLUB_LINK_MAX_LENGTH,
  CLUB_MEETING_MAX_LENGTH,
  CLUB_NAME_MAX_LENGTH,
  CLUB_SHORT_NAME_MAX_LENGTH,
  OFFICER_NAME_MAX_LENGTH,
  OFFICER_ROLE_MAX_LENGTH,
  OFFICER_ROLE_SUGGESTIONS,
  claimExistingClub,
  doesTypedNameMatchClub,
  isClubClaimed,
  registerNewClub,
  updateClubInfo,
  type ClubInfoInput,
} from "@/backend/firebase/club-registration";
import { auth } from "@/backend/firebase/start-firebase";
import type { Club } from "@/types/clubs";
import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import { usePopupMotion } from "@/ui/shared/motion/gsap-motion";
import { findLookAlikeClubs, searchDirectoryByName } from "./club-name-matching";
import "./club-hub.css";

// ===== NAMED CONSTANTS =====

const MAX_DIRECTORY_RESULTS = 8;
const SAVE_ERROR_MESSAGE = "That didn't save. Check your connection and try again.";
const ALREADY_RUN_MESSAGE =
  "That club is already run on Devora. Ask its officers to post for you, or tell us on the Contact page if that's wrong.";

const EMPTY_CLUB_INFO: ClubInfoInput = {
  name: "",
  shortName: "",
  description: "",
  category: "Academic",
  meetingFrequency: "",
  link: "",
  instagram: "",
};

// ===== TYPES =====

export type ClubFormScreen = "start" | "find" | "claim" | "new" | "edit";

type ClubFormModalProps = {
  directoryClubs: Club[];
  uid: string;
  firstScreen?: ClubFormScreen;
  // The club being claimed or edited (needed for "claim" and "edit")
  startClub?: Club | null;
  onClose: () => void;
  onSaved: (clubId: string) => void;
};

// ===== HELPER FUNCTIONS =====

function readClubInfo(club: Club): ClubInfoInput {
  return {
    name: club.name,
    shortName: club.shortName,
    description: club.description,
    category: club.category,
    meetingFrequency: club.meetingFrequency ?? "",
    link: club.link ?? "",
    instagram: club.instagram ?? "",
  };
}

// Keep what the student already typed; fill blanks from the directory club
function mergeTypedInfoIntoClub(typedInfo: ClubInfoInput, club: Club): ClubInfoInput {
  const clubInfo = readClubInfo(club);
  return {
    ...clubInfo,
    description: typedInfo.description.trim() || clubInfo.description,
    meetingFrequency: typedInfo.meetingFrequency.trim() || clubInfo.meetingFrequency,
    link: typedInfo.link.trim() || clubInfo.link,
    instagram: typedInfo.instagram.trim() || clubInfo.instagram,
  };
}

function readHeading(screen: ClubFormScreen): { title: string; subtitle: string } {
  if (screen === "find") return { title: "Find your club", subtitle: "We already listed hundreds of UM-Dearborn clubs. Search for yours." };
  if (screen === "claim") return { title: "Claim your club", subtitle: "Fix anything out of date. Once you claim it, you can post events and promos for it." };
  if (screen === "new") return { title: "Add your club", subtitle: "Not in our list? Add it here — you'll be able to post right after." };
  if (screen === "edit") return { title: "Edit club info", subtitle: "This is what students see on your club's page." };
  return { title: "Register your club", subtitle: "Officers: put your club on Devora to post events, promos and updates to every student." };
}

// The student's name from their Google account, as a starting guess for "Your name"
function readSignedInName(): string {
  return auth.currentUser?.displayName ?? "";
}

// Live hint under the official-name box
function readNameMatchNote(typedName: string, isMatch: boolean): string {
  if (!typedName.trim()) return "We check it against the UM-Dearborn club directory.";
  if (isMatch) return "✓ Matches the directory listing";
  return "Doesn't match yet — check the spelling";
}

// Pieces of the club pop-ups that rise in one after another
export const CLUB_POPUP_PARTS = ".ch-modal-head > div, .ch-choice, .ch-field, .ch-results, .ch-check, .ch-modal-foot";
const LOOK_ALIKE_PARTS = ".ch-sticker, .ch-title, .ch-muted, .ch-match-option, .ch-match-card > .ch-btn";

// "Is your club one of these?" — springs in over the form
function LookAlikePopup({
  lookAlikeClubs,
  onPick,
  onKeepMine,
}: {
  lookAlikeClubs: Club[];
  onPick: (club: Club) => void;
  onKeepMine: () => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeWithMotion = usePopupMotion(layerRef, cardRef, undefined, LOOK_ALIKE_PARTS);

  return (
    <div ref={layerRef} className="ch-match-layer" role="alertdialog" aria-labelledby="club-match-title">
      <div ref={cardRef} className="ch-match-card">
        <span className="ch-sticker">Wait a sec</span>
        <h3 id="club-match-title" className="ch-title">Is your club one of these?</h3>
        <p className="ch-muted">
          We already list these from the UM-Dearborn club directory. Claim yours instead of making a copy — you keep its followers.
        </p>
        {lookAlikeClubs.map((club) => (
          <div key={club.id} className="ch-match-option">
            <div>
              <p className="ch-result-name">{club.name}</p>
              <p className="ch-result-meta">{club.shortName} · {club.category}</p>
            </div>
            {isClubClaimed(club) ? (
              <span className="ch-tag-claimed">Already on Devora</span>
            ) : (
              <button type="button" className="ch-btn ch-btn-small ch-btn-primary" onClick={() => closeWithMotion(() => onPick(club))}>
                Yes, that&apos;s us
              </button>
            )}
          </div>
        ))}
        <button type="button" className="ch-btn" onClick={() => closeWithMotion(onKeepMine)}>
          No, mine is a different club
        </button>
      </div>
    </div>
  );
}

// ===== MAIN COMPONENT =====

export default function ClubFormModal({
  directoryClubs,
  uid,
  firstScreen = "start",
  startClub = null,
  onClose,
  onSaved,
}: ClubFormModalProps) {
  const [screen, setScreen] = useState<ClubFormScreen>(firstScreen);
  const [selectedClub, setSelectedClub] = useState<Club | null>(startClub);
  const [clubInfo, setClubInfo] = useState<ClubInfoInput>(startClub ? readClubInfo(startClub) : EMPTY_CLUB_INFO);
  const [directorySearch, setDirectorySearch] = useState("");
  const [isOfficerConfirmed, setIsOfficerConfirmed] = useState(firstScreen === "edit");
  const [lookAlikeClubs, setLookAlikeClubs] = useState<Club[]>([]);
  const [dismissedLookAlikeName, setDismissedLookAlikeName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  // "I'm the admin" details: the club's official name typed from memory, plus who they are
  const [typedOfficialName, setTypedOfficialName] = useState("");
  const [officerName, setOfficerName] = useState(readSignedInName);
  const [officerRole, setOfficerRole] = useState("");
  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLFormElement>(null);
  // Spring in on open; each new step's fields rise in; closing drops away
  const closeWithMotion = usePopupMotion(backdropRef, cardRef, screen, CLUB_POPUP_PARTS);
  const closeSmoothly = () => closeWithMotion(onClose);

  const heading = readHeading(screen);
  const isClaiming = screen === "claim" && selectedClub !== null;
  const asksWhoTheyAre = screen === "claim" || screen === "new";
  const typedNameMatches = selectedClub ? doesTypedNameMatchClub(typedOfficialName, selectedClub) : false;
  const isFormScreen = screen === "claim" || screen === "new" || screen === "edit";
  const directoryResults = useMemo(
    () => searchDirectoryByName(directorySearch, directoryClubs, MAX_DIRECTORY_RESULTS),
    [directorySearch, directoryClubs]
  );

  // 1. Escape closes (or closes the look-alike pop-up first)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (lookAlikeClubs.length > 0) {
        setLookAlikeClubs([]);
        return;
      }
      closeWithMotion(onClose);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lookAlikeClubs.length, onClose, closeWithMotion]);

  const updateField = (fieldName: keyof ClubInfoInput, value: string) => {
    setClubInfo((current) => ({ ...current, [fieldName]: value }));
  };

  // 2. "Is your club one of these?" — only for brand-new clubs, once per typed name
  const openLookAlikePopupIfNeeded = (): boolean => {
    if (screen !== "new") return false;
    const typedName = clubInfo.name.trim();
    if (!typedName || typedName === dismissedLookAlikeName) return false;
    const matches = findLookAlikeClubs(typedName, directoryClubs);
    if (matches.length === 0) return false;
    setLookAlikeClubs(matches);
    return true;
  };

  const pickDirectoryClub = (club: Club) => {
    setErrorMessage("");
    setLookAlikeClubs([]);
    if (isClubClaimed(club)) {
      setErrorMessage(ALREADY_RUN_MESSAGE);
      return;
    }
    setSelectedClub(club);
    setClubInfo((typedInfo) => mergeTypedInfoIntoClub(typedInfo, club));
    setScreen("claim");
  };

  const keepMyNewClub = () => {
    setDismissedLookAlikeName(clubInfo.name.trim());
    setLookAlikeClubs([]);
  };

  // 3. Save: claim, register or edit
  const saveClub = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    if (openLookAlikePopupIfNeeded()) return;
    const nameDoesNotMatch = screen === "claim" && !typedNameMatches;
    if (nameDoesNotMatch) {
      setErrorMessage("The club name you typed doesn't match how this club is listed. Check the spelling.");
      return;
    }
    if (!isOfficerConfirmed) {
      setErrorMessage("Tick the box to confirm you're an officer of this club.");
      return;
    }

    setIsSaving(true);
    try {
      const savedClubId = await saveForScreen();
      onSaved(savedClubId);
    } catch (thrownValue) {
      const readableMessage = thrownValue instanceof Error && !thrownValue.message.includes("permission")
        ? thrownValue.message
        : SAVE_ERROR_MESSAGE;
      setErrorMessage(readableMessage);
      setIsSaving(false);
    }
  };

  const saveForScreen = async (): Promise<string> => {
    if (screen === "claim" && selectedClub) {
      await claimExistingClub(selectedClub, uid, clubInfo, { officerName, officerRole }, typedOfficialName);
      return selectedClub.id;
    }
    if (screen === "edit" && selectedClub) {
      await updateClubInfo(selectedClub.id, clubInfo);
      return selectedClub.id;
    }
    return registerNewClub(uid, clubInfo, { officerName, officerRole });
  };

  return (
    <div ref={backdropRef} className={`ch-root ch-backdrop ${NB_FONT_CLASS_NAME}`} onClick={closeSmoothly}>
      <form
        ref={cardRef}
        className="ch-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="club-form-title"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => void saveClub(event)}
      >
        {/* 4. Header */}
        <header className="ch-modal-head">
          <div>
            <span className="ch-sticker">Clubs on Devora</span>
            <h2 id="club-form-title" className="ch-title">{heading.title}</h2>
            <p className="ch-muted">{heading.subtitle}</p>
          </div>
          <button type="button" className="ch-close" aria-label="Close" onClick={closeSmoothly}>
            <X size={22} strokeWidth={2.6} />
          </button>
        </header>

        <div className="ch-modal-body">
          {errorMessage ? <p className="ch-error" role="alert">{errorMessage}</p> : null}

          {/* 5. Start: two big choices */}
          {screen === "start" ? (
            <div className="ch-choices">
              <button type="button" className="ch-choice" onClick={() => setScreen("find")}>
                <span className="ch-choice-icon" aria-hidden="true"><Search size={22} strokeWidth={2.6} /></span>
                <span className="ch-title">Find my club</span>
                <span className="ch-muted">It&apos;s probably already listed — claim it and keep its followers.</span>
              </button>
              <button type="button" className="ch-choice" onClick={() => setScreen("new")}>
                <span className="ch-choice-icon" aria-hidden="true"><PlusCircle size={22} strokeWidth={2.6} /></span>
                <span className="ch-title">My club isn&apos;t listed</span>
                <span className="ch-muted">New or missing club? Add it in a minute.</span>
              </button>
            </div>
          ) : null}

          {/* 6. Find: directory search */}
          {screen === "find" ? (
            <>
              <label className="ch-field">
                <span className="ch-label">Club name or abbreviation</span>
                <input
                  className="ch-input"
                  autoFocus
                  value={directorySearch}
                  maxLength={CLUB_NAME_MAX_LENGTH}
                  onChange={(event) => setDirectorySearch(event.target.value)}
                  placeholder="e.g. ACM, Robotics, Society of Women Engineers"
                />
              </label>
              <div className="ch-results">
                {directoryResults.map((club) => (
                  <div key={club.id} className="ch-result">
                    <div>
                      <p className="ch-result-name">{club.name}</p>
                      <p className="ch-result-meta">{club.shortName} · {club.category}</p>
                    </div>
                    {isClubClaimed(club) ? (
                      <span className="ch-tag-claimed">Already on Devora</span>
                    ) : (
                      <button type="button" className="ch-btn ch-btn-small ch-btn-primary" onClick={() => pickDirectoryClub(club)}>
                        This is my club
                      </button>
                    )}
                  </div>
                ))}
                {directorySearch.trim() && directoryResults.length === 0 ? (
                  <p className="ch-muted">No club with that name yet.</p>
                ) : null}
              </div>
              <button type="button" className="ch-link-button" onClick={() => {
                updateField("name", directorySearch);
                setScreen("new");
              }}>
                Can&apos;t find it? Add it as a new club
              </button>
            </>
          ) : null}

          {/* 7. The info form (claim / new / edit) */}
          {isFormScreen ? (
            <div className="ch-grid-2">
              <label className="ch-field">
                <span className="ch-label">Club name</span>
                <input
                  className="ch-input"
                  value={clubInfo.name}
                  maxLength={CLUB_NAME_MAX_LENGTH}
                  onChange={(event) => updateField("name", event.target.value)}
                  onBlur={() => openLookAlikePopupIfNeeded()}
                  placeholder="Society of Automotive Engineers"
                  required
                />
              </label>
              <label className="ch-field">
                <span className="ch-label">Short name <small>shown big on cards</small></span>
                <input
                  className="ch-input"
                  value={clubInfo.shortName}
                  maxLength={CLUB_SHORT_NAME_MAX_LENGTH}
                  onChange={(event) => updateField("shortName", event.target.value)}
                  placeholder="SAE"
                />
              </label>

              <div className="ch-field ch-span-2">
                <span className="ch-label">Category</span>
                <div className="ch-pills" role="group" aria-label="Category">
                  {CLUB_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={clubInfo.category === category}
                      className={`ch-pill ${clubInfo.category === category ? "is-selected" : ""}`}
                      onClick={() => setClubInfo((current) => ({ ...current, category }))}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <label className="ch-field ch-span-2">
                <span className="ch-label">What your club does</span>
                <textarea
                  className="ch-input ch-textarea"
                  value={clubInfo.description}
                  maxLength={CLUB_DESCRIPTION_MAX_LENGTH}
                  onChange={(event) => updateField("description", event.target.value)}
                  placeholder="Who it's for, what you build or do, and why someone should come to a meeting."
                  required
                />
              </label>

              <label className="ch-field">
                <span className="ch-label">When you meet</span>
                <input
                  className="ch-input"
                  value={clubInfo.meetingFrequency}
                  maxLength={CLUB_MEETING_MAX_LENGTH}
                  onChange={(event) => updateField("meetingFrequency", event.target.value)}
                  placeholder="Thursdays 6 PM, ELB 1030"
                />
              </label>
              <label className="ch-field">
                <span className="ch-label">Website or sign-up link <small>optional</small></span>
                <input
                  className="ch-input"
                  type="url"
                  value={clubInfo.link}
                  maxLength={CLUB_LINK_MAX_LENGTH}
                  onChange={(event) => updateField("link", event.target.value)}
                  placeholder="https://victorslink.hellorubric.com/?s=…"
                />
              </label>
              <label className="ch-field">
                <span className="ch-label">Instagram <small>optional</small></span>
                <input
                  className="ch-input"
                  value={clubInfo.instagram}
                  maxLength={CLUB_INSTAGRAM_MAX_LENGTH}
                  onChange={(event) => updateField("instagram", event.target.value)}
                  placeholder="@yourclub"
                />
              </label>

              {/* 7b. "I'm the admin": match the listed name, then say who you are */}
              {isClaiming ? (
                <label className="ch-field ch-span-2 ch-verify">
                  <span className="ch-label">
                    Confirm the club&apos;s official name <small>type it as it&apos;s listed — full name or short name</small>
                  </span>
                  <input
                    className="ch-input"
                    value={typedOfficialName}
                    maxLength={CLUB_NAME_MAX_LENGTH}
                    onChange={(event) => setTypedOfficialName(event.target.value)}
                    placeholder="e.g. Society of Women Engineers"
                    autoComplete="off"
                    required
                  />
                  <span className={`ch-verify-note ${typedNameMatches ? "is-match" : ""}`} aria-live="polite">
                    {readNameMatchNote(typedOfficialName, typedNameMatches)}
                  </span>
                </label>
              ) : null}

              {asksWhoTheyAre ? (
                <>
                  <label className="ch-field">
                    <span className="ch-label">Your name</span>
                    <input
                      className="ch-input"
                      value={officerName}
                      maxLength={OFFICER_NAME_MAX_LENGTH}
                      onChange={(event) => setOfficerName(event.target.value)}
                      placeholder="Jane Doe"
                      autoComplete="name"
                      required
                    />
                  </label>
                  <label className="ch-field">
                    <span className="ch-label">Your role</span>
                    <input
                      className="ch-input"
                      list="club-officer-roles"
                      value={officerRole}
                      maxLength={OFFICER_ROLE_MAX_LENGTH}
                      onChange={(event) => setOfficerRole(event.target.value)}
                      placeholder="President"
                      required
                    />
                    <datalist id="club-officer-roles">
                      {OFFICER_ROLE_SUGGESTIONS.map((role) => <option key={role} value={role} />)}
                    </datalist>
                  </label>
                </>
              ) : null}

              {screen !== "edit" ? (
                <label className="ch-check ch-span-2">
                  <input
                    type="checkbox"
                    checked={isOfficerConfirmed}
                    onChange={(event) => setIsOfficerConfirmed(event.target.checked)}
                  />
                  <span>I&apos;m an officer of this club and allowed to post for it. Fake claims get removed.</span>
                </label>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* 8. Footer buttons */}
        {isFormScreen ? (
          <footer className="ch-modal-foot">
            {firstScreen === "start" ? (
              <button type="button" className="ch-btn" onClick={() => setScreen("start")}>Back</button>
            ) : (
              <button type="button" className="ch-btn" onClick={closeSmoothly}>Cancel</button>
            )}
            <button type="submit" className="ch-btn ch-btn-primary" disabled={isSaving}>
              {isSaving ? "Saving…" : readSubmitLabel(screen)}
            </button>
          </footer>
        ) : null}

        {/* 9. "Is your club one of these?" pop-up */}
        {lookAlikeClubs.length > 0 ? (
          <LookAlikePopup lookAlikeClubs={lookAlikeClubs} onPick={pickDirectoryClub} onKeepMine={keepMyNewClub} />
        ) : null}
      </form>
    </div>
  );
}

// PLUMBING — skip unless debugging

function readSubmitLabel(screen: ClubFormScreen): string {
  if (screen === "claim") return "Claim club";
  if (screen === "edit") return "Save changes";
  return "Register club";
}
