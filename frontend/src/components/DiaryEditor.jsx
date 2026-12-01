/**
 * Editing logic for a single day's page: debounced auto-save, manual save,
 * Ctrl/Cmd+S, voice insertion at the cursor, and a "Saved" indicator.
 * Mounted with key={date}, so switching dates gives a fresh editor
 * (any pending change is flushed on unmount).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, CloudOff, Loader2, Save } from 'lucide-react';
import DiaryBook from './DiaryBook.jsx';
import VoiceButton from './VoiceButton.jsx';
import api, { getErrorMessage } from '../services/api.js';

const AUTOSAVE_DELAY_MS = 1200;

const countWords = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);

export default function DiaryEditor({ dateKey, initialContent, onSaved }) {
  const [content, setContent] = useState(initialContent);
  const [status, setStatus] = useState(initialContent ? 'saved' : 'idle');
  const [interimText, setInterimText] = useState('');

  const textareaRef = useRef(null);
  const timerRef = useRef(null);
  const latestRef = useRef(initialContent);
  const savedRef = useRef(initialContent);
  const cursorRef = useRef(initialContent.length);

  const save = useCallback(
    async ({ manual = false } = {}) => {
      clearTimeout(timerRef.current);
      timerRef.current = null;

      const text = latestRef.current;
      if (text === savedRef.current) {
        setStatus(text ? 'saved' : 'idle');
        if (manual) toast.success('Already saved');
        return;
      }

      setStatus('saving');
      try {
        const { data } = await api.put(`/diary/${dateKey}`, { content: text });
        savedRef.current = text;
        onSaved(data.entry);
        setStatus(latestRef.current === text ? 'saved' : 'unsaved');
        if (manual) toast.success('Saved');
      } catch (err) {
        setStatus('error');
        toast.error(getErrorMessage(err, 'Could not save your entry.'), { id: 'diary-save-error' });
      }
    },
    [dateKey, onSaved]
  );

  const saveRef = useRef(save);
  saveRef.current = save;

  // Flush unsaved text when switching dates / leaving the page
  useEffect(
    () => () => {
      if (latestRef.current !== savedRef.current) saveRef.current();
    },
    []
  );

  // Warn before closing the tab with unsaved changes
  useEffect(() => {
    const handler = (e) => {
      if (latestRef.current !== savedRef.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  const updateContent = useCallback((next) => {
    setContent(next);
    latestRef.current = next;
    setStatus('unsaved');
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => saveRef.current(), AUTOSAVE_DELAY_MS);
  }, []);

  /** Insert recognised speech at the cursor (or the end), with sensible spacing. */
  const insertTranscript = useCallback(
    (spoken) => {
      if (!spoken) return;
      const current = latestRef.current;
      const position = Math.min(cursorRef.current ?? current.length, current.length);
      const before = current.slice(0, position);
      const after = current.slice(position);

      const startsSentence = !before.trim() || /[.!?]\s*$/.test(before);
      let piece = startsSentence ? spoken.charAt(0).toUpperCase() + spoken.slice(1) : spoken;
      if (before && !/\s$/.test(before)) piece = ` ${piece}`;
      const trailing = after && !/^\s/.test(after) ? ' ' : '';

      const next = before + piece + trailing + after;
      const newCursor = position + piece.length;
      cursorRef.current = newCursor;
      updateContent(next);

      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.setSelectionRange(newCursor, newCursor);
        if (!after) el.scrollTop = el.scrollHeight;
      });
    },
    [updateContent]
  );

  function handleKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      save({ manual: true });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <DiaryBook
        dateKey={dateKey}
        value={content}
        onChange={updateContent}
        textareaRef={textareaRef}
        onKeyDown={handleKeyDown}
        onCursorChange={(pos) => {
          cursorRef.current = pos;
        }}
        interimText={interimText}
        wordCount={countWords(content)}
      />

      <div className="grid items-center gap-5 sm:grid-cols-[1fr_auto_1fr]">
        <SaveStatus status={status} />
        <VoiceButton onFinalTranscript={insertTranscript} onInterimTranscript={setInterimText} />
        <div className="flex justify-center sm:justify-end">
          <button
            type="button"
            onClick={() => save({ manual: true })}
            disabled={status === 'saving'}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sienna/40 bg-paper px-6 font-medium text-sienna transition-colors hover:bg-sienna hover:text-ivory disabled:opacity-60"
          >
            <Save className="size-4" aria-hidden="true" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function SaveStatus({ status }) {
  const map = {
    idle: { icon: null, text: 'Your words save automatically', className: 'text-ink-soft' },
    unsaved: { icon: null, text: 'Unsaved changes...', className: 'text-ink-soft' },
    saving: { icon: Loader2, text: 'Saving...', className: 'text-ink-soft', spin: true },
    saved: { icon: Check, text: 'Saved', className: 'text-sage' },
    error: { icon: CloudOff, text: 'Not saved - try Save again', className: 'text-sienna' },
  };
  const { icon: Icon, text, className, spin } = map[status];

  return (
    <p
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-1.5 text-sm sm:justify-start ${className}`}
    >
      {Icon && <Icon className={`size-4 ${spin ? 'animate-spin' : ''}`} aria-hidden="true" />}
      {text}
    </p>
  );
}
