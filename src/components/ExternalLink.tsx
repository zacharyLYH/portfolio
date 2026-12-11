import type { ReactNode } from "react";
import { GitFork } from "lucide-react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { useMail } from "@/lib/mail-context";

type PreviewKind = "github" | "linkedin" | "mail" | "web";

function describe(href: string): {
  kind: PreviewKind;
  title: string;
  hint: string;
} {
  if (href.startsWith("mailto:")) {
    return { kind: "mail", title: href.slice(7), hint: "opens a draft" };
  }

  if (href.startsWith("/") && href.endsWith(".pdf")) {
    return {
      kind: "web",
      title: href.split("/").pop() ?? href,
      hint: "downloads",
    };
  }

  try {
    const host = new URL(href).hostname.replace(/^www\./, "");
    const kind: PreviewKind = host.includes("github")
      ? "github"
      : host.includes("linkedin")
        ? "linkedin"
        : "web";
    return { kind, title: host, hint: "opens in a new tab" };
  } catch {
    return { kind: "web", title: href, hint: "opens in a new tab" };
  }
}

function Bar({ className }: { className: string }) {
  return <span className={`block rounded-full bg-white/15 ${className}`} />;
}

function Preview({
  kind,
  email,
  href,
}: {
  kind: PreviewKind;
  email: string;
  href: string;
}) {
  if (kind === "github") {
    const handle = (() => {
      try {
        return new URL(href).pathname.replace(/^\/+|\/+$/g, "") || "profile";
      } catch {
        return "profile";
      }
    })();

    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-full bg-white/10 text-text">
            <GitFork aria-hidden="true" className="size-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[12px] font-medium text-text">
              @{handle}
            </div>
            <div className="text-[10px] text-faint">GitHub profile</div>
          </div>
          <span className="ml-auto h-1.5 w-10 rounded-full bg-[#4daafc]/70" />
        </div>
        <p className="text-[11px] leading-snug text-dim">
          Public repositories, code, and experiments.
        </p>
        <div className="space-y-1.5 pt-1">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-[#4daafc]/70" />
              <Bar className="h-1.5 flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "linkedin") {
    return (
      <div className="space-y-2">
        <div className="h-6 rounded-sm bg-[#4daafc]/25" />
        <div className="-mt-4 flex items-end gap-2 px-1">
          <span className="size-6 rounded-full border-2 border-panel bg-white/25" />
          <Bar className="mb-1 h-1.5 w-20" />
        </div>
        <Bar className="h-1.5 w-2/3" />
        <div className="space-y-1.5 pt-1">
          {[0, 1].map((row) => (
            <div key={row} className="flex items-center gap-2">
              <span className="size-3 rounded-sm bg-white/15" />
              <Bar className="h-1.5 flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "mail") {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-faint">To</span>
          <span className="max-w-52 truncate rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-text">
            {email}
          </span>
        </div>
        <Bar className="h-1.5 w-1/2" />
        <div className="space-y-1.5 pt-1">
          <Bar className="h-1.5 w-full" />
          <Bar className="h-1.5 w-4/5" />
          <Bar className="h-1.5 w-2/3" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="size-3 rounded-sm bg-[#4daafc]/70" />
        <Bar className="h-1.5 w-14" />
        <Bar className="ml-auto h-1.5 w-6" />
      </div>
      <Bar className="h-2 w-4/5" />
      <Bar className="h-1.5 w-3/5" />
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <span className="h-8 rounded-sm bg-white/10" />
        <span className="h-8 rounded-sm bg-white/10" />
      </div>
    </div>
  );
}

export function ExternalLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const { compose } = useMail();
  const { kind, title, hint } = describe(href);
  const mail = kind === "mail";
  const download = href.startsWith("/") && href.endsWith(".pdf");

  return (
    <HoverCard openDelay={220} closeDelay={60}>
      <HoverCardTrigger asChild>
        <a
          href={href}
          {...(mail || download
            ? {}
            : { target: "_blank", rel: "noopener noreferrer" })}
          {...(download ? { download: "" } : {})}
          className={className}
          onClick={
            mail
              ? (event) => {
                  event.preventDefault();
                  compose(title);
                }
              : undefined
          }
        >
          {children}
        </a>
      </HoverCardTrigger>
      <HoverCardContent
        side="top"
        align="start"
        className="w-72 overflow-hidden rounded-xl border-line bg-panel p-0 shadow-2xl"
      >
        <div className="flex items-center gap-1.5 border-b border-line bg-titlebar px-3 py-2">
          <span className="size-1.5 rounded-full bg-[#f85149]/70" />
          <span className="size-1.5 rounded-full bg-[#d29922]/70" />
          <span className="size-1.5 rounded-full bg-[#3fb950]/70" />
          <span className="ml-1.5 truncate font-mono text-[10px] text-dim">
            {title}
          </span>
        </div>
        <div className="px-3 py-3">
          <Preview kind={kind} email={title} href={href} />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2">
          <span className="truncate font-mono text-[10px] text-faint">
            {href}
          </span>
          <span className="shrink-0 text-[10px] text-dim">{hint}</span>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
