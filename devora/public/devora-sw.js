// Devora service worker — shows push notifications and opens the right page when one is tapped.
// Firebase Cloud Messaging delivers "data-only" messages here; this file turns them into notifications.
// Data fields sent by functions/src/index.ts: title, body, link, tag.
// Kept dependency-free on purpose (no Firebase SDK here, nothing loaded from other sites).

/* eslint-disable no-restricted-globals */

// ===== NAMED CONSTANTS =====

const FALLBACK_TITLE = "Devora";
const FALLBACK_LINK = "/connections";
const NOTIFICATION_ICON = "/icons/icon-192.png";

// ===== HELPER FUNCTIONS =====

// FCM wraps our data under "data"; read it safely whatever the shape
function readPushData(pushEvent) {
  if (!pushEvent.data) return {};
  try {
    const payload = pushEvent.data.json();
    return payload.data || payload;
  } catch {
    return { body: pushEvent.data.text() };
  }
}

// Only ever open pages on Devora itself
function toSameSiteLink(link) {
  if (typeof link !== "string" || !link.startsWith("/") || link.startsWith("//")) return FALLBACK_LINK;
  return link;
}

// ===== EVENTS =====

// Take over right away so a fresh install can show notifications without a reload
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (activateEvent) => activateEvent.waitUntil(self.clients.claim()));

// 1. A push arrives → show it
self.addEventListener("push", (pushEvent) => {
  const data = readPushData(pushEvent);
  const title = data.title || FALLBACK_TITLE;
  pushEvent.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: NOTIFICATION_ICON,
      badge: NOTIFICATION_ICON,
      // Same tag replaces the older notification (e.g. several messages from one chat)
      tag: data.tag || undefined,
      renotify: Boolean(data.tag),
      data: { link: toSameSiteLink(data.link) },
    })
  );
});

// 2. Tap → focus an open Devora tab on that page, or open a new one
self.addEventListener("notificationclick", (clickEvent) => {
  clickEvent.notification.close();
  const link = toSameSiteLink(clickEvent.notification.data && clickEvent.notification.data.link);
  const targetUrl = new URL(link, self.location.origin).href;

  clickEvent.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((openWindows) => {
      for (const openWindow of openWindows) {
        if (openWindow.url.startsWith(self.location.origin) && "focus" in openWindow) {
          openWindow.navigate(targetUrl);
          return openWindow.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});
