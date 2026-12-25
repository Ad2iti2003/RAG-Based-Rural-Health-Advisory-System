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

function AssistantMessage({ msg }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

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
          <div className="msg-label emergency-label">Emergency Warning</div>
          <div className="message-text">{msg.answer}</div>
          <div className="emergency-actions">
            <a href="tel:108" className="emergency-btn">Call 108 (Ambulance)</a>
            <a href="tel:112" className="emergency-btn secondary">Call 112</a>
          </div>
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
        </div>
      </div>
    );
  }

  if (msg.refused) {
    return (
      <div className="msg-row assistant">
        <div className="msg-card refused">
          <div className="msg-label refused-label">Not found in approved documents</div>
          <div className="message-text">{msg.answer}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="msg-row assistant">
      <div className="msg-card">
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
      </div>
    </div>
  );
}

export default function App() {
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const endRef = useRef(null);
  const textareaRef = useRef(null);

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

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const resizeTextarea = (el) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const askQuestion = async (rawText) => {
    const question = rawText.trim();
    if (!question || loading) return;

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
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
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
          answer: data.answer,
          sources: data.sources || [],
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
            {health?.index_loaded && (
              <button
                type="button"
                className={showDocs ? "docs-btn active" : "docs-btn"}
                onClick={() => setShowDocs((v) => !v)}
              >
                {health.documents.length} Docs · {health.chunk_count} chunks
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

        {showDocs && health?.documents && (
          <div className="docs-drawer">
            <div className="docs-drawer-inner">
              <div className="docs-drawer-head">
                <span>Indexed official documents</span>
                <button type="button" className="docs-close" onClick={() => setShowDocs(false)}>
                  Close
                </button>
              </div>
              <ul className="docs-list">
                {health.documents.map((doc) => (
                  <li key={doc.url} className="doc-item">
                    <div>
                      <a href={doc.url} target="_blank" rel="noreferrer" className="doc-link">
                        {doc.title} ↗
                      </a>
                      <div className="doc-meta">
                        {doc.chunks} passages · Indexed {doc.indexed_on}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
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

          {messages.length === 0 ? (
            <section className="welcome">
              <h2 className="welcome-title">Ask a health question in English or Hindi</h2>
              <p className="welcome-desc">
                Answers are strictly grounded in approved Ministry of Health &amp; Family Welfare
                (MoHFW) training modules, with clickable page citations. For emergencies, call{" "}
                <strong>108</strong> or <strong>112</strong> immediately.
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
                  <AssistantMessage key={msg.id} msg={msg} />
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
        <form className="composer-inner" onSubmit={handleSubmit}>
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
            placeholder="Ask in English or Hindi / अपना सवाल लिखें"
            maxLength={2000}
            aria-label="Ask a health question"
          />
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
