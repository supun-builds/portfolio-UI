"use client";

import { useState } from "react";
import { API_URL } from "@/lib/api";

const input =
  "mt-2 block min-h-11 w-full border border-mute/60 bg-night px-3 py-2 text-base text-cream placeholder:text-mute transition-colors duration-300 ease-settle hover:border-cream aria-invalid:border-rose";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

function validate(d: Record<string, string>): Errors {
  const errors: Errors = {};
  if (!d.name?.trim()) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email?.trim() ?? "")) errors.email = "Enter an email address like name@example.com.";
  if ((d.message?.trim().length ?? 0) < 5) errors.message = "Write a message of at least 5 characters.";
  return errors;
}

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? <span id={id} className="title-4 mt-1 block text-rose">{text}</span> : null;
}

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Errors>({});
  const [sentTo, setSentTo] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    data.email = data.email.trim();
    const invalid = validate(data);
    setFields(invalid);
    setError("");
    const first = Object.keys(invalid)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message ?? "Your message was not sent. Try again in a moment.");
      setSentTo(data.email);
      form.reset();
      setState("sent");
    } catch (err) {
      setError(err instanceof TypeError ? "Could not reach the server. Check your connection and try again." : (err as Error).message);
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="border border-line bg-panel p-6 md:p-8">
        <p className="heading-5">Message sent</p>
        <p className="body-3 mt-2 text-mute">Thanks for writing. I&apos;ll reply to {sentTo}.</p>
        <button type="button" onClick={() => setState("idle")} className="btn btn-secondary mt-6">Send another message</button>
      </div>
    );
  }

  const clear = (key: keyof Errors) => () => setFields((f) => (f[key] ? { ...f, [key]: undefined } : f));
  const bind = (key: keyof Errors) => ({
    name: key,
    required: true,
    onChange: clear(key),
    "aria-invalid": fields[key] ? true : undefined,
    "aria-describedby": fields[key] ? `${key}-error` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="relative space-y-6 border border-line bg-panel p-5 sm:p-6 md:p-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="title-4 block">
          Name
          <input {...bind("name")} maxLength={100} autoComplete="name" className={input} />
          <FieldError id="name-error" text={fields.name} />
        </label>
        <label className="title-4 block">
          Email
          <input {...bind("email")} type="email" maxLength={200} autoComplete="email" className={input} />
          <FieldError id="email-error" text={fields.email} />
        </label>
      </div>
      <label className="title-4 block">
        Subject <span className="text-mute">(optional)</span>
        <input name="subject" maxLength={150} className={input} />
      </label>
      <label className="title-4 block">
        Message
        <textarea {...bind("message")} maxLength={4000} rows={5} placeholder="Tell me about the role, project or question." className={`${input} resize-y`} />
        <FieldError id="message-error" text={fields.message} />
      </label>
      {/* Honeypot: hidden from people, bots fill it in */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      {error && <p role="alert" className="title-4 border border-rose px-3 py-2 text-rose">{error}</p>}

      <button type="submit" disabled={state === "sending"} className="btn btn-primary">
        {state === "sending" ? "Sending message" : "Send message"}
      </button>
    </form>
  );
}
