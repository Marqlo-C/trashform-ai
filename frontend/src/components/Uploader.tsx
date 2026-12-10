import { useEffect, useRef, useState, type DragEvent } from 'react';
import { api, ApiError } from '../lib/api';
import type { PredictResult } from '../lib/types';
import { Spotlight } from './Motion';
import { LiveCamera } from './LiveCamera';

const CITIES = ['Davis', 'San Francisco', 'Los Angeles', 'Seattle', 'Portland', 'Austin', 'Denver', 'New York'];
const MAX_MB = 10;

export function Uploader({ onResult }: { onResult: (r: PredictResult, preview: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [city, setCity] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'upload' | 'camera'>('upload');

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const choose = (f: File | undefined): string | null => {
    setError(null);
    if (!f) return null;
    if (!f.type.startsWith('image/')) {
      setError('That doesn’t look like an image. Try a JPG or PNG.');
      return null;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`Images must be under ${MAX_MB} MB.`);
      return null;
    }
    const url = URL.createObjectURL(f);
    setFile(f);
    setPreview(url);
    return url;
  };

  // Paste an image from the clipboard anywhere on the page
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      const item = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith('image/'));
      if (item) {
        e.preventDefault();
        setMode('upload');
        choose(item);
        document.getElementById('classify')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };
    const onCamera = () => { setMode('camera'); setError(null); };
    window.addEventListener('paste', onPaste);
    window.addEventListener('trashform:camera', onCamera);
    return () => {
      window.removeEventListener('paste', onPaste);
      window.removeEventListener('trashform:camera', onCamera);
    };
  }, []);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    choose(e.dataTransfer.files[0]);
  };

  const analyze = async (f = file, url = preview) => {
    if (!f || !url) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.predict(f, city);
      onResult(result, url);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spotlight className="panel p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div role="tablist" aria-label="Input mode" className="relative flex rounded-full border border-line bg-paper p-0.5 font-mono text-[11px]">
          <span
            aria-hidden="true"
            className="absolute top-0.5 h-[calc(100%-4px)] w-[calc(50%-2px)] rounded-full bg-sunk transition-transform duration-300 ease-[cubic-bezier(.3,1.3,.5,1)]"
            style={{ transform: mode === 'camera' ? 'translateX(100%)' : 'none' }}
          />
          {(['upload', 'camera'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => { setMode(m); setError(null); }}
              className={`relative z-10 w-24 rounded-full py-1 transition-colors ${mode === m ? 'text-ink' : 'text-ink-3 hover:text-ink-2'}`}
            >
              {m === 'upload' ? '~/upload' : '~/live cam'}
            </button>
          ))}
        </div>
        <span className="hidden font-mono text-[11px] text-ink-3 sm:inline">
          {mode === 'upload' ? `drop · click · paste · ≤${MAX_MB}mb` : 'point · hold steady · capture'}
        </span>
      </div>

      {mode === 'camera' ? (
        <LiveCamera
          busy={loading}
          onCapture={(f) => {
            const url = choose(f);
            if (url) analyze(f, url);
          }}
        />
      ) : (
      <div
        role="button"
        tabIndex={0}
        aria-label="Choose or drop an image"
        onClick={() => !loading && inputRef.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed transition
          ${dragging ? 'border-leaf bg-leaf/10' : 'border-line bg-sunk/60 hover:border-ink-3'}`}
      >
        {preview ? (
          <>
            <img src={preview} alt="Selected item" className="h-full w-full object-cover" />
            {loading && (
              <div className="absolute inset-0 bg-ink/30">
                <div className="absolute left-0 right-0 h-0.5 animate-scan bg-leaf shadow-[0_0_24px_4px_rgb(var(--leaf))]" />
                <span className="absolute bottom-3 left-3 rounded-full bg-paper/90 px-3 py-1 font-mono text-[11px] text-ink">
                  analyzing…
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="px-6 text-center">
            <svg viewBox="0 0 24 24" className="mx-auto mb-3 h-9 w-9 text-ink-3" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M4 16l4.6-4.6a2 2 0 012.8 0L16 16m-2-2l1.6-1.6a2 2 0 012.8 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="font-serif text-xl">Drop a photo here</p>
            <p className="mt-1 text-sm text-ink-3">click to browse, or paste with ⌘V</p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => choose(e.target.files?.[0])}
        />
      </div>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Your city</span>
          <input
            list="cities"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City (optional, else we use your IP)"
            className="w-full rounded-full border border-line bg-paper px-4 py-2.5 text-sm placeholder:text-ink-3 focus:border-leaf focus:outline-none"
          />
          <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <button
          type="button"
          className={`btn-primary ${mode === 'camera' ? 'hidden sm:inline-flex sm:invisible' : ''}`}
          disabled={!file || loading}
          onClick={() => analyze()}
        >
          {loading ? 'Analyzing…' : 'Identify item'}
          {!loading && <span aria-hidden="true">→</span>}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-clay/40 bg-clay/10 px-3 py-2 text-sm text-clay">
          {error}
        </p>
      )}
    </Spotlight>
  );
}
