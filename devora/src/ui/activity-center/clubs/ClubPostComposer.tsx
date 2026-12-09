// "New club post" pop-up for club officers: Event, Promo or Update.
// Events can also be listed on the Campus Hub Events tab (on by default).
// Styles: club-hub.css (ch- classes).

"use client";

// ===== IMPORTS =====

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, X } from "lucide-react";

import { auth } from "@/backend/firebase/start-firebase";
import { uploadClubPostImage } from "@/backend/firebase/storage-upload";
import {
  CLUB_POST_KINDS,
  CLUB_POST_LOCATION_MAX_LENGTH,
  CLUB_POST_TEXT_MAX_LENGTH,
  CLUB_POST_TIME_MAX_LENGTH,
  CLUB_POST_TITLE_MAX_LENGTH,
  publishClubPost,
} from "@/backend/firebase/club-posts";
import type { Club, ClubPostKind } from "@/types/clubs";
import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import { usePopupMotion } from "@/ui/shared/motion/gsap-motion";
import { useActivityCenter } from "../ActivityCenterContext";
import { CLUB_POPUP_PARTS } from "./ClubFormModal";
import "./club-hub.css";

// ===== NAMED CONSTANTS =====

const SAVE_ERROR_MESSAGE = "That didn't post. Check your connection and try again.";
const DEFAULT_AUTHOR_NAME = "Club officer";

// ===== TYPES =====

type ManagedClub = Pick<Club, "id" | "name" | "shortName">;

type ClubPostComposerProps = {
  managedClubs: ManagedClub[];
  startClubId?: string;
  onClose: () => void;
  onPosted: () => void;
};

// ===== HELPER FUNCTIONS =====

function readAuthorName(): string {
  const currentUser = auth.currentUser;
  return currentUser?.displayName || currentUser?.email?.split("@")[0] || DEFAULT_AUTHOR_NAME;
}

function readPlaceholder(kind: ClubPostKind): string {
  if (kind === "event") return "What's happening, who it's for, and anything people should bring.";
  if (kind === "promo") return "Recruiting? Selling merch? Applications open? Sell it — why should students care?";
  return "Room change, meeting notes, a shout-out…";
}

// ===== MAIN COMPONENT =====

