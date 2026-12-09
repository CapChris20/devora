// Bell in the top bar: unread count badge + a drop-down of the newest alerts
// (connection requests, messages, club posts, study group chats — written by Cloud Functions to users/{uid}/notifications).
// Opening the drop-down marks everything shown as read. Styles: nav-extras.css (nx- classes).

"use client";

// ===== IMPORTS =====

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { Bell } from "lucide-react";

import { markNotificationsRead, watchMyNotifications, type InAppNotification } from "@/backend/firebase/in-app-notifications";
import { formatTimeAgo } from "@/ui/activity-center/posts/PostCard";

// ===== NAMED CONSTANTS =====

const MAX_BADGE_NUMBER = 9;

// ===== HELPER FUNCTIONS =====

function readBadgeText(unreadCount: number): string {
  if (unreadCount > MAX_BADGE_NUMBER) return `${MAX_BADGE_NUMBER}+`;
  return String(unreadCount);
}

// ===== MAIN COMPONENT =====

export default function NotificationBell({ myUid }: { myUid: string }) {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);
  const previousUnreadRef = useRef(0);

  const unreadNotifications = notifications.filter((notification) => !notification.isRead);
  const unreadCount = unreadNotifications.length;

  // 1. Live list of my alerts
  useEffect(() => {
    if (!myUid) return;
    return watchMyNotifications(myUid, setNotifications);
  }, [myUid]);

  // 2. Bell wiggles when a new alert arrives
  useEffect(() => {
    const gotNewAlert = unreadCount > previousUnreadRef.current;
    previousUnreadRef.current = unreadCount;
    const canWiggle = gotNewAlert && bellRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canWiggle) return;
    gsap.fromTo(bellRef.current, { rotation: -18 }, { rotation: 0, duration: 0.9, ease: "elastic.out(1.2, 0.25)" });
  }, [unreadCount]);

  // 3. Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  // 4. Drop-down springs open
  useEffect(() => {
    const canAnimate = isOpen && panelRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canAnimate) return;
    gsap.fromTo(panelRef.current, { y: -10, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.35, ease: "back.out(1.8)", clearProps: "transform" });
  }, [isOpen]);

  // 5. Opening marks them read
  const toggleOpen = () => {
    const willOpen = !isOpen;
    setIsOpen(willOpen);
    if (willOpen && unreadCount > 0) {
      void markNotificationsRead(myUid, unreadNotifications.map((notification) => notification.id)).catch(() => undefined);
    }
  };

  if (!myUid) return null;

  return (
    <div ref={wrapRef} className="nx-wrap">
      <button
        ref={bellRef}
        type="button"
        className="nav-icon-btn relative touch-manipulation"
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} new)` : "Notifications"}
        aria-expanded={isOpen}
        onClick={toggleOpen}
      >
        <Bell size={19} />
        {unreadCount > 0 ? <span className="nx-badge">{readBadgeText(unreadCount)}</span> : null}
      </button>

      {isOpen ? (
        <div ref={panelRef} className="nx-panel" role="dialog" aria-label="Notifications">
          <p className="nx-panel-title">Notifications</p>
          {notifications.length === 0 ? <p className="nx-empty">You&apos;re all caught up. New requests, messages and club posts show up here.</p> : null}
          <ul className="nx-list">
            {notifications.map((notification) => (
              <li key={notification.id}>
                <Link href={notification.link || "/"} className={`nx-item ${notification.isRead ? "" : "is-unread"}`} onClick={() => setIsOpen(false)}>
                  <span className="nx-item-title">{notification.title}</span>
                  <span className="nx-item-body">{notification.body}</span>
                  <span className="nx-item-time">{formatTimeAgo(notification.createdAtMs)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
