import { useEffect, useId, useRef, useState } from "react";
import portrait from "../sam-guide.png";
import speakingPortrait from "../sam-speaking.png";

export function canSpeak() {
  return typeof window.speechSynthesis?.speak === "function"
    && typeof window.SpeechSynthesisUtterance === "function";
}

export default function TalkingGuide({ text, showWords, onShowWords, children }) {
  const [speechState, setSpeechState] = useState("idle");
  const [audioFailed, setAudioFailed] = useState(false);
  const activeSpeech = useRef(null);
  const startupTimer = useRef(null);
  const captionsId = useId();
  const supported = canSpeak();
  const captionsVisible = showWords || !supported || audioFailed;
  const speaking = speechState === "speaking";

  useEffect(() => () => {
    window.clearTimeout(startupTimer.current);
    if (activeSpeech.current) {
      activeSpeech.current = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  function toggleSpeech() {
    if (activeSpeech.current) {
      window.clearTimeout(startupTimer.current);
      activeSpeech.current = null;
      window.speechSynthesis.cancel();
      setSpeechState("idle");
      return;
    }

    setAudioFailed(false);
    const voice = new window.SpeechSynthesisUtterance(text);
    voice.lang = document.documentElement.lang || "en";
    voice.rate = 0.85;

    function finish(failed) {
      if (activeSpeech.current !== voice) return;
      window.clearTimeout(startupTimer.current);
      activeSpeech.current = null;
      setSpeechState("idle");
      if (failed) {
        setAudioFailed(true);
        onShowWords(true);
      }
    }

    voice.onstart = () => {
      if (activeSpeech.current !== voice) return;
      window.clearTimeout(startupTimer.current);
      setSpeechState("speaking");
    };
    voice.onend = () => finish(false);
    voice.onerror = () => finish(true);
    activeSpeech.current = voice;
    setSpeechState("starting");
    startupTimer.current = window.setTimeout(() => {
      finish(true);
      window.speechSynthesis.cancel();
    }, 5000);

    try {
      window.speechSynthesis.speak(voice);
    } catch {
      finish(true);
    }
  }

  return <>
    {supported && <div className="talking-guide">
      <button type="button" className={`guide-button${speaking ? " guide-speaking" : ""}`} onClick={toggleSpeech}>
        <span className="portrait-frame">
          <span className="portrait-body">
            <img src={portrait} alt="" width="320" height="292" />
            <img className="portrait-speaking" src={speakingPortrait} alt="" width="320" height="292" />
          </span>
          <span className="guide-sound" aria-hidden="true">
            {speaking ? <span className="sound-bars"><i /><i /><i /></span> : "▶"}
          </span>
        </span>
        <span>{speechState === "idle" ? "Tap to hear Sam" : "Stop Sam"}</span>
      </button>
      <button type="button" className="text-link captions-toggle" aria-expanded={captionsVisible} aria-controls={captionsId} onClick={() => {
        setAudioFailed(false);
        onShowWords(!captionsVisible);
      }}>
        {captionsVisible ? "Hide words" : "Show words"}
      </button>
      {audioFailed && <p role="status" className="audio-message">The sound didn’t play. You can read the words below.</p>}
    </div>}
    <div id={captionsId} className={captionsVisible ? "guide-words" : "sr-only"}>
      {children}
    </div>
  </>;
}
