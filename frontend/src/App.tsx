import { useCallback, useEffect, useState } from 'react';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Problem } from './components/Problem';
import { Results } from './components/Results';
import { Chapter } from './components/Chapter';
import { BinGuide } from './components/BinGuide';
import { SortGame } from './components/SortGame';
import { ImpactDashboard } from './components/ImpactDashboard';
import { HowItWorks } from './components/HowItWorks';
import { Footer } from './components/Footer';
import { DotField } from './components/DotField';
import { ripple } from './lib/ripple';
import { api } from './lib/api';
import { loadModel, modelStatus, onModelStatus, type ModelStatus } from './lib/model';
import type { Analytics, FeedbackSummary, Health, PredictResult } from './lib/types';

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [model, setModel] = useState<ModelStatus>(modelStatus);

  // Fetch the model in the background once the page is idle, so the first photo is instant.
  useEffect(() => {
    const off = onModelStatus(setModel);
    const start = () => { loadModel().catch(() => {}); };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const handle = idle ? idle(start) : window.setTimeout(start, 1200);
    return () => {
      off();
      if (!idle) window.clearTimeout(handle);
    };
  }, []);
  const [result, setResult] = useState<PredictResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [feedback, setFeedback] = useState<FeedbackSummary | null>(null);

  const refreshAnalytics = useCallback(() => {
    api.analytics().then(setAnalytics).catch(() => setAnalytics(null));
    api.feedback().then(setFeedback).catch(() => setFeedback(null));
  }, []);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
    refreshAnalytics();
  }, [refreshAnalytics]);

  const handleResult = (r: PredictResult, previewUrl: string) => {
    setResult(r);
    setPreview(previewUrl);
    refreshAnalytics();
    const card = document.getElementById('classify')?.getBoundingClientRect();
    if (card) ripple(card.left + card.width / 2, card.top + card.height / 2, 1.4);
    window.setTimeout(
      () => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      350,
    );
  };

  return (
    <>
      <DotField />
      <Nav health={health} model={model} />
      <main>
        <Hero onResult={handleResult} />
        {result && preview && <Results
            key={preview}
            result={result}
            preview={preview}
            onFeedback={refreshAnalytics}
            onConfirm={async (slug) => {
              setResult(await api.confirm(result, slug));
              refreshAnalytics();
            }}
          />}
        <Problem />
        <Chapter
          id="guide"
          n="02"
          kicker="the guide"
          title={<>No photo? <em className="italic text-forest">Look it up.</em></>}
          aside="70+ everyday items that trip people up, where they actually go, and the mistakes people make."
        >
          <BinGuide />
        </Chapter>
        <Chapter
          id="play"
          n="03"
          kicker="test yourself"
          title={<>Think you can <em className="italic text-forest">sort it?</em></>}
          aside="Eight items, five bins. Use the number keys if you’re fast. Most people miss at least two."
        >
          <SortGame />
        </Chapter>
        <ImpactDashboard analytics={analytics} feedback={feedback} onReset={() => api.resetAnalytics().then(refreshAnalytics)} />
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
