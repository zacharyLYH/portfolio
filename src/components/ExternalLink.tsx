import type { ReactNode } from "react";
import { GitFork } from "lucide-react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { useMail } from "@/lib/mail-context";
import { cn } from "@/lib/utils";

type LinkPreviewKind = "github" | "linkedin" | "mail" | "web";

interface LinkPreview {
  previewKind: LinkPreviewKind;
  previewTitle: string;
  previewHint: string;
  githubHandle?: string;
}

function describeLink(linkHref: string): LinkPreview {
  if (linkHref.startsWith("mailto:")) {
    return {
      previewKind: "mail",
      previewTitle: linkHref.slice(7),
      previewHint: "opens a draft",
    };
  }

  if (linkHref.startsWith("/") && linkHref.endsWith(".pdf")) {
    return {
      previewKind: "web",
      previewTitle: linkHref.split("/").pop() ?? linkHref,
      previewHint: "downloads",
    };
  }

  try {
    const parsedUrl = new URL(linkHref);
    const linkHost = parsedUrl.hostname.replace(/^www\./, "");

    if (linkHost.includes("github")) {
      return {
        previewKind: "github",
        previewTitle: linkHost,
        previewHint: "opens in a new tab",
        githubHandle:
          parsedUrl.pathname.replace(/^\/+|\/+$/g, "") || "profile",
      };
    }

    return {
      previewKind: linkHost.includes("linkedin") ? "linkedin" : "web",
      previewTitle: linkHost,
      previewHint: "opens in a new tab",
    };
  } catch {
    return {
      previewKind: "web",
      previewTitle: linkHref,
      previewHint: "opens in a new tab",
    };
  }
}

function PreviewSkeletonBar({ barClassName }: { barClassName: string }) {
  return (
    <span className={cn("block rounded-full bg-white/15", barClassName)} />
  );
}

function Preview({
  previewKind,
  recipientEmail,
  githubHandle,
}: {
  previewKind: LinkPreviewKind;
  recipientEmail: string;
  githubHandle: string;
}) {
  if (previewKind === "github") {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-full bg-white/10 text-text">
            <GitFork aria-hidden="true" className="size-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[12px] font-medium text-text">
              @{githubHandle}
            </div>
            <div className="text-[10px] text-faint">GitHub profile</div>
          </div>
          <span className="ml-auto h-1.5 w-10 rounded-full bg-[#4daafc]/70" />
        </div>
        <p className="text-[11px] leading-snug text-dim">
          Public repositories, code, and experiments.
        </p>
        <div className="space-y-1.5 pt-1">
          {[0, 1, 2].map((skeletonRow) => (
            <div key={skeletonRow} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-[#4daafc]/70" />
              <PreviewSkeletonBar barClassName="h-1.5 flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (previewKind === "linkedin") {
    return (
      <div className="space-y-2">
        <div className="h-6 rounded-sm bg-[#4daafc]/25" />
        <div className="-mt-4 flex items-end gap-2 px-1">
          <span className="size-6 rounded-full border-2 border-panel bg-white/25" />
          <PreviewSkeletonBar barClassName="mb-1 h-1.5 w-20" />
        </div>
        <PreviewSkeletonBar barClassName="h-1.5 w-2/3" />
        <div className="space-y-1.5 pt-1">
          {[0, 1].map((skeletonRow) => (
            <div key={skeletonRow} className="flex items-center gap-2">
              <span className="size-3 rounded-sm bg-white/15" />
              <PreviewSkeletonBar barClassName="h-1.5 flex-1" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (previewKind === "mail") {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-faint">To</span>
          <span className="max-w-52 truncate rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-text">
            {recipientEmail}
          </span>
        </div>
        <PreviewSkeletonBar barClassName="h-1.5 w-1/2" />
        <div className="space-y-1.5 pt-1">
          <PreviewSkeletonBar barClassName="h-1.5 w-full" />
          <PreviewSkeletonBar barClassName="h-1.5 w-4/5" />
          <PreviewSkeletonBar barClassName="h-1.5 w-2/3" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="size-3 rounded-sm bg-[#4daafc]/70" />
        <PreviewSkeletonBar barClassName="h-1.5 w-14" />
        <PreviewSkeletonBar barClassName="ml-auto h-1.5 w-6" />
      </div>
      <PreviewSkeletonBar barClassName="h-2 w-4/5" />
      <PreviewSkeletonBar barClassName="h-1.5 w-3/5" />
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <span className="h-8 rounded-sm bg-white/10" />
        <span className="h-8 rounded-sm bg-white/10" />
      </div>
    </div>
  );
}

export function ExternalLink({
  linkHref,
  linkContent,
  className,
}: {
  linkHref: string;
  linkContent: ReactNode;
  className?: string;
}) {
  const { composeEmail } = useMail();
  const {
    previewKind,
    previewTitle,
    previewHint,
    githubHandle = "profile",
  } = describeLink(linkHref);
  const opensMailComposer = previewKind === "mail";
  const isDownloadLink =
    linkHref.startsWith("/") && linkHref.endsWith(".pdf");

  return (
    <HoverCard openDelay={220} closeDelay={60}>
      <HoverCardTrigger asChild>
        <a
          href={linkHref}
          {...(opensMailComposer || isDownloadLink
            ? {}
            : { target: "_blank", rel: "noopener noreferrer" })}
          {...(isDownloadLink ? { download: "" } : {})}
          className={className}
          onClick={
            opensMailComposer
              ? (clickEvent) => {
                  clickEvent.preventDefault();
                  composeEmail(previewTitle);
                }
              : undefined
          }
        >
          {linkContent}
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
            {previewTitle}
          </span>
        </div>
        <div className="px-3 py-3">
          <Preview
            previewKind={previewKind}
            recipientEmail={previewTitle}
            githubHandle={githubHandle}
          />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2">
          <span className="truncate font-mono text-[10px] text-faint">
            {linkHref}
          </span>
          <span className="shrink-0 text-[10px] text-dim">{previewHint}</span>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