export default function ClubPostComposer({ managedClubs, startClubId, onClose, onPosted }: ClubPostComposerProps) {
  const { postEvent, showToast } = useActivityCenter();
  const [clubId, setClubId] = useState(startClubId ?? managedClubs[0]?.id ?? "");
  const [kind, setKind] = useState<ClubPostKind>("event");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [location, setLocation] = useState("");
  const [link, setLink] = useState("");
  const [alsoListOnEvents, setAlsoListOnEvents] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLFormElement>(null);
  // Spring in on open; switching Event/Promo/Update replays the fields; closing drops away
  const closeWithMotion = usePopupMotion(backdropRef, cardRef, kind, CLUB_POPUP_PARTS);
  const closeSmoothly = () => closeWithMotion(onClose);
  const [errorMessage, setErrorMessage] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  const isEvent = kind === "event";
  const selectedClub = managedClubs.find((club) => club.id === clubId) ?? null;

  // 1. Escape closes
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeWithMotion(onClose);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, closeWithMotion]);

  // 2. Show a preview of the picked flyer (and free the preview when it changes)
  useEffect(() => {
    if (!imageFile) {
      setImagePreviewUrl("");
      return;
    }
    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  // 3. Publish the club post (and the Campus Events listing for events)
  const submitPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedClub || !auth.currentUser) return;
    setErrorMessage("");
    setIsPosting(true);

    try {
      const uploadedImageUrl = imageFile ? await uploadClubPostImage(auth.currentUser.uid, imageFile) : "";
      await publishClubPost({
        clubId: selectedClub.id,
        clubName: selectedClub.name,
        clubShortName: selectedClub.shortName,
        kind,
        title,
        text,
        link,
        imageUrl: uploadedImageUrl,
        eventDate,
        eventTime,
        location,
        authorUid: auth.currentUser.uid,
        authorName: readAuthorName(),
      });
      const shouldListOnEvents = isEvent && alsoListOnEvents;
      if (shouldListOnEvents) await listOnCampusEvents(selectedClub);
      showToast(`Posted to ${selectedClub.shortName}`);
      closeWithMotion(onPosted);
    } catch (thrownValue) {
      const readableMessage = thrownValue instanceof Error && !thrownValue.message.includes("permission")
        ? thrownValue.message
        : SAVE_ERROR_MESSAGE;
      setErrorMessage(readableMessage);
      setIsPosting(false);
    }
  };

  // The Events tab listing is a bonus: if it fails, the club post still counts
  const listOnCampusEvents = async (club: ManagedClub) => {
    try {
      await postEvent({
        title: `${club.shortName}: ${title.trim()}`.slice(0, 200),
        description: text.trim(),
        date: eventDate,
        time: eventTime.trim() || "TBA",
        location: location.trim(),
        tags: ["club"],
        link: link.trim() || undefined,
      });
    } catch (listingError) {
      console.warn("Club event posted, but the Events tab listing failed:", listingError);
    }
  };

  return (
    <div ref={backdropRef} className={`ch-root ch-backdrop ${NB_FONT_CLASS_NAME}`} onClick={closeSmoothly}>
      <form
        ref={cardRef}
        className="ch-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="club-post-title"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => void submitPost(event)}
      >
        {/* Header */}
        <header className="ch-modal-head">
          <div>
            <span className="ch-sticker">Post as your club</span>
            <h2 id="club-post-title" className="ch-title">New club post</h2>
            <p className="ch-muted">Shows on the Clubs tab for every student and on your club&apos;s page.</p>
          </div>
          <button type="button" className="ch-close" aria-label="Close" onClick={closeSmoothly}>
            <X size={22} strokeWidth={2.6} />
          </button>
        </header>

        <div className="ch-modal-body">
          {errorMessage ? <p className="ch-error" role="alert">{errorMessage}</p> : null}

          <div className="ch-grid-2">
            {/* 4. Which club (only when they run more than one) */}
            {managedClubs.length > 1 ? (
              <div className="ch-field ch-span-2">
                <span className="ch-label">Posting for</span>
                <div className="ch-pills" role="group" aria-label="Club">
                  {managedClubs.map((club) => (
                    <button
                      key={club.id}
                      type="button"
                      aria-pressed={club.id === clubId}
                      className={`ch-pill ${club.id === clubId ? "is-selected" : ""}`}
                      onClick={() => setClubId(club.id)}
                    >
                      {club.shortName}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* 5. Kind of post */}
            <div className="ch-field ch-span-2">
              <span className="ch-label">What are you posting?</span>
              <div className="ch-pills" role="group" aria-label="Post type">
                {CLUB_POST_KINDS.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    title={option.hint}
                    aria-pressed={kind === option.key}
                    className={`ch-pill ${kind === option.key ? "is-selected" : ""}`}
                    onClick={() => setKind(option.key)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="ch-muted">{CLUB_POST_KINDS.find((option) => option.key === kind)?.hint}</p>
            </div>

            {/* 6. Title + text */}
            <label className="ch-field ch-span-2">
              <span className="ch-label">Title</span>
              <input
                className="ch-input"
                autoFocus
                value={title}
                maxLength={CLUB_POST_TITLE_MAX_LENGTH}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={isEvent ? "Intro to Arduino workshop" : "We're recruiting for winter!"}
                required
              />
            </label>
            <label className="ch-field ch-span-2">
              <span className="ch-label">Details</span>
              <textarea
                className="ch-input ch-textarea"
                value={text}
                maxLength={CLUB_POST_TEXT_MAX_LENGTH}
                onChange={(event) => setText(event.target.value)}
                placeholder={readPlaceholder(kind)}
                required
              />
            </label>

            {/* 7. Flyer / poster */}
            <div className="ch-field ch-span-2">
              <span className="ch-label">Picture <small>optional — flyer, poster or photo, under 5 MB</small></span>
              {imagePreviewUrl ? (
                <div className="ch-upload-preview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreviewUrl} alt="Your post picture" />
                  <button type="button" className="ch-btn" onClick={() => setImageFile(null)}>Remove</button>
                </div>
              ) : (
                <label className="ch-upload">
                  <ImagePlus size={20} aria-hidden="true" />
                  <span>Add a picture</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/gif,image/webp"
                    onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                  />
                </label>
              )}
            </div>

            {/* 8. Event facts */}
            {isEvent ? (
              <>
                <label className="ch-field">
                  <span className="ch-label">Date</span>
                  <input className="ch-input" type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} required />
                </label>
                <label className="ch-field">
                  <span className="ch-label">Time <small>optional</small></span>
                  <input
                    className="ch-input"
                    value={eventTime}
                    maxLength={CLUB_POST_TIME_MAX_LENGTH}
                    onChange={(event) => setEventTime(event.target.value)}
                    placeholder="6:00–7:30 PM"
                  />
                </label>
                <label className="ch-field">
                  <span className="ch-label">Where</span>
                  <input
                    className="ch-input"
                    value={location}
                    maxLength={CLUB_POST_LOCATION_MAX_LENGTH}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="ELB 1030, or Zoom"
                    required
                  />
                </label>
              </>
            ) : null}

            <label className={`ch-field ${isEvent ? "" : "ch-span-2"}`}>
              <span className="ch-label">Link <small>optional — RSVP, form, Instagram</small></span>
              <input
                className="ch-input"
                type="url"
                value={link}
                onChange={(event) => setLink(event.target.value)}
                placeholder="https://…"
              />
            </label>

            {isEvent ? (
              <label className="ch-check ch-span-2">
                <input type="checkbox" checked={alsoListOnEvents} onChange={(event) => setAlsoListOnEvents(event.target.checked)} />
                <span>Also list it on the Campus Hub Events tab</span>
              </label>
            ) : null}
          </div>
        </div>

        {/* 9. Footer */}
        <footer className="ch-modal-foot">
          <button type="button" className="ch-btn" onClick={closeSmoothly}>Cancel</button>
          <button type="submit" className="ch-btn ch-btn-primary" disabled={isPosting || !selectedClub}>
            {isPosting ? "Posting…" : "Post it"}
          </button>
        </footer>
      </form>
    </div>
  );
}
