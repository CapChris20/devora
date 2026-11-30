// Account page brain — check login, load the Firestore profile, toggle view/edit, save changes.
// Sign-out lives on the left column under Age / Gender when the profile is in view mode.
// Child components stay free of Firebase writes: the editor drafts fields, and this file saves them.

"use client";

// ===== IMPORTS =====

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
// vocab: onAuthStateChanged = Firebase listener; fires when the user signs in or out
import { onAuthStateChanged, type User } from "firebase/auth";

import {
  auth,
  getAuthErrorMessage,
  getUserProfile,
  signOutUser,
  updateAccountProfile,
  type AccountProfileUpdate,
  type UserProfile,
} from "@/backend/firebase";
import { uploadProfilePhoto } from "@/backend/firebase/storage-upload";

import AccountProfileEditor from "./editor/AccountProfileEditor";
import AccountProfileView from "./profile/AccountProfileView";

// ===== NAMED CONSTANTS =====

const LOGIN_PATH = "/auth/login";
const ONBOARDING_PATH = "/onboarding";
const PROFILE_LOAD_ERROR_MESSAGE = "Could not load your profile. Refresh and try again.";
const LOADING_PROFILE_MESSAGE = "Loading your profile…";
const PROFILE_UPDATED_MESSAGE = "Profile updated.";

// ===== TYPES =====

type AccountSaveInput = {
  update: AccountProfileUpdate;
  photoFile: File | null;
  router: ReturnType<typeof useRouter>;
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  setIsEditing: (isEditing: boolean) => void;
  setIsSaving: (isSaving: boolean) => void;
  setErrorMessage: (message: string) => void;
  setSuccessMessage: (message: string) => void;
};

// ===== HELPER FUNCTIONS =====

function buildAccountProfileWrite(
  update: AccountProfileUpdate,
  photoUrl: string | undefined
): AccountProfileUpdate {
  if (!photoUrl) {
    return { ...update };
  }

  return {
    ...update,
    photoURL: photoUrl,
  };
}

async function resolvePhotoUrlForSave(
  userId: string,
  currentPhotoUrl: string | undefined,
  photoFile: File | null
): Promise<string | undefined> {
  if (!photoFile) {
    return currentPhotoUrl;
  }

  return uploadProfilePhoto(userId, photoFile);
}

async function loadSignedInProfile(
  user: User | null,
  router: ReturnType<typeof useRouter>,
  setProfile: (profile: UserProfile) => void,
  setErrorMessage: (message: string) => void,
  setIsLoading: (isLoading: boolean) => void
): Promise<void> {
  // Signed out: send them to log in. Never show someone else's profile as a stand-in.
  if (!user) {
    router.replace(LOGIN_PATH);
    return;
  }

  try {
    const nextProfile = await getUserProfile(user.uid);
    if (!nextProfile?.onboardingComplete) {
      router.replace(ONBOARDING_PATH);
      return;
    }

    setProfile(nextProfile);
  } catch {
    setErrorMessage(PROFILE_LOAD_ERROR_MESSAGE);
  } finally {
    setIsLoading(false);
  }
}

async function saveEditedAccountProfile(input: AccountSaveInput): Promise<void> {
  const signedInUser = auth.currentUser;

  // Session expired while editing: send them back to log in
  if (!signedInUser) {
    input.router.push(LOGIN_PATH);
    return;
  }

  input.setIsSaving(true);
  input.setErrorMessage("");
  input.setSuccessMessage("");

  try {
    const photoUrl = await resolvePhotoUrlForSave(
      signedInUser.uid,
      input.update.photoURL,
      input.photoFile
    );
    await updateAccountProfile(
      signedInUser.uid,
      buildAccountProfileWrite(input.update, photoUrl)
    );

    const refreshedProfile = await getUserProfile(signedInUser.uid);
    if (refreshedProfile) {
      input.setProfile(refreshedProfile);
    }

    input.setIsEditing(false);
    input.setSuccessMessage(PROFILE_UPDATED_MESSAGE);
  } catch (thrownError) {
    input.setErrorMessage(getAuthErrorMessage(thrownError));
  } finally {
    input.setIsSaving(false);
  }
}

async function signOutAndReturnToLogin(router: ReturnType<typeof useRouter>): Promise<void> {
  if (auth.currentUser) {
    await signOutUser();
  }
  router.push(LOGIN_PATH);
}

// ===== MAIN COMPONENT =====

/**
 * Owns account state: loading, then view or edit, then save or sign out.
 * @returns The account page, a spinner, or a load-error banner
 */
export default function AccountPageContent() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      void loadSignedInProfile(
        user,
        router,
        setProfile,
        setErrorMessage,
        setIsLoading
      );
    });

    return unsubscribe;
  }, [router]);

  const saveProfileChanges = (update: AccountProfileUpdate, photoFile: File | null) => {
    return saveEditedAccountProfile({
      update,
      photoFile,
      router,
      profile,
      setProfile,
      setIsEditing,
      setIsSaving,
      setErrorMessage,
      setSuccessMessage,
    });
  };

  const signOutFromAccount = () => {
    void signOutAndReturnToLogin(router);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <span className="sign-in-spinner" />
        <p className="theme-muted text-sm">{LOADING_PROFILE_MESSAGE}</p>
      </div>
    );
  }

  if (!profile) {
    return <div className="sign-in-error">{errorMessage || PROFILE_LOAD_ERROR_MESSAGE}</div>;
  }

  return (
    <div className="account-page-content">

      {errorMessage ? <div className="sign-in-error">{errorMessage}</div> : null}
      {successMessage ? <div className="account-success-banner">{successMessage}</div> : null}

      {/* Profile stays under the editor popup; Edit opens the dialog instead of swapping pages. */}
      <AccountProfileView
        profile={profile}
        onEdit={() => setIsEditing(true)}
        onSignOut={signOutFromAccount}
      />
      {isEditing ? (
        <AccountProfileEditor
          profile={profile}
          saving={isSaving}
          onCancel={() => {
            setIsEditing(false);
            setErrorMessage("");
          }}
          onSave={saveProfileChanges}
        />
      ) : null}
    </div>
  );
}
