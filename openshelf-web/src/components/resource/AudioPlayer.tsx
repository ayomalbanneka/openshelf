'use client';
import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, RotateCcw, RotateCw } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';

interface AudioPlayerProps {
  url: string;
  title: string;
}

const fmt = (s: number) => {
  if (!isFinite(s)) return '0:00';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60)
    .toString()
    .padStart(2, '0');
  return h ? `${h}:${m.toString().padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};

const spoken = (s: number) => {
  if (!isFinite(s)) return '0 seconds';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return m ? `${m} minutes ${sec} seconds` : `${sec} seconds`;
};

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

const ROUND =
  'inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-sunken disabled:opacity-40';

export function AudioPlayer({ url, title }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handlers: Record<string, () => void> = {
      loadedmetadata: () => {
        setDuration(audio.duration);
        setLoading(false);
      },
      timeupdate: () => setCurrent(audio.currentTime),
      play: () => setPlaying(true),
      pause: () => setPlaying(false),
      ended: () => setPlaying(false),
      error: () => {
        setError(true);
        setLoading(false);
      },
      waiting: () => setLoading(true),
      playing: () => setLoading(false),
      canplay: () => setLoading(false),
    };
    for (const [ev, fn] of Object.entries(handlers)) audio.addEventListener(ev, fn);
    return () => {
      for (const [ev, fn] of Object.entries(handlers)) audio.removeEventListener(ev, fn);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setError(true));
    else audio.pause();
  };

  const seekTo = (t: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = Math.max(0, Math.min(duration, t));
    setCurrent(audio.currentTime);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  };

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  return (
    <div className="flex flex-col gap-3 rounded-control border border-rule bg-surface p-4">
      <audio ref={audioRef} src={url} preload="metadata" />

      {error ? (
        <p role="alert" className="text-sm text-error">
          This audio file didn&apos;t load in the browser. Use Download to listen to it offline.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <label htmlFor="audio-seek" className="sr-only">
              Position in {title}
            </label>
            <input
              id="audio-seek"
              type="range"
              min={0}
              max={duration || 0}
              step={1}
              value={Math.floor(current)}
              onChange={(e) => seekTo(Number(e.target.value))}
              disabled={!duration}
              aria-valuetext={`${spoken(current)} of ${spoken(duration)}`}
              className="h-11 w-full cursor-pointer accent-ink pointer-fine:h-6"
            />
            <div className="flex justify-between font-mono text-xs text-ink-2 tabular">
              <span>{fmt(current)}</span>
              <span>{duration ? fmt(duration) : '--:--'}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => seekTo(current - 15)}
              disabled={!duration}
              className={ROUND}
              aria-label="Back 15 seconds"
            >
              <RotateCcw aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              disabled={loading && !duration}
              aria-label={playing ? 'Pause' : 'Play'}
              className="inline-flex size-12 items-center justify-center rounded-full bg-ink text-paper hover:bg-ink/90 disabled:opacity-60"
            >
              {loading && !playing ? (
                <Spinner />
              ) : playing ? (
                <Pause aria-hidden className="size-5" />
              ) : (
                <Play aria-hidden className="ml-0.5 size-5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => seekTo(current + 15)}
              disabled={!duration}
              className={ROUND}
              aria-label="Forward 15 seconds"
            >
              <RotateCw aria-hidden className="size-5" />
            </button>

            <div className="flex-1" />

            <button
              type="button"
              onClick={cycleSpeed}
              className="min-h-11 min-w-12 rounded-control px-2 font-mono text-sm font-semibold hover:bg-sunken"
              aria-label={`Playback speed ${speed} times. Change speed`}
            >
              {speed}×
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className={ROUND}
              aria-pressed={muted}
              aria-label="Mute"
            >
              {muted ? (
                <VolumeX aria-hidden className="size-5" />
              ) : (
                <Volume2 aria-hidden className="size-5" />
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
