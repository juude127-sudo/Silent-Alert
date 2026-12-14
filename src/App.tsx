import { ArrowLeft, Hand, HandHeart, Volume2 } from "lucide-react";
import { useEffect, useState, type JSX, type ReactNode } from "react";

// ============================================================================
// Utility
// ============================================================================

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

// ============================================================================
// Types & Domain Models
// ============================================================================

export type Language = "en" | "ar";
export type HelpRequest = "inhaler" | "space";
export type CardStyle = "standard" | "highContrast";

export interface Wording {
  readonly direction: "ltr" | "rtl";
  readonly speechLocale: string;
  readonly appName: string;
  readonly tagline: string;
  readonly showRequest: string;
  readonly selectTitle: string;
  readonly selectPrompt: string;
  readonly choices: Readonly<Record<HelpRequest, string>>;
  readonly back: string;
  readonly helpTitle: string;
  readonly speakingIsDifficult: string;
  readonly sentences: Readonly<Record<HelpRequest, string>>;
  readonly inhalerName: string;
  readonly readAloud: string;
  readonly soundUnavailable: string;
  readonly wrongRequest: string;
  readonly helpArrived: string;
  readonly showingNow: string;
  readonly chooseAnother: string;
  readonly keepRequest: string;
  readonly cancelRequest: string;
  readonly cancelTitle: string;
  readonly cancelText: string;
  readonly confirmCancel: string;
  readonly closedText: string;
  readonly backToMain: string;
}

export type UsageCounts = Readonly<Record<HelpRequest, number>>;

export type ReadAloudStatus = "idle" | "speaking" | "unavailable";

export interface ReadAloud {
  readonly status: ReadAloudStatus;
  readonly toggle: (text: string) => void;
}

type View =
  | { readonly screen: "main" }
  | { readonly screen: "select" }
  | { readonly screen: "request"; readonly request: HelpRequest }
  | { readonly screen: "wrong"; readonly request: HelpRequest }
  | { readonly screen: "cancel"; readonly request: HelpRequest }
  | { readonly screen: "done" };

// ============================================================================
// Constants & Text Copy
// ============================================================================

export const WORDING: Readonly<Record<Language, Wording>> = {
  en: {
    direction: "ltr",
    speechLocale: "en-US",
    appName: "Silent Alert",
    tagline: "Show someone what you need without speaking.",
    showRequest: "Show a help request",
    selectTitle: "Select a request",
    selectPrompt: "What do you need?",
    choices: { inhaler: "I need my inhaler", space: "Please give me space" },
    back: "Back",
    helpTitle: "I need help",
    speakingIsDifficult: "Speaking is difficult right now.",
    sentences: { inhaler: "Please bring me my inhaler.", space: "Please give me space." },
    inhalerName: "Asthma inhaler (reliever)",
    readAloud: "Read aloud",
    soundUnavailable: "Sound is not available. Show this screen to the person next to you.",
    wrongRequest: "Wrong request?",
    helpArrived: "Help arrived",
    showingNow: "Showing now:",
    chooseAnother: "Choose another request",
    keepRequest: "Keep request",
    cancelRequest: "Cancel request",
    cancelTitle: "Cancel this request?",
    cancelText: "The person near you will no longer see it.",
    confirmCancel: "Yes, cancel request",
    closedText: "Request closed. The person near you no longer sees it.",
    backToMain: "Back to main screen",
  },
  ar: {
    direction: "rtl",
    speechLocale: "ar-SA",
    appName: "Silent Alert",
    tagline: "أظهر لمن حولك ما تحتاجه دون أن تتكلم.",
    showRequest: "إظهار طلب مساعدة",
    selectTitle: "اختر طلباً",
    selectPrompt: "ماذا تحتاج؟",
    choices: { inhaler: "أحتاج بخاخي", space: "أحتاج مساحة" },
    back: "رجوع",
    helpTitle: "أحتاج مساعدة",
    speakingIsDifficult: "يصعب علي الكلام الآن.",
    sentences: { inhaler: "أحضر لي بخاخي، من فضلك.", space: "أحتاج مساحة، من فضلك." },
    inhalerName: "بخاخ الربو (بخاخ الإسعاف)",
    readAloud: "اقرأ الطلب بصوت عالٍ",
    soundUnavailable: "الصوت غير متاح. أرِ هذه الشاشة للشخص بجانبك.",
    wrongRequest: "هل الطلب خاطئ؟",
    helpArrived: "وصلت المساعدة",
    showingNow: "المعروض الآن:",
    chooseAnother: "اختيار طلب آخر",
    keepRequest: "إبقاء الطلب",
    cancelRequest: "إلغاء الطلب",
    cancelTitle: "هل تريد إلغاء هذا الطلب؟",
    cancelText: "لن يرى الشخص بجانبك الطلب بعد الآن.",
    confirmCancel: "نعم، إلغاء الطلب",
    closedText: "تم إغلاق الطلب. لم يعد الشخص بجانبك يرى الطلب.",
    backToMain: "العودة إلى الشاشة الرئيسية",
  },
};

