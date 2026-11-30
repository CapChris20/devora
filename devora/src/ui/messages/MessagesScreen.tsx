// Messages page content (/messages): 1:1 DMs. Conversation list on the left, open chat on the right.
// Live Firestore data (conversations.ts). /messages?with={uid} opens — or starts — the chat with that
// connected classmate, which is where the Connections "Message" button sends you.
// Flow: sign-in → listen to my inbox → (optional) open the ?with= chat → listen to the open chat → send.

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

// ===== NAMED CONSTANTS =====

const WITH_PARAM = "with";
const CONNECTIONS_PATH = "/connections";
const NOT_CONNECTED_MESSAGE =
  "You can only message classmates you're connected with. Send them a request on the Discovery Grid first.";
const OPEN_CHAT_ERROR_MESSAGE = "Couldn't open that chat. Try again from Connections.";
const LOAD_ERROR_MESSAGE = "Couldn't load your messages. Refresh to try again.";
const SEND_ERROR_MESSAGE = "Message didn't send. Try again.";
const UNKNOWN_PERSON: ConversationPerson = { name: "CECS student", major: "", year: "", photoUrl: "" };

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

  // 4. Send
  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId || !myUid || isSending) return;
    setIsSending(true);
    try {
      await sendDirectMessage(selectedId, myUid, text);
      setDraft("");
    } catch {
      setErrorMessage(SEND_ERROR_MESSAGE);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <p className="py-16 text-center font-mono text-xs uppercase tracking-[0.14em] text-nb-muted">Loading messages…</p>
    );
  }

  const selectedIndex = conversations.findIndex((conversation) => conversation.id === selectedId);
  const otherPerson = selectedConversation ? readOtherPerson(selectedConversation, myUid) : UNKNOWN_PERSON;
  const hasNoConversations = conversations.length === 0 && !selectedId;

  return (
    <section aria-label="Messages" className="flex flex-col gap-4">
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
                const preview = conversation.lastMessageText || "No messages yet";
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
                      {isSelected ? (
                        <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1.5 rounded-full border border-nb-ink bg-nb-brand" />
                      ) : null}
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
                    return (
                      <li key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                        <div
                          className={`max-w-[78%] rounded-nb border-nb border-nb-ink px-4 py-2.5 text-[15px] shadow-nb-sm ${
                            isMine ? "bg-nb-brand text-[#0A0A0A]" : "bg-nb-white text-nb-ink"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{message.text}</p>
                          <span className="mt-1 block text-right font-mono text-[10px] uppercase tracking-wider text-nb-ink/65">
                            {formatTime(message.sentAtMs)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                <form onSubmit={(event) => void sendMessage(event)} className="flex gap-2 border-t-nb border-nb-ink p-3 sm:p-4">
                  <label htmlFor="message-draft" className="sr-only">
                    Message
                  </label>
                  <input
                    id="message-draft"
                    value={draft}
                    maxLength={MAX_MESSAGE_LENGTH}
                    onChange={(event) => setDraft(event.target.value)}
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
