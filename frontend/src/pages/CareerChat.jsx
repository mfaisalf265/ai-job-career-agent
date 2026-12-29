import { useState } from "react";
import { api } from "../services/api.js";
import "./CareerChat.css";

export default function CareerChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    const history = messages.slice(-6);
    setMessages([...messages, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const data = await api("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          job_description: jobDescription,
          history,
        }),
      });
      setMessages((list) => [...list, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message);
      setMessages(messages);
      setInput(text);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2>Career Chat</h2>

      <details className="card">
        <summary>Job description (interview preparation ke liye, optional)</summary>
        <textarea
          className="full"
          rows="5"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
      </details>

      <div className="card chat">
        {messages.length === 0 && <p>CV, interview ya applications ke baare mein poochein</p>}
        {messages.map((message, i) => (
          <div className={`bubble ${message.role}`} key={i}>
            {message.content}
          </div>
        ))}
        {loading && <div className="bubble assistant">Likh raha hai...</div>}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="row">
        <input
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Apna sawal likhein..."
        />
        <button onClick={send} disabled={!input.trim() || loading}>Send</button>
      </div>
    </>
  );
}