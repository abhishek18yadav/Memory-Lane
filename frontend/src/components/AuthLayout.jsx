import { BookHeart, Mic, CalendarDays } from 'lucide-react';

/** Split layout used by Sign In / Sign Up. */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-dvh watercolor-bg lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-sienna-dark p-12 text-ivory lg:flex">
        <div className="flex items-center gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-ivory/15">
            <BookHeart className="size-5" aria-hidden="true" />
          </span>
          <span className="font-hand text-4xl font-semibold">MemoryLane</span>
        </div>

        <div className="max-w-md">
          <p className="font-hand text-5xl leading-tight text-balance">
            {'"Every day may not be good, but there is something good in every day."'}
          </p>
          <ul className="mt-10 flex flex-col gap-4 text-ivory/85">
            <li className="flex items-center gap-3">
              <Mic className="size-5 text-parchment" aria-hidden="true" />
              Speak your thoughts and watch them appear on the page.
            </li>
            <li className="flex items-center gap-3">
              <CalendarDays className="size-5 text-parchment" aria-hidden="true" />
              Revisit any day with a gentle calendar.
            </li>
          </ul>
        </div>

        <p className="text-sm text-ivory/60">Your memories stay private to your account.</p>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-ivory/5"
        />
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md animate-rise">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-sienna text-ivory">
              <BookHeart className="size-5" aria-hidden="true" />
            </span>
            <span className="font-hand text-3xl font-semibold">MemoryLane</span>
          </div>

          <div className="rounded-3xl border border-line bg-paper/90 p-7 shadow-[0_30px_60px_-35px_rgba(58,46,40,.45)] sm:p-9">
            <h1 className="text-3xl font-semibold text-ink text-balance">{title}</h1>
            {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
