import { useCallback, useEffect, useState } from 'react';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Results } from './components/Results';
import { ImpactDashboard } from './components/ImpactDashboard';
import { HowItWorks } from './components/HowItWorks';
import { Footer } from './components/Footer';
import { api } from './lib/api';
import type { Analytics, Health, PredictResult } from './lib/types';

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [result, setResult] = useState<PredictResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  const refreshAnalytics = useCallback(() => {
    api.analytics().then(setAnalytics).catch(() => setAnalytics(null));
  }, []);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
    refreshAnalytics();
  }, [refreshAnalytics]);

  const handleResult = (r: PredictResult, previewUrl: string) => {
    setResult(r);
    setPreview(previewUrl);
    refreshAnalytics();
    requestAnimationFrame(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  return (
    <>
      <Nav health={health} />
      <main>
        <Hero onResult={handleResult} />
        {result && preview && <Results result={result} preview={preview} />}
        <HowItWorks />
        <ImpactDashboard analytics={analytics} onReset={() => api.resetAnalytics().then(refreshAnalytics)} />
      </main>
      <Footer />
    </>
  );
}
