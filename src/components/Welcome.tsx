import { Fragment, lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LineShadowText } from "@/components/ui/line-shadow-text";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { FileTypeIcon } from "@/components/FileTypeIcon";
import { Highlighter } from "./ui/highlighter";
import { VideoIntro } from "./VideoIntro";
import {
  resumeDownloadHref,
  resumeFileName,
} from "@/data/content";
import {
  portfolioProfile,
  recentlyOpenedPaths,
  welcomeQuickActions,
} from "@/data/portfolio";
import { fileNameOf } from "@/lib/file-type";

const WritingsPreview = lazy(() => import("./WritingsPreview"));

function IntroWithHighlights() {
  return portfolioProfile.intro.map((introSegment, segmentIndex) => {
    if (introSegment.highlight === "underline") {
      return (
        <Highlighter
          key={segmentIndex}
          action="underline"
          color="#FF9800"
          iterations={1}
          strokeWidth={2}
          animationDuration={900}
        >
          {introSegment.text}
        </Highlighter>
      );
    }
    if (introSegment.highlight === "marker") {
      return (
        <Highlighter
          key={segmentIndex}
          action="highlight"
          color="rgba(77, 170, 252, 0.35)"
          iterations={2}
          padding={3}
          animationDuration={900}
        >
          {introSegment.text}
        </Highlighter>
      );
    }
    return <Fragment key={segmentIndex}>{introSegment.text}</Fragment>;
  });
}

export function Welcome({
  onOpenFile,
}: {
  onOpenFile: (filePath: string) => void;
}) {
  return (
    <div className="welcome-scroll scroll-area relative min-h-0 flex-1 overflow-y-auto">
      <div aria-hidden="true" className="welcome-aurora" />
      <div className="welcome-inner relative mx-auto w-full max-w-[46rem] px-6 py-5 sm:px-8 sm:py-8">
        <div className="welcome-grid grid gap-4">
          <div className="min-w-0">
            <header className="flex items-start gap-3">
              <div
                role="img"
                aria-label={portfolioProfile.name}
                className="flex size-10 shrink-0 items-center justify-center rounded-md border border-line bg-panel-2 text-xl"
              >
                👨‍💻
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-[0.08em] text-keyword uppercase coarse:text-[9px]">
                  README.md
                </p>
                <h1 className="welcome-title mt-0.5 text-[26px] leading-tight font-semibold text-white coarse:text-[21px]">
                  Hi, I&apos;m{" "}
                  <LineShadowText shadowColor="#0b5d9c">
                    {portfolioProfile.name}
                  </LineShadowText>
                  .
                </h1>
                <p className="mt-0.5 text-[13px] text-dim coarse:text-[11px]">
                  {portfolioProfile.role}{" "}
                  <span className="text-faint">·</span>{" "}
                  {portfolioProfile.location}
                </p>
              </div>
            </header>

            <p className="welcome-tagline mt-4 text-[14px] leading-relaxed text-text coarse:text-[12px]">
              {portfolioProfile.tagline}
            </p>
            <p className="welcome-intro mt-1.5 max-w-[38rem] text-[13px] leading-relaxed text-dim coarse:text-[11px]">
              <IntroWithHighlights />
            </p>
            <a
              href={resumeDownloadHref}
              download={resumeFileName}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-3 py-1.5 font-mono text-[11px] text-text transition-colors hover:border-[#4daafc] hover:text-white focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 coarse:text-[10px]"
            >
              Download resume
              <span aria-hidden="true" className="text-faint">
                ↓
              </span>
            </a>
          </div>

          <VideoIntro />
        </div>

        <nav aria-label="Welcome actions" className="welcome-actions mt-4">
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-2">
            {welcomeQuickActions.map((quickAction) => (
              <li key={quickAction.path} className="min-w-0">
                <ShimmerButton
                  onClick={() => onOpenFile(quickAction.path)}
                  borderRadius="16px"
                  background="#242424"
                  shimmerColor="#4daafc"
                  shimmerSize="1px"
                  shimmerDuration="6s"
                  className="h-full w-full flex-col items-start justify-start gap-0.5 border-line px-3 py-2.5 text-left whitespace-normal"
                >
                  <span className="flex w-full items-center gap-2 text-[13px] font-normal text-text coarse:text-[11px]">
                    <FileTypeIcon
                      filePath={quickAction.path}
                      className="size-3.5"
                    />
                    {quickAction.label}
                    <span
                      aria-hidden="true"
                      className="ml-auto text-faint transition group-hover:text-[#4daafc]"
                    >
                      →
                    </span>
                  </span>
                  <span className="text-[11px] leading-snug font-normal text-faint coarse:text-[9px]">
                    {quickAction.description}
                  </span>
                </ShimmerButton>
              </li>
            ))}
          </ul>
        </nav>

        <div className="welcome-previews mt-6 grid gap-4">
          <section aria-labelledby="recent-heading" className="min-w-0">
            <h2
              id="recent-heading"
              className="text-[11px] tracking-[0.08em] text-dim uppercase coarse:text-[9px]"
            >
              Recent
            </h2>
            <Card className="mt-1.5 gap-0 overflow-hidden rounded-xl border-line py-0 shadow-none">
              <ul className="scroll-area max-w-full overflow-x-auto">
                {recentlyOpenedPaths.map((recentFilePath) => (
                  <li
                    key={recentFilePath}
                    className="border-b border-line last:border-b-0"
                  >
                    <Button
                      variant="ghost"
                      onClick={() => onOpenFile(recentFilePath)}
                      className="h-auto min-w-full w-max justify-start gap-2 rounded-lg px-3 py-1.5 text-left hover:bg-panel-2"
                    >
                      <FileTypeIcon filePath={recentFilePath} />
                      <span className="max-w-[10rem] truncate font-mono text-[12px] font-normal text-text coarse:text-[10px]">
                        {fileNameOf(recentFilePath)}
                      </span>
                      <span className="max-w-[8rem] truncate font-mono text-[12px] font-normal text-faint coarse:text-[10px]">
                        {recentFilePath.includes("/")
                          ? recentFilePath.split("/").slice(0, -1).join("/")
                          : "workspace"}
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          <Suspense fallback={null}>
            <WritingsPreview onOpenFile={onOpenFile} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
