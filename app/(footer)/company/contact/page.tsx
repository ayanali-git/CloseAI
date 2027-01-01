"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Asterisk, Mail, MapPin } from "lucide-react";
import { AnimatedArrow, AnimatedArrowUpRight } from "@/components/ui/animated";
import { Button, LoadingButtonLabel } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  DictationButton,
  useDictation,
  useTextareaScrollMask,
} from "@/components/ui/textarea";
import { useInputScrollMask } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import toast from "@/lib/toast";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export default function ContactPage() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const {
    scrollMaskClass: nameScrollMaskClass,
    updateScrollMask: updateNameScrollMask,
  } = useInputScrollMask(nameInputRef, [name]);
  const {
    scrollMaskClass: emailScrollMaskClass,
    updateScrollMask: updateEmailScrollMask,
  } = useInputScrollMask(emailInputRef, [email]);
  const messageTextareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    scrollMaskClass: messageScrollMaskClass,
    updateScrollMask: updateMessageScrollMask,
  } = useTextareaScrollMask(messageTextareaRef, [message]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);


  const validate = (fields?: Partial<Record<keyof FormErrors, string>>) => {
    const n = fields?.name ?? name;
    const e = fields?.email ?? email;
    const m = fields?.message ?? message;
    const newErrors: FormErrors = {};

    if (!n.trim()) {
      newErrors.name = "Name is required";
    }

    if (!e.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim())) {
      newErrors.email = "Please enter a valid email";
    }

    if (!m.trim()) {
      newErrors.message = "Message is required";
    } else if (m.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    }

    return newErrors;
  };

  const handleBlur = (field: keyof FormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate());
  };

  const handleChange = (
    field: keyof FormErrors,
    value: string,
    setter: (v: string) => void
  ) => {
    setter(value);
    if (touched[field] || submitted) {
      setErrors(validate({ [field]: value }));
    }
  };

  const { isListening, dictationEnabled, toggleDictation, stopDictation } =
    useDictation({
      value: message,
      onChange: (next) => handleChange("message", next, setMessage),
      disabled: isSubmitting,
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ name: true, email: true, message: true });

    const newErrors = validate();
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0 && !isSubmitting) {
      stopDictation();
      setIsSubmitting(true);
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, message }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to send message");
        }

        toast.success("Thank you! Your message has been sent.");
        setName("");
        setEmail("");
        setMessage("");
        setErrors({});
        setTouched({});
        setSubmitted(false);
      } catch (err: any) {
        toast.error(
          err?.message || "Failed to send message. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="py-12 sm:py-16 w-full min-w-0">
      <header className="mb-12 sm:mb-16">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-foreground mb-4 sm:mb-6">
          Contact Us
        </h1>
        <p className="text-base sm:text-xl text-muted-foreground">
          Get in touch with the CloseAI for support, press, and
          partnerships.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 w-full">
        <div className="w-full p-6 sm:p-8 md:p-10 bg-card border border-border/80 dark:border-none rounded-2xl">
          <h2 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 text-foreground">
            Get in touch
          </h2>
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div>
              <label
                className="flex items-center text-base font-medium mb-1.5 text-foreground"
                htmlFor="name"
              >
                Name<Asterisk size={12} className="w-3 h-3 text-red-500 -translate-y-1" />
              </label>
              <div
                onMouseDown={(e) => {
                  if (e.target === e.currentTarget) {
                    e.preventDefault();
                    nameInputRef.current?.focus();
                  }
                }}
                className={`flex items-center w-full p-3 bg-card border rounded-full transition-colors cursor-text ${
                  errors.name && touched.name
                    ? "border-red-500/80"
                    : user ? "border-border/80" : "border-border/80 dark:border-white/10"
                }`}
              >
                <input
                  ref={nameInputRef}
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleChange("name", e.target.value, setName)}
                  onScroll={updateNameScrollMask}
                  onBlur={() => handleBlur("name")}
                  className={cn(
                    "w-full min-w-0 bg-transparent border-0 p-0 focus:outline-none text-base placeholder:text-foreground",
                    nameScrollMaskClass
                  )}
                  placeholder="Full name"
                />
              </div>
              {errors.name && touched.name && (
                <p className="mt-1.5 text-sm text-red-500">{errors.name}</p>
              )}
            </div>
            <div>
              <label
                className="flex items-center text-base font-medium mb-1.5 text-foreground"
                htmlFor="email"
              >
                Email<Asterisk size={12} className="w-3 h-3 text-red-500 -translate-y-1" />
              </label>
              <div
                onMouseDown={(e) => {
                  if (e.target === e.currentTarget) {
                    e.preventDefault();
                    emailInputRef.current?.focus();
                  }
                }}
                className={`flex items-center w-full p-3 bg-card border rounded-full transition-colors cursor-text ${
                  errors.email && touched.email
                    ? "border-red-500/80"
                    : user ? "border-border/80" : "border-border/80 dark:border-white/10"
                }`}
              >
                <input
                  ref={emailInputRef}
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) =>
                    handleChange("email", e.target.value, setEmail)
                  }
                  onScroll={updateEmailScrollMask}
                  onBlur={() => handleBlur("email")}
                  className={cn(
                    "w-full min-w-0 bg-transparent border-0 p-0 focus:outline-none text-base placeholder:text-foreground",
                    emailScrollMaskClass
                  )}
                  placeholder="Email address"
                />
              </div>
              {errors.email && touched.email && (
                <p className="mt-1.5 text-sm text-red-500">{errors.email}</p>
              )}
            </div>
            <div>
              <label
                className="flex items-center text-base font-medium mb-1.5 text-foreground"
                htmlFor="message"
              >
                Message<Asterisk size={12} className="w-3 h-3 text-red-500 -translate-y-1" />
              </label>
              <div
                className={cn(
                  "flex flex-col w-full min-h-[140px] max-h-[260px] bg-card rounded-2xl rounded-br-[4px] transition-colors resize-y overflow-hidden border",
                  errors.message && touched.message
                    ? "border-red-500/80"
                    : user ? "border-border/80" : "border-border/80 dark:border-white/10"
                )}
              >
                <textarea
                  ref={messageTextareaRef}
                  id="message"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) =>
                    handleChange("message", e.target.value, setMessage)
                  }
                  onScroll={updateMessageScrollMask}
                  onBlur={() => handleBlur("message")}
                  placeholder="How can we help?"
                  className={cn(
                    "w-full flex-1 min-h-[76px] p-3 pb-1 bg-transparent text-sm sm:text-base leading-relaxed placeholder:text-foreground outline-none border-0 resize-none",
                    messageScrollMaskClass
                  )}
                />
                {dictationEnabled && (
                  <div className="flex items-center justify-end px-3 pb-3 pt-1 shrink-0">
                    <DictationButton
                      isListening={isListening}
                      onToggle={toggleDictation}
                      disabled={isSubmitting}
                      size="lg"
                      tone={user ? "default" : "guest"}
                      preserveFocus
                    />
                  </div>
                )}
              </div>
              {errors.message && touched.message && (
                <p className="mt-1.5 text-sm text-red-500">{errors.message}</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 rounded-full bg-foreground text-background font-medium text-base hover:opacity-90 active:opacity-60 transition-colors cursor-pointer disabled:pointer-events-auto disabled:opacity-60 disabled:hover:opacity-60 disabled:cursor-not-allowed"
            >
              <LoadingButtonLabel loading={isSubmitting}>Send message</LoadingButtonLabel>
            </Button>
          </form>
        </div>

        <div className="w-full space-y-8 flex flex-col justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold mb-4 text-foreground">
              Inquiries
            </h2>
            <div className="w-full space-y-3">
              <a
                href="mailto:support@trycloseai.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "w-full group flex items-center justify-between p-4 bg-card hover:bg-secondary border border-border/80 dark:border-none rounded-2xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                  user ? "dark:hover:bg-[#202020]" : "dark:hover:bg-[#404040]"
                )}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl border border-border/80 dark:border-none flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground text-base">
                      Support
                    </div>
                    <div className="text-sm text-muted-foreground">
                      support@trycloseai.vercel.app
                    </div>
                  </div>
                </div>
                <AnimatedArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </a>

              <a
                href="mailto:press@trycloseai.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "w-full group flex items-center justify-between p-4 bg-card hover:bg-secondary border border-border/80 dark:border-none rounded-2xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                  user ? "dark:hover:bg-[#202020]" : "dark:hover:bg-[#404040]"
                )}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl border border-border/80 dark:border-none flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground text-base">
                      Press
                    </div>
                    <div className="text-sm text-muted-foreground">
                      press@trycloseai.vercel.app
                    </div>
                  </div>
                </div>
                <AnimatedArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-semibold mb-4 text-foreground">
              Office
            </h2>
            <a
              href="https://www.google.com/maps/search/?api=1&query=1455+3rd+St%2C+San+Francisco%2C+CA+94158%2C+USA"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "w-full group flex items-center justify-between p-4 bg-card hover:bg-secondary border border-border/80 dark:border-none rounded-2xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 ring-offset-background",
                user ? "dark:hover:bg-[#202020]" : "dark:hover:bg-[#404040]"
              )}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl border border-border/80 dark:border-none flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                </div>
                <div>
                  <div className="font-medium text-foreground text-base mb-0.5">
                    CloseAI
                  </div>
                  <div className="text-sm text-muted-foreground">
                    1455 3rd Street
                    <br />
                    San Francisco, CA 94158, USA
                  </div>
                </div>
              </div>
              <AnimatedArrow
                size={20}
                className="text-muted-foreground group-hover:text-foreground transition-colors"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
