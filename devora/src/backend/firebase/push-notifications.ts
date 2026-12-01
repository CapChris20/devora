// Phone / browser push notifications for Devora (Firebase Cloud Messaging, web push).
// Flow: student taps "Turn on notifications" → browser asks permission → we register /devora-sw.js →
// FCM gives this device a token → we save it at users/{uid}/pushTokens/{token} →
// Cloud Functions (functions/src/index.ts) send to those tokens on requests, accepts and messages.
// iPhone: only works once Devora is added to the Home Screen and opened from there (iOS 16.4+).

// ===== IMPORTS =====

import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { deleteToken, getMessaging, getToken, isSupported } from "firebase/messaging";

import { app, db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const SERVICE_WORKER_PATH = "/devora-sw.js";
const PUSH_TOKENS_SUBCOLLECTION = "pushTokens";
// Remembers which uid this browser registered for, so the switch shows the right state
const ENABLED_FOR_UID_STORAGE_KEY = "devora-push-enabled-uid";
const SAVED_TOKEN_STORAGE_KEY = "devora-push-token";

// Public "Web Push certificate" key from Firebase console → Project settings → Cloud Messaging.
// It is public by design (browsers need it). Manipulate here, or set NEXT_PUBLIC_FIREBASE_VAPID_KEY.
const DEVORA_WEB_PUSH_PUBLIC_KEY =
  "BGRx1LFDCMLOQ_gzsGLAbNpy12_-4m5OiyMojgjuuN1n4VdcqjslSkdiQitsB99_5rrMCLfvbrZs9jm0wpcMr2Q";
const WEB_PUSH_PUBLIC_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || DEVORA_WEB_PUSH_PUBLIC_KEY;

// ===== TYPES =====

// What the notification switch should show on this device
export type PushStatus =
  | "unsupported" // browser can't do web push at all
  | "needs-install" // iPhone/iPad in Safari: must Add to Home Screen first
  | "not-configured" // the site's push key hasn't been added yet
  | "blocked" // student said "Block" — only browser settings can undo it
  | "off" // can be turned on
  | "on"; // this device is registered for this student

// ===== HELPER FUNCTIONS =====

function isAppleMobileDevice(): boolean {
  const userAgent = navigator.userAgent;
  const isIphoneOrIpad = /iPhone|iPad|iPod/i.test(userAgent);
  // iPadOS reports itself as a Mac, but Macs don't have touch screens
  const isTouchMac = /Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1;
  return isIphoneOrIpad || isTouchMac;
}

// True when opened from the Home Screen icon instead of a browser tab
function isRunningAsInstalledApp(): boolean {
  const isStandaloneDisplay = window.matchMedia("(display-mode: standalone)").matches;
  const isIosStandalone = Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return isStandaloneDisplay || isIosStandalone;
}

function readStorage(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function writeStorage(key: string, value: string): void {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // Private mode etc. — the switch just won't remember; push still works
  }
}

function describeDevice(): string {
  const userAgent = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "iOS";
  if (/Android/i.test(userAgent)) return "Android";
  if (/Mac/i.test(userAgent)) return "Mac";
  if (/Windows/i.test(userAgent)) return "Windows";
  return "Other";
}

// ===== MAIN FUNCTIONS =====

/**
 * Work out what the notification switch should say for this student on this device.
 */
export async function readPushStatus(userId: string): Promise<PushStatus> {
  if (typeof window === "undefined") return "unsupported";

  // 1. iPhone in a normal Safari tab can't get pushes until installed
  if (isAppleMobileDevice() && !isRunningAsInstalledApp()) return "needs-install";

  // 2. Browser support
  const hasBrowserSupport = "Notification" in window && "serviceWorker" in navigator && (await isSupported());
  if (!hasBrowserSupport) return "unsupported";

  // 3. Site set-up
  if (!WEB_PUSH_PUBLIC_KEY) return "not-configured";

  // 4. Permission + whether this device is saved for this student
  if (Notification.permission === "denied") return "blocked";
  const isSavedForThisStudent = readStorage(ENABLED_FOR_UID_STORAGE_KEY) === userId;
  if (Notification.permission === "granted" && isSavedForThisStudent) return "on";
  return "off";
}

/**
 * Ask permission, register this device, and save its token for the signed-in student.
 * Must be called from a tap/click (browsers block permission prompts otherwise).
 */
export async function turnOnPushNotifications(userId: string): Promise<PushStatus> {
  // 1. Ask the browser
  const permission = await Notification.requestPermission();
  if (permission === "denied") return "blocked";
  if (permission !== "granted") return "off";

  // 2. Register the worker that shows notifications
  const serviceWorkerRegistration = await navigator.serviceWorker.register(SERVICE_WORKER_PATH);

  // 3. Get this device's FCM token
  const token = await getToken(getMessaging(app), {
    vapidKey: WEB_PUSH_PUBLIC_KEY,
    serviceWorkerRegistration,
  });
  if (!token) return "off";

  // 4. Save it under my profile (Cloud Functions read these to send alerts)
  await setDoc(doc(db, "users", userId, PUSH_TOKENS_SUBCOLLECTION, token), {
    token,
    device: describeDevice(),
    updatedAt: serverTimestamp(),
  });
  writeStorage(ENABLED_FOR_UID_STORAGE_KEY, userId);
  writeStorage(SAVED_TOKEN_STORAGE_KEY, token);
  return "on";
}

/**
 * Stop notifications on this device for this student.
 */
export async function turnOffPushNotifications(userId: string): Promise<PushStatus> {
  const savedToken = readStorage(SAVED_TOKEN_STORAGE_KEY);
  if (savedToken) {
    await deleteDoc(doc(db, "users", userId, PUSH_TOKENS_SUBCOLLECTION, savedToken)).catch(() => undefined);
  }
  await deleteToken(getMessaging(app)).catch(() => undefined);
  writeStorage(ENABLED_FOR_UID_STORAGE_KEY, "");
  writeStorage(SAVED_TOKEN_STORAGE_KEY, "");
  return "off";
}

/**
 * Before signing out, remove this device's token so the next person on this browser
 * doesn't get the previous student's notifications.
 */
export async function forgetPushTokenOnSignOut(userId: string): Promise<void> {
  if (readStorage(ENABLED_FOR_UID_STORAGE_KEY) !== userId) return;
  await turnOffPushNotifications(userId).catch(() => undefined);
}
