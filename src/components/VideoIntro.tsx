// Drop the intro clip in public/ and set the path here, e.g. "/intro.mp4".
const INTRO_VIDEO_SRC = "";

export function VideoIntro() {
  return (
    <figure
      aria-label="A short video introduction from Zachary Lee"
      className="relative aspect-video w-full max-w-[16rem] overflow-hidden rounded-xl border border-line bg-panel-2"
    >
      {INTRO_VIDEO_SRC ? (
        <video
          src={INTRO_VIDEO_SRC}
          className="size-full object-cover"
          autoPlay
          muted
          playsInline
        />
      ) : (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(80%_80%_at_50%_0%,rgb(0_120_212/24%),transparent_70%)]"
          />
          <div className="relative flex size-full flex-col items-center justify-center gap-1.5">
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/10"
            >
              <span className="ml-0.5 border-y-[6px] border-l-[10px] border-y-transparent border-l-[#cccccc]" />
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] text-dim uppercase">
              Intro · 60 sec
            </span>
          </div>
        </>
      )}
    </figure>
  );
}
