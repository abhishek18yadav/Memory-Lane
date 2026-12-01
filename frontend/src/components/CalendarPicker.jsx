import { useMemo } from 'react';
import Calendar from 'react-calendar';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fromDateKey, toDateKey } from '../utils/date.js';

/**
 * Calendar in the diary's top-left corner.
 * - today is highlighted (react-calendar__tile--now)
 * - future dates are disabled
 * - dates with entries get a small dot
 */
export default function CalendarPicker({ selectedDate, todayKey, entryDates = [], onSelect }) {
  const entrySet = useMemo(() => new Set(entryDates), [entryDates]);
  const today = useMemo(() => fromDateKey(todayKey), [todayKey]);

  return (
    <div className="rounded-3xl border border-line bg-paper/90 p-4 shadow-[0_20px_40px_-30px_rgba(58,46,40,.5)]">
      <Calendar
        className="diary-calendar"
        value={fromDateKey(selectedDate)}
        onChange={(date) => onSelect(toDateKey(date))}
        maxDate={today}
        minDetail="decade"
        prev2Label={null}
        next2Label={null}
        prevLabel={<ChevronLeft className="mx-auto size-4" aria-label="Previous" />}
        nextLabel={<ChevronRight className="mx-auto size-4" aria-label="Next" />}
        tileDisabled={({ date, view }) => view === 'month' && toDateKey(date) > todayKey}
        tileContent={({ date, view }) =>
          view === 'month' && entrySet.has(toDateKey(date)) ? (
            <>
              <span className="entry-dot" aria-hidden="true" />
              <span className="sr-only"> (has an entry)</span>
            </>
          ) : null
        }
      />
      <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-3 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-sage" aria-hidden="true" /> Has entry
        </span>
        <button
          type="button"
          onClick={() => onSelect(todayKey)}
          disabled={selectedDate === todayKey}
          className="rounded-full px-3 py-1 font-medium text-sienna hover:bg-parchment disabled:text-ink-soft/50 disabled:hover:bg-transparent"
        >
          Go to today
        </button>
      </div>
    </div>
  );
}
