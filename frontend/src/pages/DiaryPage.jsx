import { useCallback, useState } from 'react';
import useSWR from 'swr';
import CalendarPicker from '../components/CalendarPicker.jsx';
import DiaryEditor from '../components/DiaryEditor.jsx';
import { fetcher, getErrorMessage } from '../services/api.js';
import { toDateKey } from '../utils/date.js';

export default function DiaryPage() {
  const [todayKey] = useState(() => toDateKey());
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const { data: datesData, mutate: mutateDates } = useSWR('/diary/dates', fetcher, {
    revalidateOnFocus: false,
  });
  const entryKey = `/diary/${selectedDate}`;
  const {
    data: entryData,
    error: entryError,
    mutate: mutateEntry,
  } = useSWR(entryKey, fetcher, { revalidateOnFocus: false });

  const handleSaved = useCallback(
    (entry) => {
      mutateEntry({ entry }, { revalidate: false });
      mutateDates(
        (current) => {
          const set = new Set(current?.dates ?? []);
          if (entry.content.trim()) set.add(entry.date);
          else set.delete(entry.date);
          return { dates: [...set] };
        },
        { revalidate: false }
      );
    },
    [mutateDates, mutateEntry]
  );

  return (
    <div className="mx-auto grid w-full max-w-[96rem] flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[19rem_1fr] lg:items-start lg:py-8">
      <aside className="lg:sticky lg:top-24" aria-label="Choose a date">
        <CalendarPicker
          selectedDate={selectedDate}
          todayKey={todayKey}
          entryDates={datesData?.dates}
          onSelect={setSelectedDate}
        />
        <p className="mt-4 hidden px-2 text-sm leading-relaxed text-ink-soft lg:block">
          Pick any past day to read or edit it. Your page saves automatically a moment after you stop
          typing. Press <kbd className="rounded border border-line bg-paper px-1 text-xs">Ctrl</kbd> +{' '}
          <kbd className="rounded border border-line bg-paper px-1 text-xs">S</kbd> to save instantly.
        </p>
      </aside>

      <section aria-label="Diary">
        {entryError ? (
          <div role="alert" className="rounded-3xl border border-sienna/30 bg-paper p-10 text-center text-sienna-dark">
            {getErrorMessage(entryError, 'Could not load this page.')}
          </div>
        ) : entryData ? (
          <DiaryEditor
            key={selectedDate}
            dateKey={selectedDate}
            initialContent={entryData.entry.content}
            onSaved={handleSaved}
          />
        ) : (
          <BookSkeleton />
        )}
      </section>
    </div>
  );
}

function BookSkeleton() {
  return (
    <div className="book-cover rounded-[1.75rem] p-2 sm:p-3" role="status" aria-label="Loading page">
      <div className="paper-texture grid min-h-[70dvh] place-items-center rounded-2xl">
        <p className="animate-pulse font-hand text-3xl text-ink-soft">Turning the page...</p>
      </div>
    </div>
  );
}
