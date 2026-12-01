// "Get Devora on your phone" — homepage section right under the hero.
// Shows install steps for the visitor's device: iPhone (Share → Add to Home Screen),
// Android (one-tap Install button when Chrome offers it, menu steps otherwise), laptop (open it on your phone).
// Hidden when Devora is already opened from the Home Screen, or after "Got it". Styles: get-devora.css (gd- classes).

"use client";

// ===== IMPORTS =====

import { useEffect, useState } from "react";
import { Bell, EllipsisVertical, Share, SquarePlus, Smartphone } from "lucide-react";

import { NB_FONT_CLASS_NAME } from "@/ui/shared/design-law/nb-fonts";
import "./get-devora.css";

// ===== NAMED CONSTANTS =====

const DISMISSED_STORAGE_KEY = "devora-install-section-dismissed";
const SITE_ADDRESS = "devora-umich.vercel.app";

// ===== TYPES =====

type VisitorDevice = "iphone" | "android" | "laptop";

// Chrome's install prompt event (not in TypeScript's built-in DOM types)
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallStep = { icon: React.ReactNode; text: React.ReactNode };

// ===== HELPER FUNCTIONS =====

function readVisitorDevice(): VisitorDevice {
  const userAgent = navigator.userAgent;
  const isIphoneOrIpad = /iPhone|iPad|iPod/i.test(userAgent);
  // iPadOS reports itself as a Mac, but Macs don't have touch screens
  const isTouchMac = /Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1;
  if (isIphoneOrIpad || isTouchMac) return "iphone";
  if (/Android/i.test(userAgent)) return "android";
  return "laptop";
}

// True when opened from the Home Screen icon instead of a browser tab
function isRunningAsInstalledApp(): boolean {
  const isStandaloneDisplay = window.matchMedia("(display-mode: standalone)").matches;
  const isIosStandalone = Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return isStandaloneDisplay || isIosStandalone;
}

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberDismissed(): void {
  try {
    window.localStorage.setItem(DISMISSED_STORAGE_KEY, "1");
  } catch {
    // Can't remember — the section just shows again next visit
  }
}

// The steps for each device. Manipulate here to change the wording.
function readStepsFor(device: VisitorDevice, canOneTapInstall: boolean): InstallStep[] {
  if (device === "iphone") {
    return [
      { icon: <Share size={18} strokeWidth={2.6} />, text: <>Tap <b>Share</b> at the bottom of Safari</> },
      { icon: <SquarePlus size={18} strokeWidth={2.6} />, text: <>Choose <b>Add to Home Screen</b>, then <b>Add</b></> },
      { icon: <Bell size={18} strokeWidth={2.6} />, text: <>Open Devora from the new icon and turn on <b>notifications</b></> },
    ];
  }
  if (device === "android" && canOneTapInstall) {
    return [
      { icon: <SquarePlus size={18} strokeWidth={2.6} />, text: <>Tap <b>Install Devora</b> below</> },
      { icon: <Bell size={18} strokeWidth={2.6} />, text: <>Open it from your home screen and turn on <b>notifications</b></> },
    ];
  }
  if (device === "android") {
    return [
      { icon: <EllipsisVertical size={18} strokeWidth={2.6} />, text: <>Tap the <b>⋮ menu</b> in Chrome</> },
      { icon: <SquarePlus size={18} strokeWidth={2.6} />, text: <>Choose <b>Install app</b> or <b>Add to Home screen</b></> },
      { icon: <Bell size={18} strokeWidth={2.6} />, text: <>Open Devora from the icon and turn on <b>notifications</b></> },
    ];
  }
  return [
    { icon: <Smartphone size={18} strokeWidth={2.6} />, text: <>On your phone, open <b>{SITE_ADDRESS}</b></> },
    { icon: <SquarePlus size={18} strokeWidth={2.6} />, text: <>Add it to your <b>Home Screen</b> (iPhone: Share button · Android: ⋮ menu)</> },
    { icon: <Bell size={18} strokeWidth={2.6} />, text: <>Turn on <b>notifications</b> so you never miss a message</> },
  ];
}

// Little phone drawing with the Devora "M" icon on a home screen
function PhoneIllustration() {
  return (
    <div className="gd-phone" aria-hidden="true">
      <div className="gd-phone-notch" />
      <div className="gd-phone-grid">
        {Array.from({ length: 11 }).map((_, index) => (
          <span key={index} className={`gd-app gd-app-${index % 4}`} />
        ))}
        <span className="gd-app gd-app-devora">
          <span>M</span>
        </span>
      </div>
      <div className="gd-phone-toast">
        <span className="gd-toast-icon">M</span>
        <span className="gd-toast-text">
          <b>Donovan Shepard</b>
          <span>are you in CIS 350?</span>
        </span>
      </div>
    </div>
  );
}

// ===== MAIN COMPONENT =====

export default function GetDevoraOnYourPhone() {
  // Nothing renders on the server: the device is only known in the browser
  const [device, setDevice] = useState<VisitorDevice | null>(null);
  const [isHidden, setIsHidden] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);

  // 1. Work out the device, and hide if already installed or dismissed
  useEffect(() => {
    setDevice(readVisitorDevice());
    setIsHidden(isRunningAsInstalledApp() || readDismissed());

    // 2. Android Chrome offers a one-tap install — keep the event for our button
    const keepInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const hideAfterInstall = () => setIsHidden(true);
    window.addEventListener("beforeinstallprompt", keepInstallPrompt);
    window.addEventListener("appinstalled", hideAfterInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", keepInstallPrompt);
      window.removeEventListener("appinstalled", hideAfterInstall);
    };
  }, []);

  const installNow = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setIsHidden(true);
    setInstallPrompt(null);
  };

  const dismiss = () => {
    rememberDismissed();
    setIsHidden(true);
  };

  if (!device || isHidden) return null;

  const canOneTapInstall = device === "android" && Boolean(installPrompt);
  const steps = readStepsFor(device, canOneTapInstall);
  const headingEnd = device === "laptop" ? "phone." : "home screen.";

  return (
    <section className={`gd-section ${NB_FONT_CLASS_NAME}`} aria-labelledby="get-devora-heading">
      <div className="gd-wrap">
        <div className="gd-card">
          {/* 3. Words + steps */}
          <div className="gd-copy">
            <span className="gd-sticker">Works like an app</span>
            <h2 id="get-devora-heading" className="gd-heading">
              Put Devora on your <span className="gd-band-word">{headingEnd}</span>
            </h2>
            <p className="gd-sub">
              No app store. It opens full-screen like an app and pings you when a classmate sends a request or a message.
            </p>

            <ol className="gd-steps">
              {steps.map((step, index) => (
                <li key={index} className="gd-step">
                  <span className="gd-step-number">{index + 1}</span>
                  <span className="gd-step-icon">{step.icon}</span>
                  <span className="gd-step-text">{step.text}</span>
                </li>
              ))}
            </ol>

            <div className="gd-actions">
              {canOneTapInstall ? (
                <button type="button" className="gd-btn gd-btn-primary" onClick={() => void installNow()}>
                  Install Devora
                </button>
              ) : null}
              <button type="button" className="gd-btn" onClick={dismiss}>
                Got it
              </button>
            </div>
          </div>

          {/* 4. Phone drawing */}
          <PhoneIllustration />
        </div>
      </div>
    </section>
  );
}
