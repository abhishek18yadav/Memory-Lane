import { formatLongDate, formatParts } from '../utils/date.js';

const PROMPTS = [
  'What made you smile today?',
  'Something you want to remember forever...',
  'Who did you think about today?',
  'A small win worth celebrating.',
  'What are you grateful for right now?',
  'Describe today in three words.',
  'What did you learn today?',
];

/**
 * Open-book diary: decorative left page + ruled writing page on the right.
 * On small screens only the writing page is shown.
 */
export default function DiaryBook({
  dateKey,
  value,
  onChange,
  textareaRef,
  onKeyDown,
  onCursorChange,
  interimText,
  wordCount,
}) {
  const { day, weekday, monthYear } = formatParts(dateKey);
  const prompt = PROMPTS[Number(dateKey.slice(-2)) % PROMPTS.length];

  return (
    <div className="book-cover rounded-[1.75rem] p-2 sm:p-3">
      <div className="grid min-h-[70dvh] lg:grid-cols-2">
        {/* Left page */}
        <div className="page page-left paper-texture hidden flex-col rounded-l-2xl p-10 lg:flex">
          <p className="text-xs uppercase tracking-[0.3em] text-ink-soft">{monthYear}</p>
          <p className="mt-2 font-hand text-[7rem] font-bold leading-none text-sienna/90">{day}</p>
          <p className="font-hand text-4xl text-ink">{weekday}</p>

          <div className="mt-10 border-l-2 border-sage/60 pl-4">
            <p className="text-xs uppercase tracking-[0.2em] text-ink-soft">{"Today's prompt"}</p>
            <p className="mt-2 font-hand text-3xl leading-snug text-ink-soft">{prompt}</p>
          </div>

          <div className="mt-auto flex items-end justify-between text-sm text-ink-soft">
            <span>
              <span className="font-hand text-3xl text-ink">{wordCount}</span>{' '}
              {wordCount === 1 ? 'word' : 'words'}
            </span>
            <span className="font-hand text-2xl">~ MemoryLane</span>
          </div>
        </div>

        {/* Right page (writing) */}
        <div
          key={dateKey}
          className="page page-right page-curl margin-line paper-texture animate-page-turn relative flex flex-col rounded-2xl lg:rounded-l-none lg:rounded-r-2xl"
        >
          <header className="pt-6 pr-6 pb-2 pl-16">
            <h2 className="font-hand text-3xl font-bold text-ink sm:text-4xl">{formatLongDate(dateKey)}</h2>
            <p className="font-hand text-2xl text-ink-soft">Dear Diary,</p>
          </header>

          <label htmlFor="diary-text" className="sr-only">
            Diary entry for {formatLongDate(dateKey)}
          </label>
          <textarea
            id="diary-text"
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              onCursorChange(e.target.selectionStart);
            }}
            onSelect={(e) => onCursorChange(e.currentTarget.selectionStart)}
            onKeyDown={onKeyDown}
            spellCheck
            placeholder="Start writing, or tap the microphone and speak..."
            className="ruled min-h-[55dvh] w-full flex-1 resize-none bg-transparent pr-8 pb-14 pl-16 font-hand text-[1.65rem] text-ink outline-none"
          />

          {interimText && (
            <p
              aria-live="polite"
              className="pointer-events-none absolute inset-x-16 bottom-5 truncate rounded-lg bg-paper/90 px-2 font-hand text-2xl text-ink-soft/80 italic"
            >
              {interimText}...
            </p>
          )}

          {/* center binding shadow on wide screens */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-3 hidden w-6 bg-gradient-to-r from-transparent via-ink/15 to-transparent lg:block"
          />
        </div>
      </div>
    </div>
  );
}
