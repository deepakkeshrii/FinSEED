"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../app/providers";

const NAV_LINKS = [
  { href: "/academy", label: "Learn" },
  { href: "/explorer", label: "Explore" },
  { href: "/simulator/trading", label: "Trade (practice)" },
  { href: "/simulator/investing", label: "Invest (practice)" },
  { href: "/assessments", label: "Assess" },
  { href: "/journal", label: "Journal" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/challenges", label: "Challenges" },
  { href: "/real-world", label: "Real-world options" },
];

export function NavBar() {
  const { user, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" href="/" style={{ color: "#0f5c4a" }}>
          FinSEED
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="fs-nav"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${open ? "show" : ""}`} id="fs-nav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {NAV_LINKS.map((link) => (
              <li className="nav-item" key={link.href}>
                <Link className="nav-link" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="d-flex align-items-center gap-2">
            {loading ? null : user ? (
              <>
                <span className="text-muted small">{user.displayName}</span>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => void signOut()}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-secondary btn-sm" href="/login">
                  Log in
                </Link>
                <Link className="btn btn-sm" style={{ backgroundColor: "#0f5c4a", color: "white" }} href="/signup">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
