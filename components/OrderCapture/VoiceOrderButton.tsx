"use client";
import { useState, useEffect } from "react";

interface Props {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export function VoiceOrderButton({ onTranscript, disabled }: Props) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSupported(true);
      }
    }
  }, []);

  function toggleListening() {
    if (!supported) {
      alert("Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN"; // Configured for Indian English / Hinglish speech accents

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        onTranscript(transcript);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    if (listening) {
      recognition.stop();
      setListening(false);
    } else {
      try {
        recognition.start();
      } catch (err) {
        console.error(err);
      }
    }
  }

  return (
    <button
      type="button"
      onClick={toggleListening}
      disabled={disabled}
      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm border ${
        listening
          ? "bg-red-500 text-white border-red-600 animate-pulse ring-2 ring-red-300"
          : "bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:bg-blue-50/50"
      } disabled:opacity-50`}
      title="Speak your order (supports Indian English / Hinglish)"
    >
      <span className="text-sm">{listening ? "🔴" : "🎙️"}</span>
      <span>{listening ? "Listening… Speak now" : "Voice Order"}</span>
    </button>
  );
}
