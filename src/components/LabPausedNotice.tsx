import { ArrowUpRight, Mail, PauseCircle, Video } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, EMAIL } from "../content";

type Props = {
  toolName: string;
  onClose?: () => void;
};

export function LabPausedNotice({ toolName, onClose }: Props) {
  const mailHref = `mailto:${EMAIL}?subject=${encodeURIComponent(`Live Demo Request: ${toolName}`)}`;

  return (
    <div className="rounded-2xl border border-amber-300/60 bg-amber-50/70 p-6 text-center sm:p-8">
      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <PauseCircle className="h-6 w-6" />
      </span>

      <p className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-700">
        Temporarily paused
      </p>
      <h4 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
        Live self-serve runs are paused right now
      </h4>
      <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted">
        We temporarily paused automated <strong className="font-semibold text-ink">{toolName}</strong>{" "}
        runs to manage AI compute credits. Want to see it in action on your own brand, product, or
        workflow? Send us an email or book a quick video call for a live walkthrough.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <a
          href={BOOK_HREF}
          {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={onClose}
          className="btn btn-primary"
        >
          <Video className="h-4 w-4" />
          Book a video call
          <ArrowUpRight className="h-4 w-4" />
        </a>
        <a href={mailHref} className="btn btn-ghost">
          <Mail className="h-4 w-4 text-cobalt" />
          {EMAIL}
        </a>
      </div>
    </div>
  );
}
