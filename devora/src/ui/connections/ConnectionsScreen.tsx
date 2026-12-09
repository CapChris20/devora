// Connections page content (/connections): incoming requests, your people, and requests you've sent.
// Data: /connectionRequests in Firestore (connection-requests.ts). Discovery "Connect" creates them.
// Flow: load both directions for the signed-in student → Accept / Decline incoming → accepted pairs
// show under "Your people" with a Message button → pending ones you sent can be cancelled.

"use client";

// ===== IMPORTS =====

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged } from "firebase/auth";

import {
  answerConnectionRequest,
  auth,
  hideRequestsWithDeactivatedPeople,
  listIncomingConnectionRequests,
  listOutgoingConnectionRequests,
  removeConnectionRequest,
  type ConnectionPersonSummary,
  type ConnectionRequestRecord,
} from "@/backend/firebase";
import {
  NB_TONE_CYCLE,
  InitialsAvatar,
  NbButton,
  NbCard,
  NbLinkButton,
  SectionHeader,
  staggerStyle,
} from "@/ui/shared/design-law/nb-parts";
import PushNotificationPrompt from "@/ui/shared/notifications/PushNotificationPrompt";
import { burstConfetti } from "@/ui/shared/motion/confetti-burst";

// ===== NAMED CONSTANTS =====

const MESSAGES_PATH = "/messages";
const DISCOVERY_PATH = "/find-students";
const LOAD_ERROR_MESSAGE = "Couldn't load your connections. Refresh to try again.";
const ACTION_ERROR_MESSAGE = "That didn't go through. Try again.";

// ===== TYPES =====

type ConnectionLists = {
  incomingPending: ConnectionRequestRecord[];
  outgoingPending: ConnectionRequestRecord[];
  // The other student in each accepted request, plus the request id
  connected: Array<{ requestId: string; person: ConnectionPersonSummary }>;
};

const EMPTY_LISTS: ConnectionLists = { incomingPending: [], outgoingPending: [], connected: [] };

// ===== HELPER FUNCTIONS =====

function newestFirst(first: ConnectionRequestRecord, second: ConnectionRequestRecord): number {
  return second.createdAtMs - first.createdAtMs;
}

// Split raw requests into the three lists the page shows
function sortIntoLists(incoming: ConnectionRequestRecord[], outgoing: ConnectionRequestRecord[]): ConnectionLists {
  const incomingPending = incoming.filter((request) => request.status === "pending").sort(newestFirst);
  const outgoingPending = outgoing.filter((request) => request.status === "pending").sort(newestFirst);

  const acceptedIncoming = incoming
    .filter((request) => request.status === "accepted")
    .map((request) => ({ requestId: request.id, person: request.from }));
  const acceptedOutgoing = outgoing
    .filter((request) => request.status === "accepted")
    .map((request) => ({ requestId: request.id, person: request.to }));

  return { incomingPending, outgoingPending, connected: [...acceptedIncoming, ...acceptedOutgoing] };
}

function describePerson(person: ConnectionPersonSummary): string {
  return [person.major, person.year].filter(Boolean).join(" · ");
}

