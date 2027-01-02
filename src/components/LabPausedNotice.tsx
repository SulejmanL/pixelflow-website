import { ArrowUpRight, Mail, PauseCircle, Video } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, EMAIL } from "../contentCore";

type Props = {
  toolName: string;
  onClose?: () => void;
};

export function LabPausedNotice({ toolName, onClose }: Props) {
  const mailHref = `mailto:${EMAIL}?subject=${encodeURIComponent(`Live Demo Request: ${toolName}`)}`;

  return (
    <div className="rounded-2xl border border-rule bg-white p-6 text-center shadow-xs sm:p-8">
      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cobalt/10 text-cobalt">
        <PauseCircle className="h-6 w-6" />
      </span>

      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-3 py-1 font-mono text-[10.5px] font-semibold tracking-wider text-cobalt uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        On-request demo mode
      </p>
      <h4 className="mt-3 text-xl font-semibold tracking-tight text-ink">
        Run {toolName} live with us on your brand
      </h4>
      <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted">
        Self-serve runs are temporarily paused to conserve AI compute credits. Book a quick video
        walkthrough or send us an email and we will trigger{" "}
        <strong className="font-semibold text-ink">{toolName}</strong> live on your own product,
        photo, or workflow.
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
