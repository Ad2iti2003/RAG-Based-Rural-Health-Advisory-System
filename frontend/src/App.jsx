import { useEffect, useRef, useState } from "react";

const SAMPLE_QUESTIONS = [
  "What are the symptoms of malaria?",
  "मलेरिया से कैसे बचें?",
  "What are the risk factors for high blood pressure?",
  "How is diabetes prevented?",
];

function BrandMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#0F6B5E" />
      <path
        d="M12 7v10M7 12h10"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h13M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
      <div className="sources-heading">Sources ({sources.length})</div>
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
                    Official PDF ↗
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

function LocationIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
                  <a href="tel:108" className="hospital-phone-btn fallback" title="Phone not listed in map data">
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
      <div className="msg-card">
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
    endRef.current?.scrollIntoView({ behavior: "smooth" });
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

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <BrandMark />
            <div>
              <h1 className="brand-title">Rural Health Advisory</h1>
              <p className="brand-sub">Approved Government of India documents · Not a diagnosis</p>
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
                Location access is blocked. Allow location in your browser to see nearby hospitals
                with phone numbers alongside every answer.
              </span>
              <button type="button" className="notice-action" onClick={requestLocation}>
                Retry
              </button>
            </div>
          )}

          {messages.length === 0 ? (
            <section className="welcome">
              <h2 className="welcome-title">Ask a health question in English or Hindi</h2>
              <p className="welcome-desc">
                Answers use approved Ministry of Health &amp; Family Welfare (MoHFW) modules first
                with page citations, and clearly labeled general health info when a topic isn&apos;t
                covered by the indexed documents. For emergencies, call <strong>108</strong> or{" "}
                <strong>112</strong> immediately.
              </p>

              <div className="suggestions">
                {SAMPLE_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="suggestion-chip"
                    onClick={() => askQuestion(q)}
                    disabled={loading}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </section>
          ) : (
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
        <form className={isListening ? "composer-inner listening" : "composer-inner"} onSubmit={handleSubmit}>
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
                : "Ask in English or Hindi / अपना सवाल लिखें"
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