// One person card: avatar, name, major/year, optional note, and the buttons the caller passes
function PersonRow({
  person,
  index,
  note,
  children,
}: {
  person: ConnectionPersonSummary;
  index: number;
  note?: string;
  children: ReactNode;
}) {
  return (
    <li style={staggerStyle(index)} className="motion-safe:animate-nb-rise">
      <NbCard className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <InitialsAvatar name={person.name} tone={NB_TONE_CYCLE[index % NB_TONE_CYCLE.length]} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold leading-tight">{person.name}</p>
            <p className="mt-1 truncate text-sm text-nb-muted">{describePerson(person)}</p>
          </div>
        </div>
        {note ? (
          <p className="rounded-nb border-2 border-nb-ink/20 bg-nb-paper px-3 py-2 text-sm leading-relaxed">
            &ldquo;{note}&rdquo;
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">{children}</div>
      </NbCard>
    </li>
  );
}

// ===== MAIN COMPONENT =====

export default function ConnectionsScreen() {
  const [lists, setLists] = useState<ConnectionLists>(EMPTY_LISTS);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [busyRequestId, setBusyRequestId] = useState("");
  const [signedInUid, setSignedInUid] = useState("");

  // 1. Load both directions for whoever is signed in
  const loadLists = useCallback(async (userId: string) => {
    try {
      const [incoming, outgoing] = await Promise.all([
        listIncomingConnectionRequests(userId).then((requests) => hideRequestsWithDeactivatedPeople(requests, userId)),
        listOutgoingConnectionRequests(userId).then((requests) => hideRequestsWithDeactivatedPeople(requests, userId)),
      ]);
      setLists(sortIntoLists(incoming, outgoing));
      setErrorMessage("");
    } catch {
      setErrorMessage(LOAD_ERROR_MESSAGE);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      setSignedInUid(user.uid);
      void loadLists(user.uid);
    });
    return unsubscribe;
  }, [loadLists]);

  // 2. Run one action (accept / decline / cancel), then reload the lists
  const runRequestAction = async (requestId: string, action: () => Promise<void>) => {
    setBusyRequestId(requestId);
    try {
      await action();
      if (signedInUid) await loadLists(signedInUid);
    } catch {
      setErrorMessage(ACTION_ERROR_MESSAGE);
    } finally {
      setBusyRequestId("");
    }
  };

  if (isLoading) {
    return (
      <p className="py-16 text-center font-mono text-xs uppercase tracking-[0.14em] text-nb-muted">
        Loading connections…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      {/* "Get notified" card — hides itself once on, dismissed, or not possible */}
      <PushNotificationPrompt variant="card" />
      {errorMessage ? (
        <p role="alert" className="rounded-nb border-2 border-nb-ink bg-[#fecaca] px-4 py-3 font-semibold text-[#0a0a0a]">
          {errorMessage}
        </p>
      ) : null}

      {/* 3. Requests other students sent you */}
      {lists.incomingPending.length > 0 ? (
        <section aria-label="Connection requests">
          <SectionHeader
            eyebrow={`${lists.incomingPending.length} waiting on you`}
            title="Requests for you"
            blurb="Classmates who want to connect. Accept to add them to your people."
          />
          <ul className="grid gap-5 md:grid-cols-2">
            {lists.incomingPending.map((request, index) => {
              const isBusy = busyRequestId === request.id;
              return (
                <PersonRow key={request.id} person={request.from} index={index} note={request.note}>
                  <NbButton
                    tone="brand"
                    disabled={isBusy}
                    onClick={() => {
                      // Confetti the moment you accept 🎉
                      burstConfetti();
                      void runRequestAction(request.id, () => answerConnectionRequest(request.id, "accepted"));
                    }}
                  >
                    Accept
                  </NbButton>
                  <NbButton
                    tone="white"
                    disabled={isBusy}
                    onClick={() => void runRequestAction(request.id, () => answerConnectionRequest(request.id, "declined"))}
                  >
                    Decline
                  </NbButton>
                </PersonRow>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* 4. Everyone you're connected with */}
      <section aria-label="Connections">
        <SectionHeader
          eyebrow={`${lists.connected.length} connected`}
          title="Your people"
          blurb="Students you've connected with. Find more by major, year and interests on the Discovery Grid."
          action={
            <NbLinkButton href={DISCOVERY_PATH} tone="ink">
              Find students
            </NbLinkButton>
          }
        />
        {lists.connected.length === 0 ? (
          <NbCard className="flex flex-col items-center justify-center p-10 text-center sm:p-14">
            <h3 className="m-0 text-2xl font-bold tracking-tight text-nb-ink">No connections yet</h3>
            <p className="mt-2 max-w-[44ch] text-base leading-relaxed text-nb-muted">
              Tap Connect on someone&apos;s card in the Discovery Grid. When they accept, they show up here.
            </p>
            <NbLinkButton href={DISCOVERY_PATH} tone="ink" className="mt-5">
              Browse Discovery Grid
            </NbLinkButton>
          </NbCard>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {lists.connected.map((connection, index) => (
              <PersonRow key={connection.requestId} person={connection.person} index={index}>
                {/* ?with= tells /messages which classmate's chat to open (or start) */}
                <NbLinkButton href={`${MESSAGES_PATH}?with=${encodeURIComponent(connection.person.uid)}`} tone="white">
                  Message
                </NbLinkButton>
              </PersonRow>
            ))}
          </ul>
        )}
      </section>

      {/* 5. Requests you sent that haven't been answered */}
      {lists.outgoingPending.length > 0 ? (
        <section aria-label="Sent requests">
          <SectionHeader
            eyebrow={`${lists.outgoingPending.length} pending`}
            title="Waiting on them"
            blurb="Requests you sent that haven't been answered yet."
          />
          <ul className="grid gap-5 md:grid-cols-2">
            {lists.outgoingPending.map((request, index) => (
              <PersonRow key={request.id} person={request.to} index={index} note={request.note}>
                <NbButton
                  tone="white"
                  disabled={busyRequestId === request.id}
                  onClick={() => void runRequestAction(request.id, () => removeConnectionRequest(request.id))}
                >
                  Cancel request
                </NbButton>
              </PersonRow>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
