import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Clock, Mail, ShieldCheck, Video } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, CALENDLY_URL, EMAIL, SERVICES } from "../content";
import { LAB_API_BASE } from "../lib/lab";
import { PageHero } from "./PageHero";
import { Reveal } from "./Reveal";
import { TurnstileWidget } from "./TurnstileWidget";

type Status = "idle" | "sending" | "sent" | "error" | "verify";

const EXPECTATIONS = [
  {
    code: "01",
    icon: Clock,
    title: "Reply within 1 business day",
    text: "You hear back directly from Sulejman with concrete thoughts — never an automated sales drip.",
  },
  {
    code: "02",
    icon: Video,
    title: "30-minute architecture call",
    text: "We map your current bottleneck live and confirm whether an AI pipeline, KB overhaul or web build fits best.",
  },
  {
    code: "03",
    icon: CheckCircle2,
    title: "Clear scope & deliverables",
    text: "Every engagement starts with small, reviewable milestones so you see working output early.",
  },
];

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
    "mt-1.5 w-full rounded-xl border border-[#c5d3e8] bg-paper/70 px-4 py-3 text-base sm:text-[0.95rem] text-ink placeholder:text-muted/80 outline-none transition focus:border-cobalt focus:bg-white focus:ring-3 focus:ring-cobalt/12";

  const labelClass = "block font-mono text-[11px] font-semibold tracking-wider text-ink/85 uppercase";

  return (
    <>
      <PageHero
        id="contact"
        eyebrow="Free 30-minute discovery call · < 1 business day reply"
        title={
          <h1 className="display max-w-3xl text-4xl text-ink sm:text-6xl lg:text-7xl">
            Let&rsquo;s <span className="accent-serif">talk</span>
          </h1>
        }
        lead="Tell us what is slowing your team down, or what you want to launch next."
        description="Book a 30-minute video call directly on Calendly or send a short project brief through the console below."
        actions={
          <>
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary"
            >
              {CALENDLY_URL ? "Book a discovery call" : "Send a message"}{" "}
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href={`mailto:${EMAIL}`} className="btn btn-ghost">
              <Mail className="h-4 w-4 text-cobalt" /> {EMAIL}
            </a>
          </>
        }
      />

      <section className="bg-paper py-14 sm:py-20" aria-label="Contact brief form">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: What happens next */}
          <div className="min-w-0 lg:col-span-5">
            <Reveal>
              <p className="eyebrow mb-3 text-cobalt">What happens next</p>
              <h2 className="display text-2xl text-ink sm:text-4xl">
                Zero sales fluff. <span className="accent-serif">Straight</span> to architecture.
              </h2>

              <ol className="mt-7 space-y-4">
                {EXPECTATIONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.code}
                      className="flex items-start gap-3.5 rounded-2xl border border-rule bg-white p-4.5 shadow-2xs"
                    >
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt/10 text-cobalt">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-semibold text-cobalt">
                            STEP {item.code}
                          </span>
                          <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Reveal>
          </div>

          {/* Right: Split-Stage Sapphire Console Form */}
          <div className="min-w-0 lg:col-span-7">
            <Reveal delay={0.08}>
              <div className="overflow-hidden rounded-3xl border border-rule bg-white shadow-[0_24px_50px_-28px_rgba(0,112,224,0.22)]">
                {/* Sapphire HUD Header */}
                <div className="relative overflow-hidden bg-gradient-to-br from-[#091e47] via-[#0c2757] to-[#081b3d] px-6 py-4 text-white sm:px-8">
                  <div
                    className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-emerald-200 uppercase">
                      <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                      Project brief console
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-sky-200/90 uppercase">
                      <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
                      Turnstile protected
                    </span>
                  </div>
                </div>

                <form name="contact" onSubmit={onSubmit} className="space-y-4 px-4 py-5 sm:p-8">
                  <p hidden>
                    <label>
                      Do not fill this out: <input name="bot-field" />
                    </label>
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      <span>Your name *</span>
                      <input
                        className={field}
                        type="text"
                        name="name"
                        placeholder="Alex Rivera"
                        required
                        autoComplete="name"
                      />
                    </label>
                    <label className={labelClass}>
                      <span>Work email *</span>
                      <input
                        className={field}
                        type="email"
                        name="email"
                        placeholder="alex@company.com"
                        required
                        autoComplete="email"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      <span>Company</span>
                      <input
                        className={field}
                        type="text"
                        name="company"
                        placeholder="Company or team (optional)"
                        autoComplete="organization"
                      />
                    </label>

                    <label className={labelClass}>
                      <span>Focus module</span>
                      <select className={field} name="service" defaultValue="">
                        <option value="">Select a service (optional)</option>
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
                  </div>

                  <label className={labelClass}>
                    <span>Project or bottleneck *</span>
                    <textarea
                      className={field}
                      name="message"
                      rows={4}
                      placeholder="A few lines about your workflow, current tools, or what you want to launch..."
                      required
                    />
                  </label>

                  <TurnstileWidget onToken={setToken} resetSignal={tsReset} />

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="btn btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending brief..." : "Send message"}{" "}
                    <ArrowUpRight className="h-4 w-4" />
                  </button>

                  {status === "verify" && (
                    <p role="alert" className="text-center text-sm font-medium text-amber-800">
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
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