export const NO_USAGE: UsageCounts = { inhaler: 0, space: 0 };

const STORAGE_KEYS: Readonly<Record<HelpRequest, string>> = {
  inhaler: "silent-alert:usage:inhaler",
  space: "silent-alert:usage:space",
};

// ============================================================================
// Business & Usage Rules
// ============================================================================

export function cardStyleFor(request: HelpRequest): CardStyle {
  return request === "space" ? "highContrast" : "standard";
}

export function orderByUsage(usage: UsageCounts): ReadonlyArray<HelpRequest> {
  return usage.space > usage.inhaler ? ["space", "inhaler"] : ["inhaler", "space"];
}

export function countSelection(usage: UsageCounts, request: HelpRequest): UsageCounts {
  return { ...usage, [request]: usage[request] + 1 };
}

export function parseUsageCount(saved: string | null): number {
  if (saved === null || !/^\d+$/u.test(saved)) {
    return 0;
  }
  const count = Number(saved);
  return Number.isSafeInteger(count) ? count : 0;
}

export function loadUsage(): UsageCounts {
  try {
    return {
      inhaler: parseUsageCount(window.localStorage.getItem(STORAGE_KEYS.inhaler)),
      space: parseUsageCount(window.localStorage.getItem(STORAGE_KEYS.space)),
    };
  } catch {
    return NO_USAGE;
  }
}

export function recordSelection(request: HelpRequest): UsageCounts {
  const usage = countSelection(loadUsage(), request);
  try {
    window.localStorage.setItem(STORAGE_KEYS[request], String(usage[request]));
  } catch {
    // Nothing to save to: the choice still works, it is just not remembered.
  }
  return usage;
}

// ============================================================================
// Hooks
// ============================================================================

function stopSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function useReadAloud(locale: string): ReadAloud {
  const [status, setStatus] = useState<ReadAloudStatus>("idle");

  useEffect(() => stopSpeech, []);

  const toggle = (text: string): void => {
    if (status === "speaking") {
      stopSpeech();
      setStatus("idle");
      return;
    }
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      !("SpeechSynthesisUtterance" in window)
    ) {
      setStatus("unavailable");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.addEventListener("end", () => {
      setStatus("idle");
    });
    utterance.addEventListener("error", (event) => {
      const stoppedByUser = event.error === "canceled" || event.error === "interrupted";
      setStatus(stoppedByUser ? "idle" : "unavailable");
    });
    try {
      window.speechSynthesis.speak(utterance);
      setStatus("speaking");
    } catch {
      setStatus("unavailable");
    }
  };

  return { status, toggle };
}

// ============================================================================
// Icons
// ============================================================================

export function InhalerIcon({ className }: { className?: string }): JSX.Element {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true" fill="none">
      <rect
        x="31"
        y="6"
        width="22"
        height="34"
        rx="5"
        className="fill-border stroke-primary"
        strokeWidth="4"
      />
      <path
        d="M24 30h36v26h20a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H32a8 8 0 0 1-8-8V30Z"
        className="fill-primary"
      />
      <path d="M72 56v32" className="stroke-primary-foreground" strokeWidth="4" />
    </svg>
  );
}

export function SoundWave(): JSX.Element {
  return (
    <span className="flex h-7 items-center gap-1" aria-hidden="true" data-testid="sound-wave">
      <span className="sound-bar" />
      <span className="sound-bar [animation-delay:150ms]" />
      <span className="sound-bar [animation-delay:300ms]" />
      <span className="sound-bar [animation-delay:450ms]" />
    </span>
  );
}

// ============================================================================
// Components
// ============================================================================

const OPTIONS: ReadonlyArray<{ language: Language; label: string }> = [
  { language: "ar", label: "العربية" },
  { language: "en", label: "English" },
];

