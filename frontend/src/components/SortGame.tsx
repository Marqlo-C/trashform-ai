import { useCallback, useEffect, useState } from 'react';
import { BINS, binById, type BinId } from '../data/bins';
import { GUIDE, type GuideItem } from '../data/guide';
import { ripple } from '../lib/ripple';
import { ItemIcon } from './ItemIcon';

const ROUNDS = 8;
const BEST_KEY = 'trashform-best-sort';

function deal(): GuideItem[] {
  const pool = [...GUIDE];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, ROUNDS);
}

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

type Answer = { item: GuideItem; picked: BinId; correct: boolean };

export function SortGame() {
  const [deck, setDeck] = useState<GuideItem[]>(deal);
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [feedback, setFeedback] = useState<Answer | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(readBest);

  const item = deck[round];
  const done = round >= ROUNDS;
  const score = answers.filter((a) => a.correct).length;

  const next = useCallback(() => {
    setFeedback(null);
    setRound((r) => r + 1);
  }, []);

  const pick = useCallback(
    (binId: BinId, el?: HTMLElement | null) => {
      if (!item || feedback) return;
      const correct = item.bin === binId;
      const answer = { item, picked: binId, correct };
      setAnswers((a) => [...a, answer]);
      setFeedback(answer);
      if (correct) {
        setStreak((s) => s + 1);
        if (el) {
          const r = el.getBoundingClientRect();
          ripple(r.left + r.width / 2, r.top + r.height / 2, 1);
        }
        window.setTimeout(next, 1100);
      } else {
        setStreak(0);
      }
    },
    [item, feedback, next],
  );

  useEffect(() => {
    if (done) {
      setBest((b) => {
        const nb = Math.max(b, score);
        try { localStorage.setItem(BEST_KEY, String(nb)); } catch { /* ignore */ }
        return nb;
      });
    }
  }, [done, score]);

  // Keyboard: 1-5 picks a bin, Enter continues
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      const game = document.getElementById('sort-game');
      if (!game) return;
      const r = game.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const n = Number(e.key);
      if (n >= 1 && n <= BINS.length) pick(BINS[n - 1].id, document.getElementById(`bin-${BINS[n - 1].id}`));
      if (e.key === 'Enter' && feedback && !feedback.correct) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pick, next, feedback]);

  const restart = () => {
    setDeck(deal());
    setRound(0);
    setAnswers([]);
    setFeedback(null);
    setStreak(0);
  };

  return (
    <div id="sort-game" className="panel overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line px-5 py-3 font-mono text-[11px] text-ink-3 sm:px-6">
        <span>round {Math.min(round + 1, ROUNDS)}/{ROUNDS}</span>
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: ROUNDS }, (_, i) => {
            const a = answers[i];
            return (
              <span
                key={i}
                className={`h-1.5 w-5 rounded-full transition-colors ${a ? (a.correct ? 'bg-leaf' : 'bg-clay') : i === round ? 'bg-ink-3' : 'bg-sunk'}`}
              />
            );
          })}
        </div>
        <span>
          streak <span className={streak >= 3 ? 'text-leaf' : ''}>{streak}{streak >= 3 ? ' 🔥' : ''}</span> · best {best}
        </span>
      </div>

      {done ? (
        <div className="px-6 py-14 text-center">
          <p className="pop font-serif text-6xl font-light">
            {score}<span className="text-ink-3">/{ROUNDS}</span>
          </p>
          <p className="mt-3 text-ink-2">
            {score === ROUNDS ? 'Flawless. You could run a sorting facility.' : score >= 6 ? 'Sharp sorting. A couple of tricky ones.' : score >= 4 ? 'Not bad. Most people get caught by the same few items.' : 'The bins are harder than they look. That’s exactly why Trashform exists.'}
          </p>
          <ul className="mx-auto mt-8 max-w-md space-y-1.5 text-left text-sm">
            {answers.filter((a) => !a.correct).map((a) => (
              <li key={a.item.name} className="flex justify-between gap-4 border-b border-line pb-1.5">
                <span className="flex items-center gap-2"><ItemIcon name={a.item.name} icon={a.item.icon} tone={binById[a.item.bin].tile} size="sm" />{a.item.name}</span>
                <span className="text-ink-3">{binById[a.item.bin].short}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-primary mt-8" onClick={restart}>Play again</button>
        </div>
      ) : (
        <div className="px-5 py-10 sm:px-6">
          <div className="text-center">
            <p className="label">where does this go?</p>
            <div
              key={item.name + round}
              className={`mx-auto mt-5 inline-flex flex-col items-center ${feedback ? (feedback.correct ? '' : 'shake') : 'pop'}`}
            >
              <span className={`transition-all duration-700 ease-[cubic-bezier(.5,-0.4,.7,.4)] ${feedback?.correct ? 'translate-y-24 scale-50 opacity-0' : ''}`}>
                <ItemIcon
                  name={item.name}
                  icon={item.icon}
                  size="xl"
                  tone={feedback ? `${binById[item.bin].tile} transition-colors duration-300` : 'bg-sunk text-ink transition-colors duration-300'}
                />
              </span>
              <span className="mt-3 font-serif text-3xl">{item.name}</span>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {BINS.map((b, i) => {
              const isAnswer = feedback && b.id === feedback.item.bin;
              const isWrongPick = feedback && !feedback.correct && b.id === feedback.picked;
              return (
                <button
                  key={b.id}
                  id={`bin-${b.id}`}
                  type="button"
                  disabled={!!feedback}
                  onClick={(e) => pick(b.id, e.currentTarget)}
                  className={`group relative flex flex-col items-center gap-2 rounded-xl border px-3 py-4 text-sm transition duration-200
                    ${isAnswer ? `${b.tone} scale-[1.03] ring-2 ring-current` : isWrongPick ? 'border-clay/50 bg-clay/10 text-clay line-through' : 'border-line bg-paper/60 hover:-translate-y-1 hover:border-ink-3'}
                    disabled:cursor-default`}
                >
                  <span className={`h-3 w-3 rounded-full ${b.dot} transition-transform group-hover:scale-125`} />
                  {b.short}
                  <kbd className="absolute right-2 top-1.5 font-mono text-[10px] text-ink-3/70">{i + 1}</kbd>
                </button>
              );
            })}
          </div>

          <div className="mt-6 min-h-[4.5rem] text-center" aria-live="polite">
            {feedback && (
              <div className="pop">
                <p className={`font-medium ${feedback.correct ? 'text-forest' : 'text-clay'}`}>
                  {feedback.correct ? 'Correct!' : `Not quite: it goes in ${binById[feedback.item.bin].name.toLowerCase()}.`}
                </p>
                <p className="mx-auto mt-1 max-w-lg text-sm text-ink-2">{feedback.item.note}</p>
                {!feedback.correct && (
                  <button type="button" className="btn-ghost mt-3 !py-1.5 text-xs" onClick={next}>
                    Next item <kbd className="font-mono text-ink-3">↵</kbd>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
