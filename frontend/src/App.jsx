import { Route, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import CareerChat from "./pages/CareerChat.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import FindJobs from "./pages/FindJobs.jsx";
import JobMatch from "./pages/JobMatch.jsx";
import Resume from "./pages/Resume.jsx";
import Tracker from "./pages/Tracker.jsx";

export default function App() {
  return (
    <div className="layout">
      <Sidebar />
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/jobs" element={<FindJobs />} />
          <Route path="/match" element={<JobMatch />} />
          <Route path="/tracker" element={<Tracker />} />
          <Route path="/chat" element={<CareerChat />} />
          <Route path="*" element={<h2>Page nahi mila</h2>} />
        </Routes>
      </main>
    </div>
  );
}