// One Discovery Grid profile card — per DISCOVERY_GRID.md § 4.5.
// Paper face, 2px ink border, radius 16, padding 0 28px 26px, gradient hard shadow (7px).
// Band with dot texture over family gradient, 112px avatar with gradient ring,
// Unbounded 800 uppercase name, short major + year, socials, tags, looking for, and View profile.

"use client";

// ===== IMPORTS =====

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Users } from "lucide-react";

import type { DiscoveryProfile } from "../mock-profiles";
import { getMockInitials } from "../mock-profiles";
import { GithubIcon, InstagramIcon, LinkedinIcon, DiscordIcon } from "./DiscoverySocialIcons";
import { sanitizeSocialProfileUrl } from "@/backend/firebase/safe-http-url";
import { useIsOnline } from "@/ui/shared/people/useIsOnline";

// ===== TYPES =====

type DiscoveryProfileCardProps = {
  profile: DiscoveryProfile;
  onView: (profile: DiscoveryProfile) => void;
  isRequested?: boolean;
  index?: number;
  // What this student shares with me ("Same major", "Hiking") — from DiscoveryGridContent
  inCommon?: string[];
};

// ===== NAMED CONSTANTS =====

const SOCIAL_LINK_META: Array<{
  key: "github" | "linkedin" | "instagram" | "discord";
  label: string;
  Icon: typeof GithubIcon;
}> = [
  { key: "github", label: "GitHub", Icon: GithubIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedinIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
  { key: "discord", label: "Discord", Icon: DiscordIcon },
];

// ===== MAIN COMPONENT =====

/**
 * One student card in the discovery grid (§ 4.5).
 */
export default function DiscoveryProfileCard({
  profile,
  onView,
  isRequested = false,
  index = 0,
  inCommon = [],
}: DiscoveryProfileCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [photoFailed, setPhotoFailed] = useState(false);
  const isOnline = useIsOnline(profile.id);

  // cyan and gold -> ember; purple and pink -> rose per § 4.5
  const isRose = profile.accent === "pink" || profile.accent === "purple";
  const familyClass = isRose ? "fam-rose" : "";

  const initials = getMockInitials(profile.displayName);
  const trimmedPhoto = profile.photoUrl?.trim();
  const showPhoto = Boolean(trimmedPhoto) && !photoFailed;

  // First two career niches plus first interest per § 4.5 item 6
  const tags = [
    ...(profile.careerNiche || []).slice(0, 2),
    ...(profile.casualInterests || []).slice(0, 1),
  ];

  // Looking for: first two values joined by "or", lowercase per § 4.5 item 7
  const lookingForText =
    profile.lookingFor && profile.lookingFor.length > 0
      ? `Looking for ${profile.lookingFor.slice(0, 2).join(" or ").toLowerCase()}`
      : null;

  const availableSocials = SOCIAL_LINK_META.filter((item) =>
    Boolean(sanitizeSocialProfileUrl(profile.links[item.key], item.key))
  );

  return (
    <motion.article
      className={`pcard ${familyClass}`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index, 11) * 0.05,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {/* 1. Band (88px, dot texture over family gradient, top radius 14px) */}
      <div className="pband" aria-hidden="true" />

      {/* 2. Avatar (112px, 5px gradient ring, overlaps band by 60px) */}
      <div className="pavatar-wrap">
      <div className="pavatar">
        {showPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={trimmedPhoto}
            alt={`${profile.displayName}'s profile photo`}
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {isOnline ? <span className="pavatar-online" role="img" aria-label="Online now" /> : null}
      </div>

      {/* 3. Name (Unbounded 800 uppercase 21px) */}
      <h2 className="pname">{profile.displayName}</h2>

      {/* 4. Major and year ("CIS, Junior", short major in bold) */}
      <p className="pmeta">
        <b>{profile.majorShort || profile.major}</b>, {profile.classRank}
      </p>

      {/* In common with me */}
      {inCommon.length > 0 ? (
        <p className="pcommon">
          <span aria-hidden="true">✦</span> {inCommon.slice(0, 2).join(" · ")}
        </p>
      ) : null}

      {/* Courses badges */}
      {profile.courses && profile.courses.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1 mt-1 mb-1">
          {profile.courses.slice(0, 3).map((c) => (
            <span
              key={c}
              className="inline-flex items-center px-1.5 py-0.5 rounded-[5px] border border-[#0a0a0a] dark:border-white/30 bg-[#faf8f5] dark:bg-[#1a1328] font-mono text-[9.5px] font-black uppercase text-[#0a0a0a] dark:text-neutral-200 shadow-[1px_1px_0px_#0a0a0a] dark:shadow-[1px_1px_0px_#000000]"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      {/* 5. Socials (40px ink-outlined circles, hover fills with family gradient) */}
      {availableSocials.length > 0 && (
        <div className="psocial">
          {availableSocials.map(({ key, label, Icon }) => (
            <a
              key={key}
              href={sanitizeSocialProfileUrl(profile.links[key], key)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${profile.displayName} on ${label}`}
              onClick={(e) => e.stopPropagation()}
            >
              <Icon size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}

      {/* 6. Tags (first two niches + first interest, 28px paper-2 pills) */}
      {tags.length > 0 && (
        <div className="ptags">
          {tags.map((tag, i) => (
            <span key={i} className="ptag">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* 7. Looking for ("Looking for friend or campus events") */}
      {lookingForText && (
        <div className="plook">
          <Users size={16} aria-hidden="true" />
          <span>{lookingForText}</span>
        </div>
      )}

      {/* 8. Requested indicator if already requested */}
      {isRequested && (
        <div className="requested">
          <Check size={16} strokeWidth={3} aria-hidden="true" />
          <span>Requested</span>
        </div>
      )}

      {/* 9. View profile button (48px, pinned to bottom, hover fills with family gradient) */}
      <button
        type="button"
        className="btn btn-ink pview"
        onClick={() => onView(profile)}
        aria-label={`View ${profile.displayName}'s profile`}
      >
        View profile
      </button>
    </motion.article>
  );
}
