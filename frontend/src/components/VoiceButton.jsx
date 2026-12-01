/**
 * Speech-to-text with the browser Web Speech API (no paid service).
 * Click once to start listening (continuous + interim results), click again to stop.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Mic, MicOff, Square } from 'lucide-react';

const SpeechRecognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined;

function getLanguage() {
  const lang = navigator.language || 'en-US';
  return lang.toLowerCase() === 'en-in' ? 'en-IN' : lang;
}

export default function VoiceButton({ onFinalTranscript, onInterimTranscript }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const keepListeningRef = useRef(false);
  const callbacksRef = useRef({ onFinalTranscript, onInterimTranscript });

  useLayoutEffect(() => {
    callbacksRef.current = { onFinalTranscript, onInterimTranscript };
  });

  // Stop listening when leaving the page
  useEffect(
    () => () => {
      keepListeningRef.current = false;
      recognitionRef.current?.abort();
    },
    []
  );

  function stop() {
    keepListeningRef.current = false;
    recognitionRef.current?.stop();
    setListening(false);
  }

  function start() {
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = getLanguage();

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) callbacksRef.current.onFinalTranscript(text.trim());
        else interim += text;
      }
      callbacksRef.current.onInterimTranscript(interim.trim());
    };

    recognition.onerror = (event) => {
      const messages = {
        'not-allowed': 'Microphone access was blocked. Allow microphone permission in your browser and try again.',
        'service-not-allowed': 'Microphone access was blocked. Allow microphone permission in your browser and try again.',
        'audio-capture': 'No microphone was found. Please connect one and try again.',
        network: 'Voice typing needs an internet connection.',
      };
      if (messages[event.error]) {
        keepListeningRef.current = false;
        toast.error(messages[event.error]);
      }
      // "no-speech" and "aborted" are expected; onend handles restarting
    };

    // Chrome ends sessions after silence - restart while the user still wants to listen
    recognition.onend = () => {
      callbacksRef.current.onInterimTranscript('');
      if (keepListeningRef.current) {
        try {
          recognition.start();
          return;
        } catch {
          keepListeningRef.current = false;
        }
      }
      recognitionRef.current = null;
      setListening(false);
    };

    try {
      keepListeningRef.current = true;
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      keepListeningRef.current = false;
      toast.error('Could not start voice typing. Please try again.');
    }
  }

  if (!SpeechRecognition) {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="grid size-16 place-items-center rounded-full border border-line bg-paper text-ink-soft/60">
          <MicOff className="size-7" aria-hidden="true" />
        </span>
        <p className="max-w-xs text-sm text-ink-soft">
          Voice typing is not supported in this browser. Please use Google Chrome or Microsoft Edge.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={listening ? stop : start}
        aria-pressed={listening}
        aria-label={listening ? 'Stop voice typing' : 'Start voice typing'}
        className={`relative grid size-16 place-items-center rounded-full text-ivory shadow-lg transition-all active:scale-95 ${
          listening ? 'bg-red-600 hover:bg-red-700' : 'bg-sienna hover:bg-sienna-dark'
        }`}
      >
        {listening && (
          <>
            <span className="absolute inset-0 animate-ping rounded-full bg-red-500/50" aria-hidden="true" />
            <span className="absolute -inset-2 animate-pulse rounded-full border-2 border-red-500/40" aria-hidden="true" />
          </>
        )}
        {listening ? (
          <Square className="relative size-6 fill-current" aria-hidden="true" />
        ) : (
          <Mic className="relative size-7" aria-hidden="true" />
        )}
      </button>
      <p
        aria-live="polite"
        className={`font-hand text-2xl ${listening ? 'font-semibold text-red-700' : 'text-ink-soft'}`}
      >
        {listening ? 'Listening... click to stop' : 'Tap to speak'}
      </p>
    </div>
  );
}
