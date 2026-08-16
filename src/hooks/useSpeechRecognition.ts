"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives?: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    length: number;
    0: { transcript: string; confidence?: number };
    [index: number]: { transcript: string; confidence?: number };
  }>;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

type UseSpeechOptions = {
  lang: string;
  whisperMode?: boolean;
  onFinal: (transcript: string) => void;
  onInterim?: (transcript: string) => void;
};

export function useSpeechRecognition({
  lang,
  whisperMode = false,
  onFinal,
  onInterim,
}: UseSpeechOptions) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldListenRef = useRef(false);
  const onFinalRef = useRef(onFinal);
  const onInterimRef = useRef(onInterim);
  const whisperRef = useRef(whisperMode);

  useEffect(() => {
    onFinalRef.current = onFinal;
    onInterimRef.current = onInterim;
    whisperRef.current = whisperMode;
  }, [onFinal, onInterim, whisperMode]);

  useEffect(() => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSupported(Boolean(Ctor));
  }, []);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      setError("Speech recognition is not supported in this browser. Try Chrome.");
      return;
    }

    setError(null);
    shouldListenRef.current = true;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;
    // Whisper mode: keep more alternatives so quiet/soft speech still lands
    recognition.maxAlternatives = whisperRef.current ? 3 : 1;

    recognition.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        let best = result[0];
        if (whisperRef.current && result.length > 1) {
          for (let a = 1; a < result.length; a += 1) {
            const alt = result[a];
            if ((alt.confidence ?? 0) > (best.confidence ?? 0)) best = alt;
          }
        }
        if (result.isFinal) finalChunk += `${best.transcript} `;
        else interim += best.transcript;
      }
      if (interim) onInterimRef.current?.(interim.trim());
      if (finalChunk.trim()) onFinalRef.current(finalChunk.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setError("Microphone permission denied.");
        shouldListenRef.current = false;
        setListening(false);
        return;
      }
      // In whisper mode, keep listening through no-speech gaps
      if (event.error === "no-speech") return;
      if (event.error === "aborted") return;
      setError(event.error);
    };

    recognition.onend = () => {
      if (shouldListenRef.current) {
        try {
          recognition.start();
          setListening(true);
        } catch {
          setListening(false);
        }
      } else {
        setListening(false);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setError("Could not start microphone.");
      setListening(false);
    }
  }, [lang]);

  // Restart only when language changes while already listening
  useEffect(() => {
    if (!listening) return;
    // Avoid thrashing on whisper toggle; only restart for language
    stop();
    const timer = window.setTimeout(() => start(), 150);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      recognitionRef.current?.abort();
    };
  }, []);

  return { supported, listening, error, start, stop };
}
