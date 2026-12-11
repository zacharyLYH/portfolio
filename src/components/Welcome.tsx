import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LineShadowText } from "@/components/ui/line-shadow-text";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { FileTypeIcon } from "@/components/FileTypeIcon";
import { Highlighter } from "./ui/highlighter";
import { VideoIntro } from "./VideoIntro";
import { profile, quickActions, recentPaths } from "@/data/portfolio";

function fileName(path: string): string {
  return path.split("/").pop() ?? path;
}

function Intro() {
  const highlight = "actually ships";
  const [before, rest] = profile.intro.split(profile.introHighlight);
  if (rest === undefined) return profile.intro;
  const [middle, after] = rest.split(highlight);
  return (
    <>
      {before}
      <Highlighter
        action="underline"
        color="#FF9800"
        iterations={1}
        strokeWidth={2}
        animationDuration={900}
      >
        {profile.introHighlight}
      </Highlighter>
      {middle}
      {after !== undefined ? (
        <>
          <Highlighter
            action="highlight"
            color="rgba(77, 170, 252, 0.35)"
            iterations={2}
            padding={3}
            animationDuration={900}
          >
            {highlight}
          </Highlighter>
          {after}
        </>
      ) : null}
    </>
  );
}

export function Welcome({ onOpen }: { onOpen: (path: string) => void }) {
  return (
    <div className="welcome-scroll scroll-area relative min-h-0 flex-1 overflow-y-auto">
      <div aria-hidden="true" className="welcome-aurora" />
      <div className="welcome-inner relative mx-auto w-full max-w-[46rem] px-6 py-5 sm:px-8 sm:py-8">
        <div className="welcome-grid grid gap-4">
          <div className="min-w-0">
            <header className="flex items-start gap-3">
              <div
                role="img"
                aria-label="Zachary Lee"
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
                    {profile.name}
                  </LineShadowText>
                  .
                </h1>
                <p className="mt-0.5 text-[13px] text-dim coarse:text-[11px]">
                  {profile.role} <span className="text-faint">·</span>{" "}
                  {profile.location}
                </p>
              </div>
            </header>

            <p className="welcome-tagline mt-4 text-[14px] leading-relaxed text-text coarse:text-[12px]">
              {profile.tagline}
            </p>
            <p className="welcome-intro mt-1.5 max-w-[38rem] text-[13px] leading-relaxed text-dim coarse:text-[11px]">
              <Intro />
            </p>
            <a
              href="/resume.pdf"
              download="Zachary-Lee-Resume.pdf"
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
            {quickActions.map((action) => (
              <li key={action.path} className="min-w-0">
                <ShimmerButton
                  onClick={() => onOpen(action.path)}
                  borderRadius="16px"
                  background="#242424"
                  shimmerColor="#4daafc"
                  shimmerSize="1px"
                  shimmerDuration="6s"
                  className="h-full w-full flex-col items-start justify-start gap-0.5 border-line px-3 py-2.5 text-left whitespace-normal"
                >
                  <span className="flex w-full items-center gap-2 text-[13px] font-normal text-text coarse:text-[11px]">
                    <FileTypeIcon path={action.path} className="size-3.5" />
                    {action.label}
                    <span
                      aria-hidden="true"
                      className="ml-auto text-faint transition group-hover:text-[#4daafc]"
                    >
                      →
                    </span>
                  </span>
                  <span className="text-[11px] leading-snug font-normal text-faint coarse:text-[9px]">
                    {action.description}
                  </span>
                </ShimmerButton>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="recent-heading" className="mt-6">
          <h2
            id="recent-heading"
            className="text-[11px] tracking-[0.08em] text-dim uppercase coarse:text-[9px]"
          >
            Recent
          </h2>
          <Card className="mt-1.5 gap-0 overflow-hidden rounded-lg border-line py-0 shadow-none">
            <ul>
              {recentPaths.map((path) => (
                <li
                  key={path}
                  className="border-b border-line last:border-b-0"
                >
                  <Button
                    variant="ghost"
                    onClick={() => onOpen(path)}
                    className="h-auto w-full justify-start gap-2 rounded-none px-3 py-1.5 text-left hover:bg-panel-2"
                  >
                    <FileTypeIcon path={path} />
                    <span className="truncate font-mono text-[12px] font-normal text-text coarse:text-[10px]">
                      {fileName(path)}
                    </span>
                    <span className="truncate font-mono text-[12px] font-normal text-faint coarse:text-[10px]">
                      {path.includes("/")
                        ? path.split("/").slice(0, -1).join("/")
                        : "workspace"}
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    </div>
  );
}
