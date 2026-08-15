import { useReducer, useState, useEffect } from "react";
import { toast } from "sonner";
import { Turnstile } from "@marsidev/react-turnstile";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { checkContactRateLimit, recordContactSubmission, formatRemainingTime } from "@/commons/helpers/rate-limit";
import { socialCards } from "@/commons/constants/contact";
import { fetchEmailWithCache } from "@/lib/constants/socials";
import { Clock, Send, Loader2, ArrowUpRight } from "lucide-react";

const initialState = {
  email: "",
  name: "",
  message: "",
};

type FormAction =
  | { type: "SET_EMAIL"; payload: string }
  | { type: "SET_NAME"; payload: string }
  | { type: "SET_MESSAGE"; payload: string }
  | { type: "RESET" };

interface FormState {
  email: string;
  name: string;
  message: string;
}

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "SET_EMAIL":
      return { ...state, email: action.payload };
    case "SET_NAME":
      return { ...state, name: action.payload };
    case "SET_MESSAGE":
      return { ...state, message: action.payload };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

export default function ContactForm() {
  const [formState, dispatch] = useReducer(formReducer, initialState);
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rateLimitRemaining, setRateLimitRemaining] = useState<number | null>(null);
  const [emailHref, setEmailHref] = useState("#");

  useEffect(() => {
    fetchEmailWithCache().then((email) => {
      if (email && email !== "#") {
        setEmailHref(`mailto:${email}`);
      }
    });
  }, []);

  useEffect(() => {
    const rateLimitStatus = checkContactRateLimit();
    if (!rateLimitStatus.allowed && rateLimitStatus.remainingTime) {
      setRateLimitRemaining(rateLimitStatus.remainingTime);
    }
  }, []);

  useEffect(() => {
    if (rateLimitRemaining && rateLimitRemaining > 0) {
      const timer = setInterval(() => {
        setRateLimitRemaining((prev) => {
          if (prev && prev > 1) {
            return prev - 1;
          }
          return null;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [rateLimitRemaining]);

  const sendEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const rateLimitStatus = checkContactRateLimit();
    if (!rateLimitStatus.allowed && rateLimitStatus.remainingTime) {
      toast.error(`Please wait ${formatRemainingTime(rateLimitStatus.remainingTime)} before sending another message`);
      setRateLimitRemaining(rateLimitStatus.remainingTime);
      return;
    }

    if (!turnstileToken) {
      toast.error("Please complete the CAPTCHA verification");
      return;
    }

    setIsSubmitting(true);

    const fetchPromise = async () => {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formState.email,
          name: formState.name,
          message: formState.message,
          turnstileToken,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to send email");
      }
      return data;
    };

    try {
      toast.promise(
        fetchPromise(),
        {
          loading: "Sending email...",
          success: () => {
            dispatch({ type: "RESET" });
            setTurnstileToken("");
            recordContactSubmission();
            setRateLimitRemaining(300);
            return "Email sent successfully! Please wait 5 minutes before sending another message.";
          },
          error: (err: any) => {
            return err.message || "Failed to send email. Please try again.";
          },
        }
      );
    } catch (err) {
      // Handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormDisabled = isSubmitting || (rateLimitRemaining !== null && rateLimitRemaining > 0);

  const renderButtonContent = () => {
    if (isSubmitting) {
      return (
        <>
          <Loader2 className="size-4 animate-spin" />
          Sending...
        </>
      );
    }

    if (rateLimitRemaining !== null && rateLimitRemaining > 0) {
      return (
        <>
          <Clock className="size-4" />
          Wait {formatRemainingTime(rateLimitRemaining)}
        </>
      );
    }

    return (
      <>
        <Send className="size-4" />
        Send Email
      </>
    );
  };

  // Split cards for layout: gmail (full width), rest (grid)
  const fullWidthCard = socialCards.find(card => card.id === "gmail");
  const gridCards = socialCards.filter(card => card.id !== "gmail");

  return (
    <section id="contact-section" className="w-full font-sans text-left">
      {/* Header */}
      <div className="sticky top-0 z-30 flex flex-col justify-center bg-background/95 backdrop-blur-md border-b pb-4 pt-4 mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Contact
        </h1>
        <p className="text-muted-foreground text-xs sm:text-sm">
          Let&apos;s get in touch
        </p>
      </div>

      <hr className="border-t border-dashed border-zinc-200 dark:border-zinc-800 my-4" />

      {/* Social Media Section */}
      <div className="space-y-6">
        <h3 className="text-xs md:text-sm font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          Find me on social media
        </h3>

        {/* Stay in Touch (Full Width Card) */}
        {fullWidthCard && (
          <div className={`p-6 md:p-8 rounded-2xl relative overflow-hidden flex flex-row items-center justify-between min-h-[160px] ${fullWidthCard.gradientClass}`}>
            <div className="flex flex-col gap-3 z-10">
              <div>
                <h4 className="text-white font-bold text-lg md:text-xl mb-1">{fullWidthCard.title}</h4>
                <p className="text-white/80 text-xs md:text-sm max-w-[280px] md:max-w-[400px] font-desc leading-relaxed">
                  {fullWidthCard.description}
                </p>
              </div>
              <a
                href={fullWidthCard.id === "gmail" ? emailHref : fullWidthCard.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group inline-flex items-center gap-1 bg-white/95 text-xs md:text-sm px-4 py-2 rounded-lg font-semibold shadow-xs hover:shadow-md hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 w-fit ${fullWidthCard.buttonTextColor}`}
              >
                {fullWidthCard.buttonText}
                <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>

            {/* Logo box */}
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 z-10">
              <fullWidthCard.logo className="w-9 h-9 md:w-11 md:h-11 text-white" />
            </div>
          </div>
        )}

        {/* 2-Column Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gridCards.map((card) => (
            <div
              key={card.id}
              className={`p-6 md:p-8 rounded-2xl relative overflow-hidden flex flex-row items-center justify-between min-h-[160px] ${card.gradientClass}`}
            >
              <div className="flex flex-col gap-3 z-10">
                <div>
                  <h4 className="text-white font-bold text-base md:text-lg mb-1">{card.title}</h4>
                  <p className="text-white/80 text-xs md:text-sm max-w-[180px] md:max-w-[220px] font-desc leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <a
                  href={card.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex items-center gap-1 bg-white/95 text-xs md:text-sm px-4 py-2 rounded-lg font-semibold shadow-xs hover:shadow-md hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 w-fit ${card.buttonTextColor}`}
                >
                  {card.buttonText}
                  <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>

              {/* Logo box */}
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 z-10">
                <card.logo className="w-9 h-9 md:w-11 md:h-11 text-white" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <hr className="border-t border-dashed border-zinc-200 dark:border-zinc-800 my-8" />

      {/* Form Message Section */}
      <div className="space-y-6">
        <h3 className="text-xs md:text-sm font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          Or send me a message
        </h3>

        {rateLimitRemaining !== null && rateLimitRemaining > 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-600 dark:text-amber-400">
            <Clock className="size-4 shrink-0" />
            <p>Please wait {formatRemainingTime(rateLimitRemaining)} before sending another message.</p>
          </div>
        )}

        <form onSubmit={sendEmail} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="name" className="sr-only">Name</label>
              <Input
                id="name"
                type="text"
                placeholder="Name"
                value={formState.name}
                onChange={(e) => dispatch({ type: "SET_NAME", payload: e.target.value })}
                disabled={isFormDisabled}
                required
                className="bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 rounded-xl px-4 py-3 h-12 text-sm focus-visible:ring-1 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-700 w-full"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="email" className="sr-only">Email</label>
              <Input
                id="email"
                type="email"
                placeholder="Email"
                value={formState.email}
                onChange={(e) => dispatch({ type: "SET_EMAIL", payload: e.target.value })}
                disabled={isFormDisabled}
                required
                className="bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 rounded-xl px-4 py-3 h-12 text-sm focus-visible:ring-1 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-700 w-full"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="message" className="sr-only">Message</label>
            <Textarea
              id="message"
              placeholder="Message"
              className="bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 rounded-xl px-4 py-3 min-h-[140px] resize-none text-sm focus-visible:ring-1 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-700 w-full"
              value={formState.message}
              onChange={(e) => dispatch({ type: "SET_MESSAGE", payload: e.target.value })}
              disabled={isFormDisabled}
              required
            />
          </div>

          {/* Turnstile Captcha Widget */}
          <div className="flex justify-start">
            <Turnstile
              siteKey={import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? ""}
              onSuccess={(token) => setTurnstileToken(token)}
              onError={() => setTurnstileToken("")}
              onExpire={() => setTurnstileToken("")}
              options={{
                theme: "auto",
                size: "normal",
              }}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!turnstileToken || isFormDisabled}
            className="w-full bg-[#27272a] hover:bg-[#3f3f46] active:bg-[#18181b] disabled:opacity-50 disabled:pointer-events-none text-white border border-[#3f3f46]/50 rounded-xl py-3 text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer h-12"
          >
            {renderButtonContent()}
          </button>
        </form>
      </div>
    </section>
  );
}
