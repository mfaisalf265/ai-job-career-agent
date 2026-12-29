import { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function Resume() {
  const [file, setFile] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/resume/latest")
      .then(setResume)
      .catch(() => setResume(null));
  }, []);

  async function analyze() {
    const body = new FormData();
    body.append("file", file);
    setLoading(true);
    setError("");

    try {
      setResume(await api("/resume/analyze", { method: "POST", body }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2>Resume Analyzer</h2>

      <div className="card row">
        <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} />
        <button onClick={analyze} disabled={!file || loading}>
          {loading ? "Analyzing..." : "Analyze CV"}
        </button>
      </div>
      {error && <p className="error">{error}</p>}

      {resume && (
        <>
          <div className="card">
            <h3>Skills</h3>
            <div className="tags">
              {resume.skills.map((skill, i) => (
                <span className="tag" key={i}>{skill}</span>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Education</h3>
            {resume.education.map((item, i) => (
              <p key={i}>{item.degree}, {item.institute} {item.duration}</p>
            ))}
          </div>

          <div className="card">
            <h3>Experience</h3>
            {resume.experience.map((item, i) => (
              <div key={i}>
                <p><b>{item.title}</b>, {item.company} {item.duration}</p>
                <ul>
                  {item.highlights.map((line, j) => <li key={j}>{line}</li>)}
                </ul>
              </div>
            ))}
          </div>

          <div className="card">
            <h3>Projects</h3>
            {resume.projects.map((item, i) => (
              <div key={i}>
                <p><b>{item.name}</b> ({item.technologies.join(", ")})</p>
                <p>{item.summary}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}