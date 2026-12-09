// Messages page content (/messages): 1:1 DMs laid out like a normal chat app (iMessage / Messenger):
// chat list with search on the left, open chat on the right (one pane at a time on phones),
// grouped bubbles with day/time dividers, and a pill composer where Enter sends. Styles: messages.css (ms-).
// Live Firestore data (conversations.ts). /messages?with={uid} opens — or starts — the chat with that
// connected classmate, which is where the Connections "Message" button sends you.
// Flow: sign-in → listen to my inbox → (optional) open the ?with= chat → listen to the open chat → send.
// Extras: "typing…" (a throttled timestamp on the conversation) and "Seen" (the other student's readAt).

"use client";

// ===== IMPORTS =====

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, ChevronLeft, Search } from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";

import {
  auth,
  getUserProfile,
  isConversationUnread,
  findDeactivatedAccounts,
  hideConversationsWithDeactivatedPeople,
  listIncomingConnectionRequests,
  listOutgoingConnectionRequests,
  markConversationRead,
  openConversationWith,
  sendDirectMessage,
  setTypingStatus,
  watchConversationMessages,
  watchMyConversations,
  MAX_MESSAGE_LENGTH,
  type ConnectionPersonSummary,
  type ConversationPerson,
  type ConversationRecord,
  type DirectMessageRecord,
} from "@/backend/firebase";
import { NbCard, NbLinkButton } from "@/ui/shared/design-law/nb-parts";
import PushNotificationPrompt from "@/ui/shared/notifications/PushNotificationPrompt";
import { usePopNewestBubble } from "@/ui/shared/motion/gsap-motion";
import { useIsOnline } from "@/ui/shared/people/useIsOnline";
import MessageReactionChips, { heartOnDoubleClick } from "./MessageReactions";
import "./messages.css";

// ===== NAMED CONSTANTS =====

const WITH_PARAM = "with";
const CONNECTIONS_PATH = "/connections";
const NOT_CONNECTED_MESSAGE =
  "You can only message classmates you're connected with. Send them a request on the Discovery Grid first.";
const OPEN_CHAT_ERROR_MESSAGE = "Couldn't open that chat. Try again from Connections.";
const LOAD_ERROR_MESSAGE = "Couldn't load your messages. Refresh to try again.";
const SEND_ERROR_MESSAGE = "Message didn't send. Try again.";
// Manipulate here: messages closer together than this (same sender) share one bubble group
const GROUP_GAP_MS = 5 * 60 * 1000;
// Manipulate here: a gap this long gets a centered time divider, like "Today 6:07 PM"
const TIME_DIVIDER_GAP_MS = 30 * 60 * 1000;
const AVATAR_TONE_COUNT = 4;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const MAX_SEARCH_LENGTH = 60;
const UNKNOWN_PERSON: ConversationPerson = { name: "CECS student", major: "", year: "", photoUrl: "" };
// Manipulate here: how often a typing student re-pings, and how long a ping counts as "still typing"
const TYPING_PING_INTERVAL_MS = 3000;
const TYPING_FRESH_FOR_MS = 10000;
// How often the screen re-checks whether "typing…" has gone stale
const TYPING_RECHECK_MS = 2000;

// ===== HELPER FUNCTIONS =====

