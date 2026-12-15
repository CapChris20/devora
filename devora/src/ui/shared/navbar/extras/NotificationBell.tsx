// Bell in the top bar: unread count badge + a drop-down of the newest alerts
// (connection requests, messages, club posts, study group chats — written by Cloud Functions to users/{uid}/notifications).
// Opening the drop-down marks everything shown as read. Styles: nav-extras.css (nx- classes).
// The panel is drawn on <body> (a portal) with fixed coordinates measured from the bell, so the navbar's
// card can't clip it: under the bell on desktop, a full-width sheet with side margins on phones.

"use client";

// ===== IMPORTS =====

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import gsap from "gsap";
import { Bell, Megaphone, MessageCircle, UserPlus, Users, type LucideIcon } from "lucide-react";

import { markNotificationsRead, watchMyNotifications, type InAppNotification } from "@/backend/firebase/in-app-notifications";
import { formatTimeAgo } from "@/ui/activity-center/posts/PostCard";

// ===== NAMED CONSTANTS =====

const MAX_BADGE_NUMBER = 9;
// Manipulate here: below this width the panel becomes a full-width sheet
const PHONE_MAX_WIDTH = 640;
// Space between the screen edge and the sheet on phones, and between the bell and the panel
const SCREEN_EDGE_GAP_PX = 12;
const GAP_BELOW_BELL_PX = 12;

// ===== HELPER FUNCTIONS =====

function readBadgeText(unreadCount: number): string {
  if (unreadCount > MAX_BADGE_NUMBER) return `${MAX_BADGE_NUMBER}+`;
  return String(unreadCount);
}

// Pick a small icon from where the alert leads
function pickNotificationIcon(link: string): LucideIcon {
  const lowerLink = link.toLowerCase();
  if (lowerLink.includes("message")) return MessageCircle;
  if (lowerLink.includes("connection")) return UserPlus;
  if (lowerLink.includes("group")) return Users;
  if (lowerLink.includes("club")) return Megaphone;
  return Bell;
}

// Fixed position for the panel, measured from the bell button
function measurePanelPosition(bellButton: HTMLButtonElement): CSSProperties {
  const bellBox = bellButton.getBoundingClientRect();
  const top = bellBox.bottom + GAP_BELOW_BELL_PX;
  const isPhone = window.innerWidth < PHONE_MAX_WIDTH;
  if (isPhone) return { top, left: SCREEN_EDGE_GAP_PX, right: SCREEN_EDGE_GAP_PX };
  const rightEdgeGap = Math.max(SCREEN_EDGE_GAP_PX, window.innerWidth - bellBox.right);
  return { top, right: rightEdgeGap };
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
      const clickedTarget = event.target as Node;
      const clickedInside = wrapRef.current?.contains(clickedTarget) || panelRef.current?.contains(clickedTarget);
      if (!clickedInside) setIsOpen(false);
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

  // 5. Keep the panel lined up with the bell (opening, resizing, rotating the phone)
  const [panelPosition, setPanelPosition] = useState<CSSProperties>({});
  useEffect(() => {
    if (!isOpen) return;
    const placePanel = () => {
      if (bellRef.current) setPanelPosition(measurePanelPosition(bellRef.current));
    };
    placePanel();
    window.addEventListener("resize", placePanel);
    window.addEventListener("scroll", placePanel, { passive: true });
    return () => {
      window.removeEventListener("resize", placePanel);
      window.removeEventListener("scroll", placePanel);
    };
  }, [isOpen]);

  // 6. Opening marks them read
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

      {isOpen ? createPortal(
        <div ref={panelRef} className="nx-panel" style={panelPosition} role="dialog" aria-label="Notifications">
          <div className="nx-panel-head">
            <p className="nx-panel-title">Notifications</p>
            {unreadCount > 0 ? <span className="nx-new-chip">{unreadCount} new</span> : null}
          </div>
          {notifications.length === 0 ? <p className="nx-empty">You&apos;re all caught up. New requests, messages and club posts show up here.</p> : null}
          <ul className="nx-list">
            {notifications.map((notification) => {
              const NotificationIcon = pickNotificationIcon(notification.link);
              return (
                <li key={notification.id}>
                  <Link href={notification.link || "/"} className={`nx-item ${notification.isRead ? "" : "is-unread"}`} onClick={() => setIsOpen(false)}>
                    <span className="nx-item-icon" aria-hidden="true"><NotificationIcon size={17} /></span>
                    <span className="nx-item-text">
                      <span className="nx-item-title">{notification.title}</span>
                      <span className="nx-item-body">{notification.body}</span>
                    </span>
                    <span className="nx-item-time">{formatTimeAgo(notification.createdAtMs)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>,
        document.body
      ) : null}
    </div>
  );
}
