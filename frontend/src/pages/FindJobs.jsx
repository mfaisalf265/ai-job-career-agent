import { useState } from "react";
import { api } from "../services/api.js";

export default function FindJobs() {
  const [title, setTitle] = useState("python developer");
  const [location, setLocation] = useState("Pakistan");
  const [remote, setRemote] = useState(false);
  const [internship, setInternship] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [saved, setSaved] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function search() {
    const params = new URLSearchParams({ title, location, remote, internship });
    setLoading(true);
    setMessage("");

    try {
      const data = await api(`/jobs/search?${params}`);
      setJobs(data.jobs);
      setSaved([]);
      if (data.count === 0) setMessage("Koi job nahi mili");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function save(job) {
    try {
      await api("/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: job.title || "Untitled",
          company: job.company || "Unknown",
          apply_link: job.apply_link || "",
        }),
      });
      setSaved((ids) => [...ids, job.job_id]);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <>
      <h2>Find Jobs</h2>

      <div className="card row">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Job title" />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" />
        <label>
          <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} /> Remote
        </label>
        <label>
          <input type="checkbox" checked={internship} onChange={(e) => setInternship(e.target.checked)} /> Internship
        </label>
        <button onClick={search} disabled={!title || loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>
      {message && <p className="error">{message}</p>}

      {jobs.map((job) => (
        <div className="card" key={job.job_id}>
          <h3>{job.title}</h3>
          <p>{job.company} | {job.location}</p>
          <details>
            <summary>Description</summary>
            <p className="description">{job.description}</p>
          </details>
          <div className="row">
            {job.apply_link?.startsWith("http") && (
              <a href={job.apply_link} target="_blank" rel="noreferrer">Apply link</a>
            )}
            <button onClick={() => save(job)} disabled={saved.includes(job.job_id)}>
              {saved.includes(job.job_id) ? "Saved" : "Save to Tracker"}
            </button>
          </div>
        </div>
      ))}
    </>
  );
}