export function LanguageToggle({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}): JSX.Element {
  return (
    <div
      role="group"
      aria-label="Language / اللغة"
      className="mx-auto flex w-full max-w-xs rounded-full border-2 border-primary bg-card p-1"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.language}
          type="button"
          lang={option.language}
          aria-pressed={option.language === language}
          onClick={() => {
            onChange(option.language);
          }}
          className={cn(
            "min-h-11 flex-1 rounded-full px-4 text-base font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/50",
            option.language === language ? "bg-primary text-primary-foreground" : "text-primary",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function ActionButton({
  emphasis,
  onClick,
  children,
}: {
  emphasis: "filled" | "outlined";
  onClick: () => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-16 w-full items-center justify-center rounded-2xl border-2 border-primary px-5 py-3 text-center text-lg font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/50",
        emphasis === "filled"
          ? "bg-primary text-primary-foreground active:bg-primary-pressed"
          : "bg-card text-primary active:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

export function RequestCard({
  request,
  wording,
}: {
  request: HelpRequest;
  wording: Wording;
}): JSX.Element {
  const { status, toggle } = useReadAloud(wording.speechLocale);
  const sentence = wording.sentences[request];
  const highContrast = cardStyleFor(request) === "highContrast";

  return (
    <section
      data-testid="request-card"
      data-card-style={cardStyleFor(request)}
      className={cn(
        "flex flex-col items-center gap-5 rounded-3xl p-6 text-center shadow-card",
        highContrast ? "bg-contrast text-contrast-foreground" : "bg-card text-card-foreground",
      )}
    >
      {request === "inhaler" ? (
        <InhalerIcon className="size-24" />
      ) : (
        <Hand className="size-24" strokeWidth={1.5} aria-hidden="true" />
      )}
      <p className="text-3xl font-bold leading-snug">{sentence}</p>
      <button
        type="button"
        aria-pressed={status === "speaking"}
        onClick={() => {
          toggle(sentence);
        }}
        className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-primary px-5 text-xl font-semibold text-primary-foreground transition-colors active:bg-primary-pressed focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/50"
      >
        <Volume2 className="size-8 shrink-0" aria-hidden="true" />
        <span>{wording.readAloud}</span>
        {status === "speaking" ? <SoundWave /> : null}
      </button>
      {status === "unavailable" ? (
        <p role="status" className="text-base font-medium">
          {wording.soundUnavailable}
        </p>
      ) : null}
      {request === "inhaler" ? (
        <p className="text-lg font-semibold">{wording.inhalerName}</p>
      ) : null}
    </section>
  );
}

// ============================================================================
// Screens Renderer
// ============================================================================

const TITLE = "text-3xl font-bold leading-tight";
const LEAD = "text-xl leading-relaxed text-muted-foreground";
const PANEL = "rounded-3xl bg-card p-6 shadow-card";

interface ScreenProps {
  view: View;
  wording: Wording;
  usage: UsageCounts;
  onNavigate: (view: View) => void;
  onChoose: (request: HelpRequest) => void;
}

function Screen({ view, wording, usage, onNavigate, onChoose }: ScreenProps): JSX.Element {
  switch (view.screen) {
    case "main": {
      return (
        <>
          <div className={`${PANEL} flex flex-col items-center gap-4 py-10 text-center`}>
            <HandHeart className="size-20 text-primary" strokeWidth={1.5} aria-hidden="true" />
            <h1 className={TITLE}>{wording.appName}</h1>
            <p className={LEAD}>{wording.tagline}</p>
          </div>
          <div className="mt-auto pt-8">
            <ActionButton
              emphasis="filled"
              onClick={() => {
                onNavigate({ screen: "select" });
              }}
            >
              {wording.showRequest}
            </ActionButton>
          </div>
        </>
      );
    }
    case "select": {
      return (
        <>
          <h1 className={TITLE}>{wording.selectTitle}</h1>
          <p className={`${LEAD} mt-2`}>{wording.selectPrompt}</p>
          <div className="mt-8 flex flex-col gap-4">
            {orderByUsage(usage).map((request) => (
              <ActionButton
                key={request}
                emphasis="outlined"
                onClick={() => {
                  onChoose(request);
                }}
              >
                {wording.choices[request]}
              </ActionButton>
            ))}
          </div>
          <div className="mt-auto flex justify-start pt-8">
            <button
              type="button"
              onClick={() => {
                onNavigate({ screen: "main" });
              }}
              className="flex min-h-12 items-center gap-2 rounded-xl px-3 text-lg font-semibold text-primary focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/50"
            >
              <ArrowLeft className="size-6 rtl:rotate-180" aria-hidden="true" />
              {wording.back}
            </button>
          </div>
        </>
      );
    }
    case "request": {
      return (
        <>
          <h1 className={TITLE}>{wording.helpTitle}</h1>
          <p className="mt-2 text-base text-muted-foreground">{wording.speakingIsDifficult}</p>
          <div className="mt-6">
            <RequestCard request={view.request} wording={wording} />
          </div>
          <div className="mt-auto flex flex-col gap-4 pt-8">
            <ActionButton
              emphasis="outlined"
              onClick={() => {
                onNavigate({ screen: "wrong", request: view.request });
              }}
            >
              {wording.wrongRequest}
            </ActionButton>
            <ActionButton
              emphasis="filled"
              onClick={() => {
                onNavigate({ screen: "done" });
              }}
            >
              {wording.helpArrived}
            </ActionButton>
          </div>
        </>
      );
    }
    case "wrong": {
      return (
        <>
          <h1 className={TITLE}>{wording.wrongRequest}</h1>
          <div className={`${PANEL} mt-6`}>
            <p className="text-base text-muted-foreground">{wording.showingNow}</p>
            <p className="mt-2 text-2xl font-bold leading-snug">
              {wording.sentences[view.request]}
            </p>
          </div>
          <div className="mt-auto flex flex-col gap-4 pt-8">
            <ActionButton
              emphasis="filled"
              onClick={() => {
                onNavigate({ screen: "select" });
              }}
            >
              {wording.chooseAnother}
            </ActionButton>
            <ActionButton
              emphasis="outlined"
              onClick={() => {
                onNavigate({ screen: "request", request: view.request });
              }}
            >
              {wording.keepRequest}
            </ActionButton>
            <ActionButton
              emphasis="outlined"
              onClick={() => {
                onNavigate({ screen: "cancel", request: view.request });
              }}
            >
              {wording.cancelRequest}
            </ActionButton>
          </div>
        </>
      );
    }
    case "cancel": {
      return (
        <>
          <div className={PANEL}>
            <h1 className={TITLE}>{wording.cancelTitle}</h1>
            <p className={`${LEAD} mt-3`}>{wording.cancelText}</p>
          </div>
          <div className="mt-auto flex flex-col gap-4 pt-8">
            <ActionButton
              emphasis="filled"
              onClick={() => {
                onNavigate({ screen: "request", request: view.request });
              }}
            >
              {wording.keepRequest}
            </ActionButton>
            <ActionButton
              emphasis="outlined"
              onClick={() => {
                onNavigate({ screen: "main" });
              }}
            >
              {wording.confirmCancel}
            </ActionButton>
          </div>
        </>
      );
    }
    case "done": {
      break;
    }
  }

  return (
    <>
      <div className={PANEL}>
        <h1 className={TITLE}>{wording.helpArrived}</h1>
        <p className={`${LEAD} mt-3`}>{wording.closedText}</p>
      </div>
      <div className="mt-auto pt-8">
        <ActionButton
          emphasis="filled"
          onClick={() => {
            onNavigate({ screen: "main" });
          }}
        >
          {wording.backToMain}
        </ActionButton>
      </div>
    </>
  );
}

// ============================================================================
// Main Application Component
// ============================================================================

export default function App(): JSX.Element {
  const [language, setLanguage] = useState<Language>("en");
  const [view, setView] = useState<View>({ screen: "main" });
  const [usage, setUsage] = useState<UsageCounts>(NO_USAGE);
  const wording = WORDING[language];

  // Saved counts are read when the select screen opens, so its order is current.
  const navigate = (next: View): void => {
    if (next.screen === "select") {
      setUsage(loadUsage());
    }
    setView(next);
  };

  const choose = (request: HelpRequest): void => {
    setUsage(recordSelection(request));
    setView({ screen: "request", request });
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
      document.documentElement.dir = wording.direction;
    }
  }, [language, wording.direction]);

  return (
    <div dir={wording.direction} lang={language} className="min-h-dvh bg-background">
      <style>{`
        @keyframes sound-bar {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
        .sound-bar {
          display: block;
          width: 4px;
          height: 100%;
          border-radius: 9999px;
          background-color: currentColor;
          transform: scaleY(0.6);
          animation: sound-bar 0.9s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .sound-bar {
            animation: none;
          }
        }
      `}</style>

      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-4 pb-6">
        <LanguageToggle language={language} onChange={setLanguage} />
        <main className="flex flex-1 flex-col pt-8">
          <Screen
            key={language}
            view={view}
            wording={wording}
            usage={usage}
            onNavigate={navigate}
            onChoose={choose}
          />
        </main>
      </div>
    </div>
  );
}
