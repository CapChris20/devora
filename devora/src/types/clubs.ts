// Types for CECS Clubs in the Campus Hub.

import type { Timestamp } from "firebase/firestore";

export type ClubCategory =
  | "Professional"
  | "Academic"
  | "Social"
  | "Competitive";

export type ClubPost = {
  id: string;
  clubId: string;
  authorUid: string;
  authorName: string;
  authorEmail?: string;
  authorPhoto?: string;
  text: string;
  timestamp: Timestamp | Date | string | null;
};

export type Club = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  category: ClubCategory;
  meetingFrequency: string;
  link?: string;
  logoUrl?: string;
  followerCount: number;
  memberCount: number;
  latestPost?: {
    text: string;
    authorName: string;
    timestamp: Timestamp | Date | string | null;
  } | null;
  createdAt?: Timestamp | Date | string | null;
  // Student officers who registered/claimed the club on Devora. Only they can post for it.
  managerUids?: string[];
  instagram?: string;
  // The officer who claimed/registered it, shown as "Run by Jane Doe · President"
  officerName?: string;
  officerRole?: string;
};

// What a club post is for: a quick note, an event (date/time/place), or a promo (recruiting, merch, signups)
export type ClubPostKind = "update" | "event" | "promo";

// A post in /clubPosts — shown on the Clubs tab feed and on the club's own page
export type ClubFeedPost = {
  id: string;
  clubId: string;
  clubName: string;
  clubShortName: string;
  kind: ClubPostKind;
  title: string;
  text: string;
  link: string | null;
  // Flyer/poster uploaded to Firebase Storage (null when the post has no picture)
  imageUrl: string | null;
  eventDate: string | null;
  eventTime: string | null;
  location: string | null;
  authorUid: string;
  authorName: string;
  createdAt: Date | null;
};
