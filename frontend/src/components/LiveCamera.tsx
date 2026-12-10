import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { percent } from '../lib/format';
import type { ClassifyResult } from '../lib/types';
import { MATERIAL_ICONS } from '../lib/materialIcons';
import { ItemIcon } from './ItemIcon';
import { assess } from '../lib/confidence';

const INTERVAL_MS = 300; // the model runs on-device, so we can check ~3 frames a second
const LOCK_AFTER = 4; // same answer this many times in a row = "locked on"

type Status = 'starting' | 'live' | 'denied' | 'unsupported' | 'error';

function grab(video: HTMLVideoElement, width: number, quality: number): Promise<Blob | null> {
  const scale = width / video.videoWidth;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round(video.videoHeight * scale);
  canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

/**
 * Camera viewfinder that classifies what it sees a few times a second,
 * then hands a full-resolution capture to the regular analysis flow.
 */
export function LiveCamera({ onCapture, busy }: { onCapture: (file: File) => void; busy: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<Status>('starting');
  const [reading, setReading] = useState<ClassifyResult | null>(null);
  const [steady, setSteady] = useState(0);
  const [flash, setFlash] = useState(false);
  const lastSlug = useRef<string | null>(null);

  // Start and stop the camera
  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported');
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        const video = videoRef.current!;
        video.srcObject = s;
        return video.play().then(() => setStatus('live'));
      })
      .catch((e: DOMException) => {
        if (!cancelled) setStatus(e.name === 'NotAllowedError' ? 'denied' : 'error');
      });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Classification loop: one request in flight at a time
  useEffect(() => {
    if (status !== 'live' || busy) return;
    let stopped = false;
    let timer = 0;

    const loop = async () => {
      const video = videoRef.current;
      if (stopped || !video || !video.videoWidth) return;
      const started = performance.now();
      try {
        // Pixels go straight from the video element to the model: no upload, no JPEG round-trip.
        const r = await api.classify(video);
        if (stopped) return;
        const sure = assess(r) === 'confident';
        setReading(r);
        // Only a confident, repeated answer counts toward locking on.
        setSteady((n) => (sure && r.material.slug === lastSlug.current ? n + 1 : sure ? 1 : 0));
        lastSlug.current = sure ? r.material.slug : null;
      } catch {
        /* a dropped frame is fine; try again next tick */
      }
      if (!stopped) timer = window.setTimeout(loop, Math.max(0, INTERVAL_MS - (performance.now() - started)));
    };
    loop();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [status, busy]);

  const capture = useCallback(async () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    setFlash(true);
    window.setTimeout(() => setFlash(false), 350);
    const blob = await grab(video, Math.min(video.videoWidth, 1280), 0.9);
    if (blob) onCapture(new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' }));
  }, [onCapture]);

  const locked = steady >= LOCK_AFTER;

  if (status === 'denied' || status === 'unsupported' || status === 'error') {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-line bg-sunk/60 px-8 text-center text-sm text-ink-2">
        {status === 'denied'
          ? 'Camera access was blocked. Allow it in your browser’s site settings, or switch back to Upload.'
          : status === 'unsupported'
            ? 'This browser can’t share a camera with web pages. Try Upload instead.'
            : 'Couldn’t start the camera. Is another app using it?'}
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-ink">
      <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />

      {/* Viewfinder brackets: tighten and turn green when the reading is stable */}
      <div
        className={`pointer-events-none absolute transition-all duration-500 ease-out ${locked ? 'inset-[14%]' : 'inset-[9%]'}`}
        aria-hidden="true"
      >
        {['left-0 top-0 border-l-2 border-t-2', 'right-0 top-0 border-r-2 border-t-2', 'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map((c) => (
          <span key={c} className={`absolute h-7 w-7 rounded-[3px] transition-colors duration-300 ${c} ${locked ? 'border-[rgb(var(--leaf))]' : 'border-white/70'}`} />
        ))}
      </div>
      {!locked && status === 'live' && (
        <div className="pointer-events-none absolute inset-x-[9%] top-[9%] bottom-[9%]" aria-hidden="true">
          <div className="absolute left-0 right-0 h-px animate-scan bg-white/60 shadow-[0_0_12px_2px_rgba(255,255,255,.5)]" />
        </div>
      )}

      {/* Live label */}
      <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1 font-mono text-[11px] text-white backdrop-blur" aria-live="polite">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
        </span>
        {status === 'starting' ? 'starting camera…' : reading ? 'live' : 'loading model…'}
      </div>
      {reading && (() => {
        const certainty = assess(reading);
        return (
          <div
            key={certainty === 'unknown' ? 'unknown' : reading.material.slug}
            className="pop absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-xl bg-black/60 px-4 py-2.5 text-white backdrop-blur"
          >
            {certainty === 'unknown' ? (
              <span className="text-sm text-white/80">Point at a single item, up close</span>
            ) : (
              <span className={`flex items-center gap-2 text-lg ${certainty === 'unsure' ? 'opacity-75' : ''}`}>
                <ItemIcon name={reading.material.name} icon={MATERIAL_ICONS[reading.material.slug]} tone="bg-white/15 text-white" />
                <span className="font-serif">{reading.material.name}{certainty === 'unsure' ? '?' : ''}</span>
                {locked && <span className="rounded-full bg-[rgb(var(--leaf))] px-2 py-0.5 font-mono text-[10px] text-black">locked</span>}
              </span>
            )}
            <span className="font-mono text-xs tabular-nums text-white/80">
              {certainty === 'unknown' ? 'not sure' : percent(reading.confidence)}
            </span>
          </div>
        );
      })()}

      {flash && <div className="absolute inset-0 animate-[fadeOut_.35s_ease-out_forwards] bg-white" aria-hidden="true" />}

      <button
        type="button"
        onClick={capture}
        disabled={status !== 'live' || busy}
        aria-label="Capture and analyze"
        className="absolute right-4 top-1/2 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white/90 bg-white/20 backdrop-blur transition hover:scale-105 active:scale-95 disabled:opacity-40"
      >
        <span className="h-9 w-9 rounded-full bg-white" />
      </button>
    </div>
  );
}
