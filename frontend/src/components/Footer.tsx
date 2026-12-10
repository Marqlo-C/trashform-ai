import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-3">
          <Logo className="h-7 w-7 text-forest" />
          <p className="text-sm text-ink-2">
            Built by{' '}
            <a className="underline decoration-line underline-offset-4 hover:decoration-leaf" href="https://github.com/aktanazat">Aktan Azat</a>
            {' '}and{' '}
            <a className="underline decoration-line underline-offset-4 hover:decoration-leaf" href="https://marqlo-c.github.io">Marq Lott</a>.
          </p>
        </div>
        <p className="font-mono text-[11px] text-ink-3">
          estimates are approximate · always follow your local rules
        </p>
      </div>
    </footer>
  );
}