function formatTime(milliseconds: number): string {
  return new Date(milliseconds).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function isSameCalendarDay(firstMs: number, secondMs: number): boolean {
  return new Date(firstMs).toDateString() === new Date(secondMs).toDateString();
}

// Chat list time: "6:07 PM" today, "Yesterday", "Mon" this week, else "Dec 8"
function formatListTime(milliseconds: number): string {
  if (!milliseconds) return "";
  const nowMs = Date.now();
  if (isSameCalendarDay(milliseconds, nowMs)) return formatTime(milliseconds);
  if (isSameCalendarDay(milliseconds, nowMs - ONE_DAY_MS)) return "Yesterday";
  const isThisWeek = nowMs - milliseconds < 6 * ONE_DAY_MS;
  if (isThisWeek) return new Date(milliseconds).toLocaleDateString("en-US", { weekday: "short" });
  return new Date(milliseconds).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Divider in the chat: "Today 6:07 PM", "Yesterday 4:19 PM", "Mon, Dec 8 4:19 PM"
function formatDividerLabel(milliseconds: number): string {
  const nowMs = Date.now();
  const time = formatTime(milliseconds);
  if (isSameCalendarDay(milliseconds, nowMs)) return `Today ${time}`;
  if (isSameCalendarDay(milliseconds, nowMs - ONE_DAY_MS)) return `Yesterday ${time}`;
  const day = new Date(milliseconds).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return `${day} ${time}`;
}

// Same colour for the same person every time (based on their name)
function avatarToneFor(personName: string): number {
  let letterSum = 0;
  for (const letter of personName) letterSum += letter.charCodeAt(0);
  return letterSum % AVATAR_TONE_COUNT;
}

function readInitials(personName: string): string {
  return personName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

function readFirstName(personName: string): string {
  return personName.split(" ")[0] || personName;
}

// Should this message start a new group / get a time divider above it?
function readMessagePlacement(messages: DirectMessageRecord[], index: number) {
  const message = messages[index];
  const previous = messages[index - 1];
  const next = messages[index + 1];
  const needsDivider = !previous
    || !isSameCalendarDay(previous.sentAtMs, message.sentAtMs)
    || message.sentAtMs - previous.sentAtMs > TIME_DIVIDER_GAP_MS;
  const joinsPrevious = Boolean(previous) && !needsDivider
    && previous.senderId === message.senderId
    && message.sentAtMs - previous.sentAtMs < GROUP_GAP_MS;
  const nextNeedsDivider = !next
    || !isSameCalendarDay(message.sentAtMs, next.sentAtMs)
    || next.sentAtMs - message.sentAtMs > TIME_DIVIDER_GAP_MS;
  const joinsNext = Boolean(next) && !nextNeedsDivider
    && next.senderId === message.senderId
    && next.sentAtMs - message.sentAtMs < GROUP_GAP_MS;
  return { needsDivider, isGroupStart: !joinsPrevious, isGroupEnd: !joinsNext };
}

// Round avatar: their photo, or initials on a Devora gradient
function PersonAvatar({ person, size = "list", uid = "" }: { person: ConversationPerson; size?: "list" | "header" | "small"; uid?: string }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  // Green dot when they're online (only checked when a uid is passed)
  const isOnline = useIsOnline(uid);
  const photoUrl = person.photoUrl?.trim();
  const showPhoto = Boolean(photoUrl) && !photoFailed;
  const sizeClassName = size === "list" ? "" : `is-${size}`;

  return (
    <span className="ms-avatar-wrap">
      <span aria-hidden="true" className={`ms-avatar ${sizeClassName} ms-tone-${avatarToneFor(person.name)}`}>
        {showPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="" onError={() => setPhotoFailed(true)} />
        ) : (
          readInitials(person.name)
        )}
      </span>
      {isOnline ? <span className="ms-online" role="img" aria-label="Online now" /> : null}
    </span>
  );
}

// The other student in a 1:1 conversation
function readOtherPerson(conversation: ConversationRecord, myUid: string): ConversationPerson {
  const otherUid = conversation.participantIds.find((uid) => uid !== myUid) ?? "";
  return conversation.people[otherUid] ?? UNKNOWN_PERSON;
}

function readOtherUid(conversation: ConversationRecord, myUid: string): string {
  return conversation.participantIds.find((uid) => uid !== myUid) ?? "";
}

// A typing ping only counts for a few seconds, so a closed tab never leaves "typing…" stuck on
function isTypingPingFresh(typingAtMs: number | undefined, nowMs: number): boolean {
  if (!typingAtMs) return false;
  return nowMs - typingAtMs < TYPING_FRESH_FOR_MS;
}

// ?with=uid from the address bar, read once on load (no Suspense boundary needed)
function readWithParam(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get(WITH_PARAM)?.trim() ?? "";
}

// The other student's card from an ACCEPTED connection between us, or null if we're not connected
async function findAcceptedConnection(myUid: string, otherUid: string): Promise<ConnectionPersonSummary | null> {
  // A deactivated account can't be messaged
  const deactivatedUserIds = await findDeactivatedAccounts([otherUid]);
  if (deactivatedUserIds.has(otherUid)) return null;

  const [incoming, outgoing] = await Promise.all([
    listIncomingConnectionRequests(myUid),
    listOutgoingConnectionRequests(myUid),
  ]);
  const acceptedFromThem = incoming.find((request) => request.status === "accepted" && request.fromUid === otherUid);
  if (acceptedFromThem) return acceptedFromThem.from;
  const acceptedFromMe = outgoing.find((request) => request.status === "accepted" && request.toUid === otherUid);
  if (acceptedFromMe) return acceptedFromMe.to;
  return null;
}

async function buildMySummary(signedInUid: string): Promise<ConnectionPersonSummary> {
  const myProfile = await getUserProfile(signedInUid);
  const typedName = `${myProfile?.firstName ?? ""} ${myProfile?.lastName ?? ""}`.trim();
  return {
    uid: signedInUid,
    name: myProfile?.displayName || typedName,
    major: myProfile?.major ?? "",
    year: myProfile?.classRank ?? "",
    photoUrl: myProfile?.photoURL ?? "",
  };
}

// ===== MAIN COMPONENT =====

export default function MessagesScreen() {
  const [myUid, setMyUid] = useState("");
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState("");
  const [isChatOpenOnPhone, setIsChatOpenOnPhone] = useState(false);
  const [messages, setMessages] = useState<DirectMessageRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [chatSearch, setChatSearch] = useState("");
  const threadRef = useRef<HTMLOListElement>(null);
  const draftBoxRef = useRef<HTMLTextAreaElement>(null);
  // Typing bookkeeping: when I last pinged, and which chat I told I'm typing in
  const lastTypingPingMsRef = useRef(0);
  const typingConversationIdRef = useRef("");
  // Ticks so "typing…" disappears on its own once a ping goes stale
  const [nowMs, setNowMs] = useState(() => Date.now());
  // New messages pop in from the sender's side (GSAP)
  usePopNewestBubble(threadRef, messages.length, ".ms-bubble");

  // 1. Sign-in → live inbox → open the ?with= chat if there is one
  useEffect(() => {
    let stopWatchingInbox: (() => void) | null = null;

    // Find or start the chat with one connected classmate, then select it
    const openChatWith = async (signedInUid: string, otherUid: string) => {
      try {
        const otherPerson = await findAcceptedConnection(signedInUid, otherUid);
        if (!otherPerson) {
          setErrorMessage(NOT_CONNECTED_MESSAGE);
          return;
        }
        const me = await buildMySummary(signedInUid);
        const conversationId = await openConversationWith(me, otherPerson);
        setSelectedId(conversationId);
        setIsChatOpenOnPhone(true);
        setErrorMessage("");
      } catch {
        setErrorMessage(OPEN_CHAT_ERROR_MESSAGE);
      }
    };

    const stopWatchingAuth = onAuthStateChanged(auth, (user) => {
      stopWatchingInbox?.();
      stopWatchingInbox = null;
      if (!user) {
        setIsLoading(false);
        return;
      }
      setMyUid(user.uid);

      stopWatchingInbox = watchMyConversations(
        user.uid,
        (nextConversations) => {
          void hideConversationsWithDeactivatedPeople(nextConversations, user.uid)
            .catch(() => nextConversations)
            .then((visibleConversations) => {
              setConversations(visibleConversations);
              setIsLoading(false);
            });
        },
        () => {
          setErrorMessage(LOAD_ERROR_MESSAGE);
          setIsLoading(false);
        }
      );

      const otherUid = readWithParam();
      if (otherUid && otherUid !== user.uid) void openChatWith(user.uid, otherUid);
    });

    return () => {
      stopWatchingAuth();
      stopWatchingInbox?.();
    };
  }, []);

  // 2. Live messages for whichever chat is open
  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    return watchConversationMessages(selectedId, setMessages, () => setErrorMessage(LOAD_ERROR_MESSAGE));
  }, [selectedId]);

  // 3. Opening a chat (or a new message arriving in it) marks it read
  const selectedConversation = conversations.find((conversation) => conversation.id === selectedId);
  const isSelectedUnread = selectedConversation ? isConversationUnread(selectedConversation, myUid) : false;
  useEffect(() => {
    if (selectedId && myUid && isSelectedUnread) {
      markConversationRead(selectedId, myUid).catch(() => undefined);
    }
  }, [selectedId, myUid, isSelectedUnread]);

  // Keep the newest message in view when switching chats or sending
  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [selectedId, messages.length]);

  // The message box grows with what you type (up to its max height)
  useEffect(() => {
    const draftBox = draftBoxRef.current;
    if (!draftBox) return;
    draftBox.style.height = "auto";
    draftBox.style.height = `${draftBox.scrollHeight}px`;
  }, [draft]);

  const openConversation = (conversationId: string) => {
    setSelectedId(conversationId);
    setIsChatOpenOnPhone(true);
  };

  // Tell the other student I stopped typing (only if I said I was)
  const stopTyping = () => {
    const typingConversationId = typingConversationIdRef.current;
    typingConversationIdRef.current = "";
    lastTypingPingMsRef.current = 0;
    if (typingConversationId && myUid) {
      setTypingStatus(typingConversationId, myUid, false).catch(() => undefined);
    }
  };

  // Typing in the box pings "typing…" at most every few seconds; clearing it stops
  const changeDraft = (nextDraft: string) => {
    setDraft(nextDraft);
    if (!selectedId || !myUid) return;
    if (!nextDraft.trim()) {
      stopTyping();
      return;
    }
    const currentMs = Date.now();
    const isTimeToPing = currentMs - lastTypingPingMsRef.current > TYPING_PING_INTERVAL_MS;
    if (!isTimeToPing) return;
    lastTypingPingMsRef.current = currentMs;
    typingConversationIdRef.current = selectedId;
    setTypingStatus(selectedId, myUid, true).catch(() => undefined);
  };

  // 4. Send (the Send button, or Enter — Shift+Enter makes a new line)
  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await sendDraft();
  };

  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const isPlainEnter = event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
    if (!isPlainEnter) return;
    event.preventDefault();
    void sendDraft();
  };

  const sendDraft = async () => {
    const text = draft.trim();
    if (!text || !selectedId || !myUid || isSending) return;
    setIsSending(true);
    try {
      // sendDirectMessage also clears my "typing…"
      await sendDirectMessage(selectedId, myUid, text);
      typingConversationIdRef.current = "";
      lastTypingPingMsRef.current = 0;
      setDraft("");
    } catch {
      setErrorMessage(SEND_ERROR_MESSAGE);
    } finally {
      setIsSending(false);
    }
  };

  // Switching chats or leaving the page ends my "typing…" in the old chat
  useEffect(() => {
    return () => {
      const typingConversationId = typingConversationIdRef.current;
      typingConversationIdRef.current = "";
      lastTypingPingMsRef.current = 0;
      if (typingConversationId && myUid) {
        setTypingStatus(typingConversationId, myUid, false).catch(() => undefined);
      }
    };
  }, [selectedId, myUid]);

  // Re-check every couple of seconds so stale "typing…" disappears
  useEffect(() => {
    const recheckTimer = window.setInterval(() => setNowMs(Date.now()), TYPING_RECHECK_MS);
    return () => window.clearInterval(recheckTimer);
  }, []);

  if (isLoading) {
    return (
      <p className="py-16 text-center font-mono text-xs uppercase tracking-[0.14em] text-nb-muted">Loading messages…</p>
    );
  }

  const otherPerson = selectedConversation ? readOtherPerson(selectedConversation, myUid) : UNKNOWN_PERSON;
  const otherFirstName = readFirstName(otherPerson.name);
  const hasNoConversations = conversations.length === 0 && !selectedId;
  const otherUid = selectedConversation ? readOtherUid(selectedConversation, myUid) : "";
  const isOtherTyping = selectedConversation
    ? isTypingPingFresh(selectedConversation.typingAtMsByUid[otherUid], nowMs)
    : false;
  // "Seen" goes under my most recent message once the other student has opened the chat after it
  const myLastMessage = [...messages].reverse().find((message) => message.senderId === myUid);
  const otherReadAtMs = selectedConversation?.readAtMsByUid[otherUid] ?? 0;
  const isMyLastMessageSeen = Boolean(myLastMessage) && otherReadAtMs >= (myLastMessage?.sentAtMs ?? 0);
  const cleanedChatSearch = chatSearch.trim().toLowerCase();
  const visibleConversations = conversations.filter((conversation) =>
    readOtherPerson(conversation, myUid).name.toLowerCase().includes(cleanedChatSearch)
  );
  const headerSubtitle = [otherPerson.major, otherPerson.year].filter(Boolean).join(" · ");

  return (
    <section aria-label="Messages" className="ms-root flex flex-col gap-4">
      {/* "Get notified" card — hides itself once on, dismissed, or not possible */}
      <PushNotificationPrompt variant="card" />
      {errorMessage ? (
        <p role="alert" className="rounded-nb border-2 border-nb-ink bg-[#fecaca] px-4 py-3 font-semibold text-[#0a0a0a]">
          {errorMessage}
        </p>
      ) : null}

      {hasNoConversations ? (
        <NbCard className="relative overflow-hidden flex flex-col items-center justify-center p-10 sm:p-16 text-center motion-safe:animate-nb-rise">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-nb-ink">No messages yet</h2>
          <p className="mt-2 text-base text-nb-muted max-w-[46ch] leading-relaxed">
            Open Connections and tap Message on someone you&apos;re connected with to start a chat.
          </p>
          <NbLinkButton href={CONNECTIONS_PATH} tone="ink" className="mt-6">
            Go to Connections
          </NbLinkButton>
        </NbCard>
      ) : (
        <div className={`ms-panel motion-safe:animate-nb-rise ${isChatOpenOnPhone ? "is-chat-open" : ""}`}>
          {/* 5. Chat list */}
          <aside className="ms-side" aria-label="Chats">
            <div className="ms-side-head">
              <h2 className="ms-side-title">Chats</h2>
              <label className="ms-search">
                <Search size={16} aria-hidden="true" />
                <span className="sr-only">Search chats</span>
                <input
                  type="search"
                  value={chatSearch}
                  maxLength={MAX_SEARCH_LENGTH}
                  onChange={(event) => setChatSearch(event.target.value)}
                  placeholder="Search"
                />
              </label>
            </div>
            <ul className="ms-list">
              {visibleConversations.map((conversation) => {
                const person = readOtherPerson(conversation, myUid);
                const isUnread = isConversationUnread(conversation, myUid);
                const isTypingHere = isTypingPingFresh(
                  conversation.typingAtMsByUid[readOtherUid(conversation, myUid)],
                  nowMs
                );
                const iSentLast = conversation.lastSenderId === myUid;
                const lastText = conversation.lastMessageText || "No messages yet";
                const preview = iSentLast ? `You: ${lastText}` : lastText;
                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => openConversation(conversation.id)}
                      aria-current={conversation.id === selectedId ? "true" : undefined}
                      className={`ms-row ${isUnread ? "is-unread" : ""}`}
                    >
                      <PersonAvatar person={person} uid={readOtherUid(conversation, myUid)} />
                      <span className="ms-row-main">
                        <span className="ms-row-top">
                          <span className="ms-row-name">{person.name}</span>
                          <span className="ms-row-time">{formatListTime(conversation.lastMessageAtMs)}</span>
                        </span>
                        <span className={`ms-row-preview ${isTypingHere ? "is-typing" : ""}`}>
                          {isTypingHere ? "typing…" : preview}
                        </span>
                      </span>
                      {isUnread ? <span className="ms-unread-dot" aria-label="Unread" /> : null}
                    </button>
                  </li>
                );
              })}
              {visibleConversations.length === 0 ? <li className="ms-list-empty">No chats match “{chatSearch}”.</li> : null}
            </ul>
          </aside>

          {/* 6. Open chat */}
          <div className="ms-chat">
            {selectedConversation ? (
              <>
                <header className="ms-chat-head">
                  <button type="button" className="ms-back" aria-label="Back to chats" onClick={() => setIsChatOpenOnPhone(false)}>
                    <ChevronLeft size={24} strokeWidth={2.6} />
                  </button>
                  <PersonAvatar person={otherPerson} size="header" uid={selectedConversation ? readOtherUid(selectedConversation, myUid) : ""} />
                  <div className="min-w-0">
                    <p className="ms-chat-name">{otherPerson.name}</p>
                    <p className={`ms-chat-sub ${isOtherTyping ? "is-typing" : ""}`}>
                      {isOtherTyping ? "typing…" : headerSubtitle}
                    </p>
                  </div>
                </header>

                <ol ref={threadRef} className="ms-thread" aria-label={`Chat with ${otherPerson.name}`}>
                  {messages.length === 0 ? (
                    <li className="ms-thread-empty">
                      <PersonAvatar person={otherPerson} />
                      <p className="ms-thread-empty-name">{otherPerson.name}</p>
                      <p>You&apos;re connected. Say hi to {otherFirstName}!</p>
                    </li>
                  ) : null}
                  {messages.map((message, index) => {
                    const isMine = message.senderId === myUid;
                    const placement = readMessagePlacement(messages, index);
                    const showTheirAvatar = !isMine && placement.isGroupEnd;
                    const showReceipt = isMine && message.id === myLastMessage?.id;
                    const sideClassName = isMine ? "is-mine" : "is-theirs";
                    return (
                      <li key={message.id} className="contents">
                        {placement.needsDivider ? <span className="ms-divider">{formatDividerLabel(message.sentAtMs)}</span> : null}
                        <div className={`ms-line ${isMine ? "is-mine" : ""} ${placement.isGroupStart ? "is-group-start" : ""}`}>
                          {!isMine ? (
                            <span className="ms-avatar-slot">{showTheirAvatar ? <PersonAvatar person={otherPerson} size="small" /> : null}</span>
                          ) : null}
                          <p
                            title={`${formatTime(message.sentAtMs)} · double-click to ❤️`}
                            className={`ms-bubble ${sideClassName} ${placement.isGroupStart ? "is-group-start" : ""} ${placement.isGroupEnd ? "is-group-end" : ""}`}
                            onDoubleClick={(event) => heartOnDoubleClick(event.currentTarget, "conversation", selectedId, message.id, myUid, message.reactions)}
                          >
                            {message.text}
                          </p>
                        </div>
                        <MessageReactionChips chatKind="conversation" chatId={selectedId} messageId={message.id} myUid={myUid} reactions={message.reactions} isMine={isMine} />
                        {showReceipt ? <span className="ms-receipt">{isMyLastMessageSeen ? "Seen" : "Delivered"}</span> : null}
                      </li>
                    );
                  })}
                  {isOtherTyping ? (
                    <li className="ms-line is-group-start" aria-live="polite">
                      <span className="ms-avatar-slot"><PersonAvatar person={otherPerson} size="small" /></span>
                      <span className="ms-bubble is-theirs is-group-start is-group-end ms-typing">
                        <span className="sr-only">{otherFirstName} is typing</span>
                        <span aria-hidden="true" />
                        <span aria-hidden="true" />
                        <span aria-hidden="true" />
                      </span>
                    </li>
                  ) : null}
                </ol>

                <form onSubmit={(event) => void sendMessage(event)} className="ms-composer">
                  <label htmlFor="message-draft" className="sr-only">
                    Message {otherFirstName}
                  </label>
                  <textarea
                    id="message-draft"
                    ref={draftBoxRef}
                    rows={1}
                    value={draft}
                    maxLength={MAX_MESSAGE_LENGTH}
                    onChange={(event) => changeDraft(event.target.value)}
                    onKeyDown={sendOnEnter}
                    onBlur={stopTyping}
                    placeholder={`Message ${otherFirstName}`}
                    autoComplete="off"
                    className="ms-field"
                  />
                  <button type="submit" className="ms-send" aria-label="Send" disabled={!draft.trim() || isSending}>
                    <ArrowUp size={20} strokeWidth={3} />
                  </button>
                </form>
              </>
            ) : (
              <div className="ms-pick">
                <p className="ms-pick-title">{selectedId ? "Opening chat…" : "Your messages"}</p>
                <p>{selectedId ? "" : "Pick a chat on the left to start talking."}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
