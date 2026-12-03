// Contact form messages — the data behind /contact-page.
// Collection: /contactMessages/{autoId}. Students can create one; nobody can read them from the app.
// The Devora team reads them in the Firebase console (Firestore → contactMessages).
// Rules (firestore.rules): Michigan account only, own uid/email, allowed topic, length caps.

// ===== IMPORTS =====

import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import { db } from "./start-firebase";

// ===== NAMED CONSTANTS =====

const CONTACT_MESSAGES_COLLECTION = "contactMessages";

// Manipulate here: topic pills on the contact form (must match firestore.rules)
export const CONTACT_TOPICS = [
  { key: "bug", label: "Something's broken" },
  { key: "idea", label: "Feature idea" },
  { key: "account", label: "Account help" },
  { key: "report", label: "Report a user" },
  { key: "other", label: "Something else" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["key"];

// Manipulate here: message length rules (must match firestore.rules)
export const MIN_CONTACT_MESSAGE_LENGTH = 10;
export const MAX_CONTACT_MESSAGE_LENGTH = 2000;
const MAX_NAME_LENGTH = 120;
const MAX_PAGE_LENGTH = 200;

// ===== TYPES =====

export type ContactMessageInput = {
  uid: string;
  email: string;
  name: string;
  topic: ContactTopic;
  message: string;
};

// ===== MAIN FUNCTIONS =====

/**
 * Save one contact message for the Devora team.
 * @returns Nothing; throws if the message is too short/long or Firestore refuses it
 */
export async function sendContactMessage(input: ContactMessageInput): Promise<void> {
  // 1. Clean and check the text
  const cleanMessage = input.message.trim();
  if (cleanMessage.length < MIN_CONTACT_MESSAGE_LENGTH) {
    throw new Error(`Write at least ${MIN_CONTACT_MESSAGE_LENGTH} characters so we know what's up.`);
  }
  if (cleanMessage.length > MAX_CONTACT_MESSAGE_LENGTH) {
    throw new Error(`Messages can be up to ${MAX_CONTACT_MESSAGE_LENGTH} characters.`);
  }

  // 2. Save it with who sent it and from which device
  await addDoc(collection(db, CONTACT_MESSAGES_COLLECTION), {
    uid: input.uid,
    email: input.email,
    name: input.name.trim().slice(0, MAX_NAME_LENGTH),
    topic: input.topic,
    message: cleanMessage,
    userAgent: navigator.userAgent.slice(0, MAX_PAGE_LENGTH),
    createdAt: serverTimestamp(),
  });
}
