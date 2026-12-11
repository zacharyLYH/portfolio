import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

const INTRO_VIDEO_SRC = "/intro.mp4";
const INTRO_POSTER = "/intro-poster.jpg";
const INTRO_CAPTIONS = "/intro.vtt";

export function VideoIntro() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState<string | null>(null);
  const [playing, setPlaying] = useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [muted, setMuted] = useState(true);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setSource(INTRO_VIDEO_SRC), 400);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!source) return;
    void videoRef.current?.play().catch(() => {});
  }, [source]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted) void video.play().catch(() => {});
  };

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!source) {
      setSource(INTRO_VIDEO_SRC);
      setPlaying(true);
      return;
    }
    if (ended) {
      video.currentTime = 0;
      setEnded(false);
      void video.play();
      return;
    }
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  };

  return (
    <figure
      aria-label="A short video introduction from Zachary Lee"
      className="group relative aspect-video w-full max-w-[18rem] overflow-hidden rounded-xl border border-line bg-panel-2 shadow-[0_12px_30px_rgb(0_0_0/35%)]"
    >
      <video
        ref={videoRef}
        src={source ?? undefined}
        poster={INTRO_POSTER}
        className="size-full object-cover"
        autoPlay
        muted={muted}
        playsInline
        preload="metadata"
        onLoadedData={(event) => setPlaying(!event.currentTarget.paused)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setEnded(true);
        }}
      >
        <track kind="captions" src={INTRO_CAPTIONS} srcLang="en" label="English" />
      </video>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={
          ended
            ? "Replay intro video"
            : playing
              ? "Pause intro video"
              : "Play intro video"
        }
        className="absolute inset-0 grid place-items-center focus-visible:outline-offset-[-3px]"
      >
        <span
          className={`grid size-9 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-sm transition-all duration-200 ${
            playing
              ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              : "opacity-100"
          }`}
        >
          {ended ? (
            <RotateCcw aria-hidden="true" className="size-4" />
          ) : playing ? (
            <Pause aria-hidden="true" className="size-4 fill-current" />
          ) : (
            <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
          )}
        </span>
      </button>
      {source ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            toggleSound();
          }}
          aria-label={muted ? "Unmute intro video" : "Mute intro video"}
          title={muted ? "Unmute intro video" : "Mute intro video"}
          className="absolute right-2 bottom-2 z-10 grid size-7 place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
        >
          {muted ? (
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
