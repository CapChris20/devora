// Post-onboarding welcome screen — greets the student by name.
// Links them to the Discovery Grid once the profile is confirmed complete.
// OnboardingForm router.push’s here after a successful Finish save.

"use client";

// ===== IMPORTS =====

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { LayoutGrid } from "lucide-react";

import { auth, getUserProfile, type UserProfile } from "@/backend/firebase";
import SignInPageLayout from "@/ui/auth/layout/SignInPageLayout";
import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import "./onboarding-poster.css";

// ===== NAMED CONSTANTS =====

const LOGIN_PATH = "/auth/login";
const ONBOARDING_PATH = "/onboarding";
const DISCOVERY_PATH = "/find-students";
const WELCOME_NAME_FALLBACK = "there";
// Manipulate here: greeting word, and the sticker on the card's top edge
const WELCOME_HEADING_WORD = "Welcome,";
const WELCOME_STICKER_TEXT = "You're in";
const WELCOME_BODY =
  "Your profile is live. Head to the Discovery Grid to find friends, colleagues, and people in your career niche across CECS.";
const DISCOVERY_BUTTON_LABEL = "Go find your people";

// ===== HELPER FUNCTIONS =====

function readWelcomeName(profile: UserProfile): string {
  // Prefer displayName, then firstName, then a friendly fallback.
  // vocab: || = use the first truthy name string
  // Manipulate here: change WELCOME_NAME_FALLBACK if the greeting should say something else
  return profile.displayName || profile.firstName || WELCOME_NAME_FALLBACK;
}

async function loadWelcomeNameForSignedInStudent(
  user: User | null,
  router: ReturnType<typeof useRouter>,
  setWelcomeName: (welcomeName: string) => void,
  setIsLoading: (isLoading: boolean) => void
): Promise<void> {
  // Not signed in — send them to login.
  if (!user) {
    router.replace(LOGIN_PATH);
    return;
  }

  try {
    // vocab: getUserProfile = load users/{uid} from Firestore
    const profile = await getUserProfile(user.uid);
    // Bookmarking this page before Finish should bounce back to the form.
    // vocab: ?. = if profile is null, skip the field
    // vocab / profile field: onboardingComplete = true after Finish on the wizard
    if (!profile?.onboardingComplete) {
      router.replace(ONBOARDING_PATH);
      return;
    }

    setWelcomeName(readWelcomeName(profile));
  } finally {
    // Always hide the spinner once the auth check finishes.
    // vocab: finally = runs after try/catch either way
    setIsLoading(false);
  }
}

// ===== MAIN COMPONENT =====

/**
 * Congrats screen after Finish onboarding, then a link into Discovery.
 * @returns The welcome card, or a spinner while the profile name loads
 */
export default function WelcomeScreen() {
  // vocab: useRouter = Next.js helper that lets us redirect if they should not be here
  const router = useRouter();
  // vocab: useState = store a value and re-render when the setter is called
  const [welcomeName, setWelcomeName] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Verify login and onboarding status; redirect if the profile is not complete.
  // vocab: useEffect = run side effects after render (here: subscribe to Firebase auth)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // vocab: async = this check waits on Firestore before we paint the name
      void loadWelcomeNameForSignedInStudent(user, router, setWelcomeName, setIsLoading);
    });

    // vocab: return unsubscribe — React runs this cleanup when the component unmounts
    return unsubscribe;
  }, [router]);

  if (isLoading) {
    return (
      <SignInPageLayout bare>
        <div className={`ob-stage ${NB_FONT_CLASS_NAME}`}>
          <div className="ob-card ob-loading">
            <span className="sign-in-spinner" />
          </div>
        </div>
      </SignInPageLayout>
    );
  }

  return (
    <SignInPageLayout bare>
      {/* Poster card in the same style as login and onboarding (onboarding-poster.css) */}
      <div className={`ob-stage ${NB_FONT_CLASS_NAME}`}>
        <div className="ob-backer" aria-hidden="true" />
        <div className="ob-card ob-welcome">
          <span className="ob-sticker">{WELCOME_STICKER_TEXT}</span>

          {/* 1. Party badge */}
          <span className="ob-welcome-burst" aria-hidden="true">🎉</span>

          {/* 2. "Welcome, Chris!" with the name on a gradient band */}
          <h1 className="ob-headline">
            <span className="ob-word">{WELCOME_HEADING_WORD}</span>{" "}
            <span className="ob-band-word">
              <span className="ob-band" aria-hidden="true" />
              <span className="ob-word">{`${welcomeName}!`}</span>
            </span>
          </h1>

          {/* 3. What to do next */}
          <p className="ob-welcome-body">{WELCOME_BODY}</p>
          <Link href={DISCOVERY_PATH} className="ob-btn ob-btn-primary">
            <LayoutGrid size={20} strokeWidth={2.6} />
            <span>{DISCOVERY_BUTTON_LABEL}</span>
          </Link>
        </div>
      </div>
    </SignInPageLayout>
  );
}
