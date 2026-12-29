import { useState } from "react";
import { api } from "../services/api.js";

export default function JobMatch() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function check() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const body = new URLSearchParams({ job_title: title, job_description: description });
      setResult(await api("/jobs/match", { method: "POST", body }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const tags = (skills) => (
    <div className="tags">
      {skills.length === 0 && <span>Koi nahi</span>}
      {skills.map((skill, i) => (
        <span className="tag" key={i}>{skill}</span>
      ))}
    </div>
  );

  return (
    <>
      <h2>Job Match</h2>

      <div className="card column">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Job title" />
        <textarea
          rows="8"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Job description yahan paste karein"
        />
        <button onClick={check} disabled={!title || !description || loading}>
          {loading ? "Checking..." : "Check Match"}
        </button>
      </div>
      {error && <p className="error">{error}</p>}

      {result && (
        <>
          <div className="card">
            <p>Match Score</p>
            <strong>{result.match_score === null ? "N/A" : `${result.match_score}%`}</strong>
          </div>
          <div className="card">
            <h3>Matched Skills</h3>
            {tags(result.matched_skills)}
          </div>
          <div className="card">
            <h3>Missing Skills</h3>
            {tags(result.missing_skills)}
          </div>
          <div className="card">
            <h3>Summary</h3>
            <p>{result.summary}</p>
            <ul>
              {result.suggestions.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
        </>
      )}
    </>
  );
}