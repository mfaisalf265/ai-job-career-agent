import { useEffect, useState } from "react";
import { api } from "../services/api.js";

const STATUSES = ["Saved", "Applied", "Interview", "Rejected", "Selected"];

export default function Tracker() {
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/applications")
      .then(setApplications)
      .catch((err) => setError(err.message));
  }, []);

  async function changeStatus(id, status) {
    try {
      const updated = await api(`/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setApplications((list) => list.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Ye application delete karni hai?")) return;

    try {
      await api(`/applications/${id}`, { method: "DELETE" });
      setApplications((list) => list.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h2>Application Tracker</h2>
      {error && <p className="error">{error}</p>}
      {applications.length === 0 && <p>Abi koi application save nahi</p>}

      {applications.map((item) => (
        <div className="card" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.company}</p>
          <div className="row">
            <select value={item.status} onChange={(e) => changeStatus(item.id, e.target.value)}>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
            {item.apply_link.startsWith("http") && (
              <a href={item.apply_link} target="_blank" rel="noreferrer">Apply link</a>
            )}
            <button className="danger" onClick={() => remove(item.id)}>Delete</button>
          </div>
        </div>
      ))}
    </>
  );
}