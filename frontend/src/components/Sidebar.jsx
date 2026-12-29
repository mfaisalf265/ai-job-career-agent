import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/resume", label: "Resume" },
  { to: "/jobs", label: "Find Jobs" },
  { to: "/match", label: "Job Match" },
  { to: "/tracker", label: "Tracker" },
  { to: "/chat", label: "Career Chat" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h1>Career Agent</h1>
      <nav>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}