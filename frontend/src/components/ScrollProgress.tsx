import { useEffect, useState } from 'react';

/** Thin bar under the nav showing how far down the page you are. */
export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      setP(max > 0 ? scrollY / max : 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return (
    <div className="absolute inset-x-0 bottom-0 h-px bg-transparent" aria-hidden="true">
      <div className="h-full origin-left bg-leaf" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}
