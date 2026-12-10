import { useState } from 'react';
import { api } from '../lib/api';
import type { Material } from '../lib/types';
import { MATERIAL_ICONS } from '../lib/materialIcons';
import { ItemIcon } from './ItemIcon';

type State = 'ask' | 'pick' | 'sending' | 'thanks' | 'error';

/** "Was this right?" Corrections are stored (labels only) to measure real-world accuracy. */
export function FeedbackPrompt({
  predicted, confidence, onSent,
}: { predicted: Material; confidence: number; onSent: () => void }) {
  const [state, setState] = useState<State>('ask');
  const [options, setOptions] = useState<Material[]>([]);
  const [message, setMessage] = useState('');

  const send = async (actual: string) => {
    setState('sending');
    try {
      await api.sendFeedback(predicted.slug, actual, confidence);
      setMessage(actual === predicted.slug ? 'Thanks! Logged as correct.' : 'Thanks! That correction helps measure the model.');
      setState('thanks');
      onSent();
    } catch {
      setState('error');
    }
  };

  const openPicker = async () => {
    setState('pick');
    if (!options.length) {
      try {
        setOptions((await api.materials()).filter((m) => m.slug !== predicted.slug));
      } catch {
        setState('error');
      }
    }
  };

  return (
    <div className="mt-6 border-t border-line pt-4 text-sm" aria-live="polite">
      {state === 'ask' && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink-2">Did we get it right?</span>
          <div className="flex gap-2">
            <button type="button" className="btn-ghost !px-3 !py-1 text-xs" onClick={() => send(predicted.slug)}>Yes</button>
            <button type="button" className="btn-ghost !px-3 !py-1 text-xs" onClick={openPicker}>No</button>
          </div>
        </div>
      )}
      {state === 'pick' && (
        <div className="pop">
          <p className="mb-2 text-ink-2">What is it actually?</p>
          <div className="flex flex-wrap gap-1.5">
            {options.map((m) => (
              <button
                key={m.slug}
                type="button"
                onClick={() => send(m.slug)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line py-1 pl-1 pr-2.5 text-xs transition hover:border-leaf hover:bg-leaf/10"
              >
                <ItemIcon name={m.name} icon={MATERIAL_ICONS[m.slug]} size="sm" />
                {m.name}
              </button>
            ))}
          </div>
        </div>
      )}
      {state === 'sending' && <p className="text-ink-3">Saving…</p>}
      {state === 'thanks' && <p className="pop text-forest">{message}</p>}
      {state === 'error' && <p className="text-clay">Couldn’t save that. Is the server running?</p>}
    </div>
  );
}
