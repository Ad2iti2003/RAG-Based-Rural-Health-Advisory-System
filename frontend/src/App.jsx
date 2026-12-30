import { useEffect, useRef, useState } from "react";
import ruralHero from "./assets/rural-hero.jpg";

const CATEGORY_CARDS = [
  {
    id: "malaria",
    title: "Malaria & Fever",
    sub: "Symptoms & prevention",
    prompt: "What are the symptoms of malaria?",
    tone: "mint",
    icon: "fever",
  },
  {
    id: "ncd",
    title: "Blood Pressure",
    sub: "Heart & NCD risks",
    prompt: "What are the risk factors for high blood pressure?",
    tone: "coral",
    icon: "heart",
  },
  {
    id: "maternal",
    title: "Maternal Care",
    sub: "Pregnancy support",
    prompt: "How can I help a pregnant woman?",
    tone: "sky",
    icon: "mother",
  },
  {
    id: "tb",
    title: "TB & Cough",
    sub: "Screening & care",
    prompt: "What is TB and what are its warning signs?",
    tone: "amber",
    icon: "lungs",
  },
];

const QUICK_QUESTIONS = [
  {
    label: "मलेरिया से कैसे बचें?",
    hint: "Ask in Hindi",
    prompt: "मलेरिया से कैसे बचें?",
  },
  {
    label: "How is diabetes prevented?",
    hint: "Lifestyle & screening",
    prompt: "How is diabetes prevented?",
  },
  {
    label: "When should someone go to a hospital immediately?",
    hint: "Danger signs",
    prompt: "What danger signs mean someone should go to a hospital immediately?",
  },
];

function BrandMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="11" fill="url(#brandGrad)" />
      <path
        d="M18 10v16M10 18h16"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="brandGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0F8B78" />
          <stop offset="1" stopColor="#075449" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CategoryIcon({ name }) {
  switch (name) {
    case "fever":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="17.5" r="1.5" fill="currentColor" />
        </svg>
      );
    case "heart":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "mother":
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="7" r="3.5" stroke="currentColor" strokeWidth="2" />
          <path
            d="M5 20a7 7 0 0 1 14 0"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M12 13v4M10 15h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3v9m0 0-4-1.5M12 12l4-1.5M8 8.5c-3 1-5 4.2-5 7.5 0 2.5 1.2 4 3 4 2.2 0 3.5-2 3.5-4.5v-4M16 8.5c3 1 5 4.2 5 7.5 0 2.5-1.2 4-3 4-2.2 0-3.5-2-3.5-4.5v-4"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h13M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MicIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="2" />
      <path
        d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="5" y="5" width="14" height="14" rx="2.5" />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 9v6h4l5 4V5L8 9H4z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon({ open }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={open ? "chevron open" : "chevron"}
    >
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3l2.2 6.3L20.5 12l-6.3 2.7L12 21l-2.2-6.3L3.5 12l6.3-2.7L12 3z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function cleanTextForSpeech(text) {
  return text
    .replace(/\[\d+\]/g, "")
    .replace(/[*_`#]+/g, "")
    .replace(/[⚠️]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function SpeakButton({ msgId, text, speakingId, onToggleSpeak }) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const isSpeaking = speakingId === msgId;
  return (
    <button
      type="button"
      className={isSpeaking ? "speak-btn active" : "speak-btn"}
      onClick={() => onToggleSpeak(msgId, text)}
      title={isSpeaking ? "Stop reading" : "Listen to answer"}
      aria-label={isSpeaking ? "Stop reading answer" : "Listen to answer"}
    >
      {isSpeaking ? <StopIcon /> : <SpeakerIcon />}
      <span>{isSpeaking ? "Stop" : "Listen"}</span>
    </button>
  );
}

function AnswerText({ text, sourceCount, onCiteClick }) {
  const parts = text.split(/(\[\d+\])/g);
  return (
    <div className="message-text">
      {parts.map((part, idx) => {
        const match = /^\[(\d+)\]$/.exec(part);
        if (match) {
          const num = Number(match[1]);
          if (num >= 1 && num <= sourceCount) {
            return (
              <button
                key={idx}
                type="button"
                className="cite-pill"
                onClick={() => onCiteClick(num)}
                title={`View source ${num}`}
              >
                {num}
              </button>
            );
          }
        }
        return <span key={idx}>{part}</span>;
      })}
    </div>
  );
}

function SourceList({ sources, messageId, expandedIndex, setExpandedIndex }) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="sources">
      <div className="sources-heading">Document Citations ({sources.length})</div>
      {sources.map((src, i) => {
        const num = i + 1;
        const isOpen = expandedIndex === num;
        return (
          <div
            key={`${messageId}-src-${num}`}
            id={`${messageId}-src-${num}`}
            className={isOpen ? "source-card open" : "source-card"}
          >
            <button
              type="button"
              className="source-trigger"
              onClick={() => setExpandedIndex(isOpen ? null : num)}
              aria-expanded={isOpen}
            >
              <span className="source-badge">{num}</span>
              <span className="source-meta">
                <span className="source-title">{src.title}</span>
                <span className="source-page">Page {src.page}</span>
              </span>
              <ChevronIcon open={isOpen} />
            </button>
            {isOpen && (
              <div className="source-body">
                <p className="source-excerpt">{src.text}</p>
                <div className="source-footer">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="source-link"
                  >
                    Open official PDF ↗
                  </a>
                  {src.indexed_on && (
                    <span className="source-date">Indexed {src.indexed_on}</span>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function NearbyHospitals({ hospitals }) {
  if (!hospitals || hospitals.length === 0) return null;

  return (
    <div className="hospitals">
      <div className="hospitals-heading">
        <LocationIcon />
        <span>Nearby hospitals ({hospitals.length})</span>
      </div>
      <div className="hospital-list">
        {hospitals.map((h, i) => {
          const telHref = h.phone ? `tel:${h.phone.replace(/[^\d+]/g, "")}` : null;
          return (
            <div key={`${h.name}-${i}`} className="hospital-card">
              <div className="hospital-info">
                <div className="hospital-name-row">
                  <span className="hospital-name">{h.name}</span>
                  <span className="hospital-distance">{h.distance_km} km</span>
                </div>
                <div className="hospital-meta">
                  <span className="hospital-type">{h.type}</span>
                  {h.address && <span className="hospital-addr">{h.address}</span>}
                </div>
              </div>
              <div className="hospital-actions">
                {telHref ? (
                  <a href={telHref} className="hospital-phone-btn">
                    <PhoneIcon />
                    <span>{h.phone}</span>
                  </a>
                ) : (
                  <a
                    href="tel:108"
                    className="hospital-phone-btn fallback"
                    title="Phone not listed in map data"
                  >
                    <PhoneIcon />
                    <span>No phone · 108</span>
                  </a>
                )}
                <a
                  href={h.maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="hospital-map-link"
                >
                  Directions ↗
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AssistantMessage({ msg, speakingId, onToggleSpeak, fallbackHospitals }) {
  const [expandedIndex, setExpandedIndex] = useState(null);
  const hospitals =
    msg.nearbyHospitals?.length > 0 ? msg.nearbyHospitals : fallbackHospitals;

  const handleCiteClick = (num) => {
    setExpandedIndex(num);
    requestAnimationFrame(() => {
      const el = document.getElementById(`${msg.id}-src-${num}`);
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  if (msg.emergency) {
    return (
      <div className="msg-row assistant">
        <div className="msg-card emergency" role="alert">
          <div className="msg-head">
            <div className="msg-label emergency-label">Emergency Warning</div>
            <SpeakButton
              msgId={msg.id}
              text={msg.answer}
              speakingId={speakingId}
              onToggleSpeak={onToggleSpeak}
            />
          </div>
          <div className="message-text">{msg.answer}</div>
          <div className="emergency-actions">
            <a href="tel:108" className="emergency-btn">Call 108 (Ambulance)</a>
            <a href="tel:112" className="emergency-btn secondary">Call 112</a>
          </div>
          <NearbyHospitals hospitals={hospitals} />
        </div>
      </div>
    );
  }

  if (msg.error) {
    return (
      <div className="msg-row assistant">
        <div className="msg-card error" role="alert">
          <div className="msg-label error-label">Service unavailable</div>
          <div className="message-text">{msg.answer}</div>
          <NearbyHospitals hospitals={hospitals} />
        </div>
      </div>
    );
  }

  if (msg.refused) {
    return (
      <div className="msg-row assistant">
        <div className="msg-card refused">
          <div className="msg-head">
            <div className="msg-label refused-label">Not found in approved documents</div>
            <SpeakButton
              msgId={msg.id}
              text={msg.answer}
              speakingId={speakingId}
              onToggleSpeak={onToggleSpeak}
            />
          </div>
          <div className="message-text">{msg.answer}</div>
          <NearbyHospitals hospitals={hospitals} />
        </div>
      </div>
    );
  }

  if (msg.mode === "general") {
    return (
      <div className="msg-row assistant">
        <div className="msg-card general">
          <div className="msg-head">
            <div className="msg-label general-label">
              General health info · Not from indexed documents
            </div>
            <SpeakButton
              msgId={msg.id}
              text={msg.answer}
              speakingId={speakingId}
              onToggleSpeak={onToggleSpeak}
            />
          </div>
          <div className="message-text">{msg.answer}</div>
          <div className="general-note">
            Please verify with your ASHA worker, ANM, or nearest Primary Health Centre.
          </div>
          <NearbyHospitals hospitals={hospitals} />
        </div>
      </div>
    );
  }

  return (
    <div className="msg-row assistant">
      <div className="msg-card grounded">
        <div className="msg-head">
          {msg.sources?.length > 0 ? (
            <div className="msg-label grounded-label">From approved government documents</div>
          ) : (
            <span />
          )}
          <SpeakButton
            msgId={msg.id}
            text={msg.answer}
            speakingId={speakingId}
            onToggleSpeak={onToggleSpeak}
          />
        </div>
        <AnswerText
          text={msg.answer}
          sourceCount={msg.sources?.length || 0}
          onCiteClick={handleCiteClick}
        />
        <SourceList
          sources={msg.sources}
          messageId={msg.id}
          expandedIndex={expandedIndex}
          setExpandedIndex={setExpandedIndex}
        />
        <NearbyHospitals hospitals={hospitals} />
      </div>
    </div>
  );
}

export default function App() {
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speechLang, setSpeechLang] = useState("en-IN");
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [speakingId, setSpeakingId] = useState(null);
  const [coords, setCoords] = useState(null);
  const [locationStatus, setLocationStatus] = useState("idle");
  const [nearbyHospitals, setNearbyHospitals] = useState([]);

  const endRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const baseInputRef = useRef("");

  const speechSupported =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("health"))))
      .then((data) => {
        if (active) {
          setHealth(data);
          setHealthError(false);
        }
      })
      .catch(() => {
        if (active) setHealthError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const requestLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationStatus("unavailable");
      return;
    }
    setLocationStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        setCoords(nextCoords);
        setLocationStatus("granted");
        fetch(
          `/api/hospitals?lat=${encodeURIComponent(nextCoords.lat)}&lon=${encodeURIComponent(nextCoords.lon)}&limit=3`
        )
          .then((res) => (res.ok ? res.json() : []))
          .then((list) => {
            if (Array.isArray(list)) setNearbyHospitals(list);
          })
          .catch(() => {
            // Keep app working even if hospital lookup is temporarily unavailable.
          });
      },
      (err) => {
        setLocationStatus(err.code === 1 ? "denied" : "unavailable");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  useEffect(() => {
    if (messages.length > 0 || loading) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const resizeTextarea = (el) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore if already stopped
      }
    }
    setIsListening(false);
  };

  const toggleListening = () => {
    if (!speechSupported) {
      setVoiceError("Voice input is not supported in this browser. Please use Chrome or Edge.");
      return;
    }
    if (isListening) {
      stopListening();
      return;
    }

    setVoiceError("");
    window.speechSynthesis?.cancel();
    setSpeakingId(null);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = speechLang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    baseInputRef.current = input.trim();

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      const combined = [baseInputRef.current, transcript.trim()].filter(Boolean).join(" ");
      setInput(combined);
      requestAnimationFrame(() => resizeTextarea(textareaRef.current));
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setVoiceError("Microphone permission denied. Please allow microphone access in your browser.");
      } else if (event.error === "no-speech") {
        setVoiceError("No speech detected. Tap the mic and try speaking clearly.");
      } else if (event.error === "audio-capture") {
        setVoiceError("No microphone found. Please connect a microphone.");
      } else if (event.error !== "aborted") {
        setVoiceError("Voice input failed. Please try again or type your question.");
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      textareaRef.current?.focus();
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setVoiceError("Could not start microphone. Please try again.");
      setIsListening(false);
    }
  };

  const toggleSpeak = (msgId, rawText) => {
    if (!("speechSynthesis" in window)) return;
    if (speakingId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleaned = cleanTextForSpeech(rawText);
    if (!cleaned) return;

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = /[\u0900-\u097F]/.test(cleaned) ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingId((cur) => (cur === msgId ? null : cur));
    utterance.onerror = () => setSpeakingId((cur) => (cur === msgId ? null : cur));
    setSpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const askQuestion = async (rawText) => {
    const question = rawText.trim();
    if (!question || loading) return;
    if (isListening) stopListening();
    setVoiceError("");

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text: question,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    try {
      const payload = { question };
      if (coords) {
        payload.lat = coords.lat;
        payload.lon = coords.lon;
      }
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            error: true,
            answer:
              data.detail ||
              "The answer service failed. Please ask a health worker.",
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          emergency: Boolean(data.emergency),
          refused: Boolean(data.refused),
          mode: data.mode || (data.sources?.length ? "grounded" : "refused"),
          answer: data.answer,
          sources: data.sources || [],
          nearbyHospitals: data.nearby_hospitals || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          error: true,
          answer:
            "Could not reach the backend API. Make sure `api.py` is running on port 8000.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    askQuestion(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      askQuestion(input);
    }
  };

  const clearChat = () => {
    stopListening();
    window.speechSynthesis?.cancel();
    setSpeakingId(null);
    setVoiceError("");
    setMessages([]);
    textareaRef.current?.focus();
  };

  const topHospital = nearbyHospitals[0] || null;
  const topHospitalTel = topHospital?.phone
    ? `tel:${topHospital.phone.replace(/[^\d+]/g, "")}`
    : null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand" onClick={messages.length > 0 ? clearChat : undefined} role={messages.length > 0 ? "button" : undefined}>
            <BrandMark />
            <div>
              <h1 className="brand-title">Rural Health Advisory</h1>
              <p className="brand-sub">ग्रामीण स्वास्थ्य सलाहकार · Not a diagnosis</p>
            </div>
          </div>

          <div className="topbar-actions">
            {locationStatus === "granted" ? (
              <button
                type="button"
                className="loc-btn active"
                onClick={requestLocation}
                title="Refresh nearby hospitals for your current location"
              >
                <LocationIcon />
                <span>Location on</span>
              </button>
            ) : (
              <button
                type="button"
                className="loc-btn"
                onClick={requestLocation}
                disabled={locationStatus === "requesting"}
                title="Allow location access to find nearby hospitals"
              >
                <LocationIcon />
                <span>
                  {locationStatus === "requesting" ? "Locating..." : "Enable location"}
                </span>
              </button>
            )}
            {messages.length > 0 && (
              <button type="button" className="clear-btn" onClick={clearChat}>
                New chat
              </button>
            )}
            <a href="tel:108" className="hotline-pill" title="Call emergency services">
              Emergency: 108 / 112
            </a>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="container">
          {healthError && (
            <div className="notice warning" role="alert">
              Backend API is unreachable. Start it with{" "}
              <code>uvicorn api:app --reload --port 8000</code>.
            </div>
          )}

          {!healthError && health && !health.index_loaded && (
            <div className="notice warning" role="alert">
              {health.index_error || "No search index found. Run python -m rag.ingest first."}
            </div>
          )}

          {!healthError && health?.index_loaded && !health.api_key_configured && (
            <div className="notice info">
              <strong>GEMINI_API_KEY not set.</strong> Emergency detection works now, but
              document-grounded answers require a Google AI Studio key in <code>.env</code> and a
              backend restart.
            </div>
          )}

          {locationStatus === "denied" && (
            <div className="notice warning loc-notice">
              <span>
                Location access is blocked. Allow location to see nearby hospitals with phone
                numbers alongside every answer.
              </span>
              <button type="button" className="notice-action" onClick={requestLocation}>
                Retry
              </button>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="dashboard">
              {/* Scenic Rural Hero Banner */}
              <section
                className="hero-banner"
                style={{ backgroundImage: `url(${ruralHero})` }}
                aria-label="Rural Health Advisory welcome banner"
              >
                <div className="hero-scrim" />
                <div className="hero-content">
                  <div className="hero-eyebrow">
                    <SparkIcon />
                    <span>MoHFW Grounded · Voice Enabled · EN / हि</span>
                  </div>
                  <h2 className="hero-title">
                    Trusted Health Guidance for Every Village
                  </h2>
                  <p className="hero-desc">
                    Ask in English or Hindi by typing or speaking. Get cited government guidance,
                    clear general health info, and nearby hospitals with phone numbers.
                  </p>
                  <div className="hero-actions">
                    <button
                      type="button"
                      className="hero-btn primary"
                      onClick={toggleListening}
                    >
                      <MicIcon size={16} />
                      <span>Ask with Voice</span>
                    </button>
                    <a href="tel:108" className="hero-btn ghost">
                      <PhoneIcon />
                      <span>Call 108 Ambulance</span>
                    </a>
                  </div>
                </div>
              </section>

              {/* Pastel Quick-Category Tiles (Medly-inspired) */}
              <section className="section">
                <div className="section-head">
                  <h3 className="section-title">Explore Health Topics</h3>
                  <span className="section-sub">Tap any topic to ask immediately</span>
                </div>
                <div className="category-grid">
                  {CATEGORY_CARDS.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      className={`category-tile ${card.tone}`}
                      onClick={() => askQuestion(card.prompt)}
                      disabled={loading}
                    >
                      <span className={`tile-icon ${card.tone}`}>
                        <CategoryIcon name={card.icon} />
                      </span>
                      <span className="tile-title">{card.title}</span>
                      <span className="tile-sub">{card.sub}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* 2-Column Bento: Quick Questions + Nearby Care */}
              <section className="bento-grid">
                <div className="panel">
                  <h3 className="panel-title">Common Questions</h3>
                  <div className="action-list">
                    {QUICK_QUESTIONS.map((item) => (
                      <button
                        key={item.prompt}
                        type="button"
                        className="action-row"
                        onClick={() => askQuestion(item.prompt)}
                        disabled={loading}
                      >
                        <span className="action-row-text">
                          <span className="action-row-title">{item.label}</span>
                          <span className="action-row-hint">{item.hint}</span>
                        </span>
                        <span className="action-row-arrow">
                          <ChevronRightIcon />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="panel care-panel">
                  <h3 className="panel-title">Nearby Care &amp; Helplines</h3>

                  {topHospital ? (
                    <div className="care-preview">
                      <div className="care-preview-top">
                        <span className="care-badge">{topHospital.type}</span>
                        <span className="hospital-distance">{topHospital.distance_km} km</span>
                      </div>
                      <div className="care-name">{topHospital.name}</div>
                      {topHospital.address && (
                        <div className="care-addr">{topHospital.address}</div>
                      )}
                      <div className="care-actions">
                        {topHospitalTel ? (
                          <a href={topHospitalTel} className="hospital-phone-btn">
                            <PhoneIcon />
                            <span>{topHospital.phone}</span>
                          </a>
                        ) : (
                          <a href="tel:108" className="hospital-phone-btn fallback">
                            <PhoneIcon />
                            <span>Call 108</span>
                          </a>
                        )}
                        <a
                          href={topHospital.maps_url}
                          target="_blank"
                          rel="noreferrer"
                          className="hospital-map-link"
                        >
                          Directions ↗
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="care-empty">
                      <div className="care-empty-title">Find closest hospitals</div>
                      <p className="care-empty-desc">
                        Enable location to see nearby hospitals with phone numbers and directions.
                      </p>
                      <button
                        type="button"
                        className="care-enable-btn"
                        onClick={requestLocation}
                        disabled={locationStatus === "requesting"}
                      >
                        <LocationIcon />
                        <span>
                          {locationStatus === "requesting"
                            ? "Finding your location..."
                            : "Enable Location"}
                        </span>
                      </button>
                    </div>
                  )}

                  <div className="helpline-strip">
                    <a href="tel:108" className="helpline-tile danger">
                      <strong>108</strong>
                      <span>Ambulance</span>
                    </a>
                    <a href="tel:112" className="helpline-tile danger">
                      <strong>112</strong>
                      <span>Emergency</span>
                    </a>
                    <a href="tel:104" className="helpline-tile teal">
                      <strong>104</strong>
                      <span>Health Line</span>
                    </a>
                  </div>
                </div>
              </section>
            </div>
          ) : (
            <div className="chat-wrap">
              <div
                className="chat-banner"
                style={{ backgroundImage: `url(${ruralHero})` }}
              >
                <div className="chat-banner-scrim" />
                <div className="chat-banner-text">
                  <strong>Rural Health Consultation</strong>
                  <span>MoHFW documents first · General info labeled · Nearby hospitals included</span>
                </div>
              </div>

              <div className="chat-thread" aria-live="polite">
                {messages.map((msg) =>
                  msg.role === "user" ? (
                    <div key={msg.id} className="msg-row user">
                      <div className="user-bubble">{msg.text}</div>
                    </div>
                  ) : (
                    <AssistantMessage
                      key={msg.id}
                      msg={msg}
                      speakingId={speakingId}
                      onToggleSpeak={toggleSpeak}
                      fallbackHospitals={nearbyHospitals}
                    />
                  )
                )}

                {loading && (
                  <div className="msg-row assistant">
                    <div className="msg-card loading-card">
                      <span className="spinner" aria-hidden="true" />
                      <span>Searching approved documents...</span>
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="composer-bar">
        {isListening && (
          <div className="voice-status listening" role="status" aria-live="polite">
            <span className="pulse-dot" aria-hidden="true" />
            <span>
              {speechLang === "hi-IN"
                ? "सुन रहे हैं... अपना सवाल बोलें"
                : "Listening... speak your question"}
            </span>
            <button type="button" className="voice-stop-link" onClick={stopListening}>
              Stop
            </button>
          </div>
        )}
        {!isListening && voiceError && (
          <div className="voice-status error" role="alert">
            <span>{voiceError}</span>
            <button type="button" className="voice-stop-link" onClick={() => setVoiceError("")}>
              Dismiss
            </button>
          </div>
        )}
        <form
          className={isListening ? "composer-inner listening" : "composer-inner"}
          onSubmit={handleSubmit}
        >
          <textarea
            ref={textareaRef}
            className="composer-input"
            rows={1}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              resizeTextarea(e.target);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              speechLang === "hi-IN"
                ? "बोलें या अपना सवाल लिखें..."
                : "Ask a health question in English or Hindi / अपना सवाल लिखें"
            }
            maxLength={2000}
            aria-label="Ask a health question"
          />
          <button
            type="button"
            className="lang-toggle"
            onClick={() => {
              if (isListening) stopListening();
              setSpeechLang((l) => (l === "en-IN" ? "hi-IN" : "en-IN"));
            }}
            title="Switch voice language between English and Hindi"
            aria-label={`Voice language: ${speechLang === "hi-IN" ? "Hindi" : "English"}. Click to switch.`}
          >
            {speechLang === "hi-IN" ? "हि" : "EN"}
          </button>
          <button
            type="button"
            className={isListening ? "mic-btn listening" : "mic-btn"}
            onClick={toggleListening}
            disabled={loading}
            title={
              speechSupported
                ? isListening
                  ? "Stop voice input"
                  : `Speak your question (${speechLang === "hi-IN" ? "Hindi" : "English"})`
                : "Voice input requires Chrome or Edge"
            }
            aria-label={isListening ? "Stop voice input" : "Speak your question"}
            aria-pressed={isListening}
          >
            {isListening ? <StopIcon /> : <MicIcon />}
          </button>
          <button
            type="submit"
            className="send-btn"
            disabled={!input.trim() || loading}
            aria-label="Send question"
          >
            <SendIcon />
          </button>
        </form>
        <p className="composer-disclaimer">
          Student project — not a medical device. Always consult an ASHA worker, ANM, or doctor.
        </p>
      </footer>
    </div>
  );
}
