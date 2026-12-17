import { useState, type FormEvent } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, CALENDLY_URL, EMAIL, SERVICES } from "../content";
import { LAB_API_BASE } from "../lib/lab";
import { Reveal } from "./Reveal";
import { TurnstileWidget } from "./TurnstileWidget";

type Status = "idle" | "sending" | "sent" | "error" | "verify";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [token, setToken] = useState("");
  const [tsReset, setTsReset] = useState(0);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("bot-field")) return;
    if (!token) {
      setStatus("verify");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(`${LAB_API_BASE}/contact-form`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") || "").trim(),
          email: String(data.get("email") || "").trim(),
          company: String(data.get("company") || "").trim(),
          service: String(data.get("service") || "").trim(),
          message: String(data.get("message") || "").trim(),
          website: String(data.get("bot-field") || "").trim(),
          turnstileToken: token,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (!res.ok || json.ok === false) throw new Error(String(res.status));
      form.reset();
      setToken("");
      setTsReset((n) => n + 1);
      setStatus("sent");
    } catch {
      setToken("");
      setTsReset((n) => n + 1);
      setStatus("error");
    }
  };

  const field =
    "w-full rounded-xl border border-rule bg-paper px-4 py-3.5 text-base sm:text-[0.95rem] text-ink placeholder:text-muted/70 outline-none transition focus:border-cobalt focus:bg-white";

  return (
    <section id="contact" className="relative overflow-hidden bg-paper text-ink" aria-labelledby="contact-title">
      <div className="grid-bg absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,rgba(0,184,255,0)_70%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid grid-cols-1 max-w-7xl gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <Reveal>
            <p className="eyebrow mb-5 text-cobalt">Free 30-minute discovery call</p>
            <h2 id="contact-title" className="display text-5xl sm:text-7xl lg:text-8xl">
              Let&rsquo;s <span className="accent-serif">talk</span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
              Tell us what is slowing your team down, or what you want to launch. We reply within
              one business day.
            </p>

            <div className="mt-7 sm:mt-9 flex flex-wrap items-center gap-3">
              <a
                href={BOOK_HREF}
                {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="btn btn-primary"
              >
                {CALENDLY_URL ? "Book a discovery call" : "Send a message"} <ArrowUpRight className="h-4 w-4" />
              </a>
              <a href={`mailto:${EMAIL}`} className="btn btn-ghost">
                <Mail className="h-4 w-4 text-cobalt" /> {EMAIL}
              </a>
            </div>
          </Reveal>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <Reveal delay={0.1}>
            <form
              name="contact"
              onSubmit={onSubmit}
              className="space-y-4 rounded-3xl border border-rule bg-white p-6 shadow-[0_24px_50px_-28px_rgba(0,119,230,0.22)] sm:p-8"
            >
              <p hidden>
                <label>
                  Do not fill this out: <input name="bot-field" />
                </label>
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="sr-only">Your name</span>
                  <input className={field} type="text" name="name" placeholder="Your name" required autoComplete="name" />
                </label>
                <label className="block">
                  <span className="sr-only">Work email</span>
                  <input className={field} type="email" name="email" placeholder="Work email" required autoComplete="email" />
                </label>
              </div>

              <label className="block">
                <span className="sr-only">Company</span>
                <input className={field} type="text" name="company" placeholder="Company (optional)" autoComplete="organization" />
              </label>

              <label className="block">
                <span className="sr-only">What do you need?</span>
                <select className={field} name="service" defaultValue="">
                  <option value="" disabled>
                    What do you need?
                  </option>
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.title} className="text-black">
                      {s.title}
                    </option>
                  ))}
                  <option value="Not sure yet" className="text-black">
                    Not sure yet
                  </option>
                </select>
              </label>

              <label className="block">
                <span className="sr-only">Message</span>
                <textarea className={field} name="message" rows={4} placeholder="A few lines about your project or problem" required />
              </label>

              <TurnstileWidget onToken={setToken} resetSignal={tsReset} />

              <button
                type="submit"
                disabled={status === "sending"}
                className="btn btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "sending" ? "Sending..." : "Send message"} <ArrowUpRight className="h-4 w-4" />
              </button>

              {status === "verify" && (
                <p role="alert" className="text-center text-sm font-medium text-amber-700">
                  Please complete the security check above before sending.
                </p>
              )}

              {status === "sent" && (
                <p role="status" className="text-center text-sm font-medium text-emerald-700">
                  Thanks! Your message is on its way. We will reply within one business day.
                </p>
              )}
              {status === "error" && (
                <p role="alert" className="text-center text-sm font-medium text-rose-600">
                  Something went wrong. Please email us at{" "}
                  <a className="underline" href={`mailto:${EMAIL}`}>
                    {EMAIL}
                  </a>
                  .
                </p>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
