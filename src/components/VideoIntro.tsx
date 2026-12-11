import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

const INTRO_VIDEO_SOURCE = "/intro.mp4";
const INTRO_POSTER_PATH = "/intro-poster.jpg";
const INTRO_CAPTIONS_PATH = "/intro.vtt";

export function VideoIntro() {
  const introVideoRef = useRef<HTMLVideoElement>(null);
  const [videoSource, setVideoSource] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [isMuted, setIsMuted] = useState(true);
  const [hasEnded, setHasEnded] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const autoplayTimerId = window.setTimeout(
      () => setVideoSource(INTRO_VIDEO_SOURCE),
      400,
    );
    return () => window.clearTimeout(autoplayTimerId);
  }, []);

  useEffect(() => {
    if (!videoSource) return;
    void introVideoRef.current?.play().catch(() => setIsPlaying(false));
  }, [videoSource]);

  const toggleMuted = () => {
    const introVideo = introVideoRef.current;
    if (!introVideo) return;
    const nextMutedState = !isMuted;
    introVideo.muted = nextMutedState;
    setIsMuted(nextMutedState);
    if (!nextMutedState) void introVideo.play().catch(() => {});
  };

  const togglePlayback = () => {
    const introVideo = introVideoRef.current;
    if (!introVideo) return;
    if (!videoSource) {
      setVideoSource(INTRO_VIDEO_SOURCE);
      setIsPlaying(true);
      return;
    }
    if (hasEnded) {
      introVideo.currentTime = 0;
      setHasEnded(false);
      void introVideo.play();
      return;
    }
    if (introVideo.paused) {
      void introVideo.play();
    } else {
      introVideo.pause();
    }
  };

  return (
    <figure
      aria-label="A short video introduction from Zachary Lee"
      className="group relative aspect-video w-full max-w-[18rem] overflow-hidden rounded-xl border border-line bg-panel-2 shadow-[0_12px_30px_rgb(0_0_0/35%)]"
    >
      <video
        ref={introVideoRef}
        src={videoSource ?? undefined}
        poster={INTRO_POSTER_PATH}
        className="size-full object-cover"
        autoPlay
        muted={isMuted}
        playsInline
        preload="metadata"
        onLoadedData={(loadedEvent) =>
          setIsPlaying(!loadedEvent.currentTarget.paused)
        }
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setHasEnded(true);
        }}
      >
        <track
          kind="captions"
          src={INTRO_CAPTIONS_PATH}
          srcLang="en"
          label="English"
        />
      </video>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10"
      />
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={
          hasEnded
            ? "Replay intro video"
            : isPlaying
              ? "Pause intro video"
              : "Play intro video"
        }
        className="absolute inset-0 grid place-items-center focus-visible:outline-offset-[-3px]"
      >
        <span
          className={`grid size-9 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-sm transition-all duration-200 ${
            isPlaying
              ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              : "opacity-100"
          }`}
        >
          {hasEnded ? (
            <RotateCcw aria-hidden="true" className="size-4" />
          ) : isPlaying ? (
            <Pause aria-hidden="true" className="size-4 fill-current" />
          ) : (
            <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
          )}
        </span>
      </button>
      {videoSource ? (
        <button
          type="button"
          onClick={(clickEvent) => {
            clickEvent.stopPropagation();
            toggleMuted();
          }}
          aria-label={isMuted ? "Unmute intro video" : "Mute intro video"}
          title={isMuted ? "Unmute intro video" : "Mute intro video"}
          className="absolute right-2 bottom-2 z-10 grid size-7 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
        >
          {isMuted ? (
            <VolumeX aria-hidden="true" className="size-3.5" />
          ) : (
            <Volume2 aria-hidden="true" className="size-3.5" />
          )}
        </button>
      ) : null}
      <span className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-white/80 uppercase backdrop-blur-sm">
        <span className="size-1.5 rounded-full bg-[#d97757]" aria-hidden="true" />
        Intro · 8 sec
      </span>
    </figure>
  );
}
