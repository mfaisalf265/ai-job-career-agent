import { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/applications")
      .then(setApplications)
      .catch((err) => setError(err.message));

    api("/resume/latest")
      .then(setResume)
      .catch(() => setResume(null));
  }, []);

  const count = (status) => applications.filter((item) => item.status === status).length;

  const cards = [
    { label: "Tracked Jobs", value: applications.length },
    { label: "Applied", value: count("Applied") },
    { label: "Interviews", value: count("Interview") },
    { label: "Selected", value: count("Selected") },
  ];

  return (
    <>
      <h2>Dashboard</h2>
      {error && <p className="error">{error}</p>}

      <div className="cards">
        {cards.map((card) => (
          <div className="card" key={card.label}>
            <p>{card.label}</p>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>

      <div className="card">
        <p>Saved CV</p>
        {resume ? (
          <span>{resume.filename} ({resume.skills.length} skills)</span>
        ) : (
          <span>Abi koi CV save nahi</span>
        )}
      </div>
    </>
  );
}