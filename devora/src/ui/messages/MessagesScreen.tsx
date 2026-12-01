// Messages page content (/messages): 1:1 DMs. Conversation list on the left, open chat on the right.
// Live Firestore data (conversations.ts). /messages?with={uid} opens — or starts — the chat with that
// connected classmate, which is where the Connections "Message" button sends you.
// Flow: sign-in → listen to my inbox → (optional) open the ?with= chat → listen to the open chat → send.
// Extras: "typing…" (a throttled timestamp on the conversation) and "Seen" (the other student's readAt).

"use client";

// ===== IMPORTS =====

import { useEffect, useRef, useState, type FormEvent } from "react";
import { onAuthStateChanged } from "firebase/auth";

import {
  auth,
  getUserProfile,
  isConversationUnread,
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
import {
  NB_FOCUS,
  NB_TONE_CYCLE,
  InitialsAvatar,
  NbButton,
  NbCard,
  NbLinkButton,
} from "@/ui/shared/design-law/nb-parts";
import PushNotificationPrompt from "@/ui/shared/notifications/PushNotificationPrompt";

// ===== NAMED CONSTANTS =====

const WITH_PARAM = "with";
const CONNECTIONS_PATH = "/connections";
const NOT_CONNECTED_MESSAGE =
  "You can only message classmates you're connected with. Send them a request on the Discovery Grid first.";
const OPEN_CHAT_ERROR_MESSAGE = "Couldn't open that chat. Try again from Connections.";
const LOAD_ERROR_MESSAGE = "Couldn't load your messages. Refresh to try again.";
const SEND_ERROR_MESSAGE = "Message didn't send. Try again.";
// Plain black-and-white bubbles (grey for mine in dark mode) — no gradient on messages.
// Manipulate here: bubble colors for each side of the chat
const MY_BUBBLE_CLASS_NAME = "border-[#0A0A0A] bg-[#0A0A0A] text-white dark:border-white/25 dark:bg-[#3b3644]";
const THEIR_BUBBLE_CLASS_NAME = "border-nb-ink bg-nb-white text-nb-ink";
const MY_TIME_CLASS_NAME = "text-white/65";
const THEIR_TIME_CLASS_NAME = "text-nb-ink/65";
const UNKNOWN_PERSON: ConversationPerson = { name: "CECS student", major: "", year: "", photoUrl: "" };
// Manipulate here: how often a typing student re-pings, and how long a ping counts as "still typing"
const TYPING_PING_INTERVAL_MS = 3000;
const TYPING_FRESH_FOR_MS = 10000;
// How often the screen re-checks whether "typing…" has gone stale
const TYPING_RECHECK_MS = 2000;

// ===== HELPER FUNCTIONS =====

function formatShortDate(milliseconds: number): string {
  if (!milliseconds) return "";
  return new Date(milliseconds).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatTime(milliseconds: number): string {
  return new Date(milliseconds).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function avatarToneFor(conversationIndex: number) {
  return NB_TONE_CYCLE[conversationIndex % NB_TONE_CYCLE.length];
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
  const threadRef = useRef<HTMLOListElement>(null);
  // Typing bookkeeping: when I last pinged, and which chat I told I'm typing in
  const lastTypingPingMsRef = useRef(0);
  const typingConversationIdRef = useRef("");
  // Ticks so "typing…" disappears on its own once a ping goes stale
  const [nowMs, setNowMs] = useState(() => Date.now());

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
          setConversations(nextConversations);
          setIsLoading(false);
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

  // 4. Send
  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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

  const selectedIndex = conversations.findIndex((conversation) => conversation.id === selectedId);
  const otherPerson = selectedConversation ? readOtherPerson(selectedConversation, myUid) : UNKNOWN_PERSON;
  const hasNoConversations = conversations.length === 0 && !selectedId;
  const otherUid = selectedConversation ? readOtherUid(selectedConversation, myUid) : "";
  const isOtherTyping = selectedConversation
    ? isTypingPingFresh(selectedConversation.typingAtMsByUid[otherUid], nowMs)
    : false;
  // "Seen" goes under my most recent message once the other student has opened the chat after it
  const myLastMessage = [...messages].reverse().find((message) => message.senderId === myUid);
  const otherReadAtMs = selectedConversation?.readAtMsByUid[otherUid] ?? 0;
  const isMyLastMessageSeen = Boolean(myLastMessage) && otherReadAtMs >= (myLastMessage?.sentAtMs ?? 0);

  return (
    <section aria-label="Messages" className="flex flex-col gap-4">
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
        <div className="grid gap-6 md:grid-cols-[340px_1fr]">
          {/* Conversation list */}
          <NbCard className={`overflow-hidden motion-safe:animate-nb-rise ${isChatOpenOnPhone ? "hidden md:block" : ""}`}>
            <div className="flex items-center justify-between border-b-nb border-nb-ink px-5 py-4">
              <h2 className="text-lg font-bold">Inbox</h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-nb-muted">
                {conversations.length} chats
              </span>
            </div>
            <ul className="p-2">
              {conversations.map((conversation, index) => {
                const isSelected = conversation.id === selectedId;
                const person = readOtherPerson(conversation, myUid);
                const isUnread = isConversationUnread(conversation, myUid);
                const isTypingHere = isTypingPingFresh(
                  conversation.typingAtMsByUid[readOtherUid(conversation, myUid)],
                  nowMs
                );
                const preview = isTypingHere ? "typing…" : conversation.lastMessageText || "No messages yet";
                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => openConversation(conversation.id)}
                      aria-current={isSelected ? "true" : undefined}
                      className={`relative flex w-full items-center gap-3 rounded-[10px] px-3 py-3 text-left transition-colors duration-150 ${NB_FOCUS} ${
                        isSelected ? "bg-nb-soft" : "hover:bg-nb-paper"
                      }`}
                    >
                      <InitialsAvatar name={person.name} tone={avatarToneFor(index)} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-semibold">{person.name}</span>
                          <span className="shrink-0 font-mono text-[11px] text-nb-muted">
                            {formatShortDate(conversation.lastMessageAtMs)}
                          </span>
                        </span>
                        <span className={`block truncate text-sm ${isUnread ? "font-semibold text-nb-ink" : "text-nb-muted"}`}>
                          {preview}
                        </span>
                      </span>
                      {isUnread ? (
                        <span aria-label="Unread" className="h-3 w-3 shrink-0 rounded-full border-2 border-nb-ink bg-nb-brand" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </NbCard>

          {/* Active chat */}
          <NbCard
            className={`flex h-[min(70vh,600px)] min-h-[440px] flex-col overflow-hidden motion-safe:animate-nb-rise [animation-delay:90ms] ${
              isChatOpenOnPhone ? "" : "hidden md:flex"
            }`}
          >
            {selectedConversation ? (
              <>
                <div className="flex items-center gap-3 border-b-nb border-nb-ink px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    onClick={() => setIsChatOpenOnPhone(false)}
                    className={`rounded-full border-2 border-nb-ink bg-nb-white px-3 py-1 text-sm font-bold md:hidden ${NB_FOCUS}`}
                  >
                    ← Back
                  </button>
                  <InitialsAvatar name={otherPerson.name} tone={avatarToneFor(Math.max(selectedIndex, 0))} />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{otherPerson.name}</p>
                    <p className="truncate text-sm text-nb-muted">{otherPerson.major}</p>
                  </div>
                </div>

                <ol ref={threadRef} className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5" aria-label="Messages">
                  {messages.length === 0 ? (
                    <li className="pt-10 text-center text-nb-muted">
                      No messages yet. Say hi to {otherPerson.name.split(" ")[0]}.
                    </li>
                  ) : null}
                  {messages.map((message) => {
                    const isMine = message.senderId === myUid;
                    const showReceipt = isMine && message.id === myLastMessage?.id;
                    return (
                      <li key={message.id} className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                        <div
                          className={`max-w-[78%] rounded-nb border-nb px-4 py-2.5 text-[15px] shadow-nb-sm ${
                            isMine ? MY_BUBBLE_CLASS_NAME : THEIR_BUBBLE_CLASS_NAME
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{message.text}</p>
                          <span
                            className={`mt-1 block text-right font-mono text-[10px] uppercase tracking-wider ${
                              isMine ? MY_TIME_CLASS_NAME : THEIR_TIME_CLASS_NAME
                            }`}
                          >
                            {formatTime(message.sentAtMs)}
                          </span>
                        </div>
                        {showReceipt ? (
                          <span className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-nb-muted">
                            {isMyLastMessageSeen ? "Seen" : "Sent"}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                  {isOtherTyping ? (
                    <li className="flex justify-start" aria-live="polite">
                      <div className="flex items-center gap-2 rounded-nb border-nb border-nb-ink bg-nb-white px-4 py-2.5 shadow-nb-sm">
                        <span className="sr-only">{otherPerson.name} is typing</span>
                        <span aria-hidden="true" className="flex gap-1">
                          <span className="h-2 w-2 rounded-full bg-nb-ink/60 motion-safe:animate-bounce" />
                          <span className="h-2 w-2 rounded-full bg-nb-ink/60 motion-safe:animate-bounce [animation-delay:150ms]" />
                          <span className="h-2 w-2 rounded-full bg-nb-ink/60 motion-safe:animate-bounce [animation-delay:300ms]" />
                        </span>
                        <span className="text-sm text-nb-muted">{otherPerson.name.split(" ")[0]} is typing…</span>
                      </div>
                    </li>
                  ) : null}
                </ol>

                <form onSubmit={(event) => void sendMessage(event)} className="flex gap-2 border-t-nb border-nb-ink p-3 sm:p-4">
                  <label htmlFor="message-draft" className="sr-only">
                    Message
                  </label>
                  <input
                    id="message-draft"
                    value={draft}
                    maxLength={MAX_MESSAGE_LENGTH}
                    onChange={(event) => changeDraft(event.target.value)}
                    onBlur={stopTyping}
                    placeholder={`Message ${otherPerson.name.split(" ")[0]}…`}
                    autoComplete="off"
                    className="min-w-0 flex-1 rounded-nb border-nb border-nb-ink bg-nb-white px-4 text-[15px] placeholder:text-nb-muted/70 transition-shadow focus:shadow-nb-sm focus:outline-none"
                  />
                  <NbButton type="submit" tone="ink" disabled={!draft.trim() || isSending}>
                    Send
                  </NbButton>
                </form>
              </>
            ) : (
              <p className="m-auto p-6 text-nb-muted">{selectedId ? "Opening chat…" : "Pick a conversation"}</p>
            )}
          </NbCard>
        </div>
      )}
    </section>
  );
}
