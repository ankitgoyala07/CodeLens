import { useState } from "react";
import { Link } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";

const links = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
  { label: "Terms", to: "/terms" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-surface-950/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-bold text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand-400/30 bg-surface-900">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-brand-400" fill="none">
              <path
                d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
          </span>
          <span>CodeLens</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) =>
            link.to ? (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-brand-400"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-brand-400"
              >
                {link.label}
              </a>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button as={Link} to="/login" variant="ghost">
            Sign in
          </Button>
          <Button as={Link} to="/register">
            Get started
          </Button>
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-4 text-sm font-semibold text-slate-200 hover:bg-slate-800 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-800 bg-surface-950 md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) =>
              link.to ? (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base text-slate-200 hover:bg-slate-800"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base text-slate-200 hover:bg-slate-800"
                >
                  {link.label}
                </a>
              ),
            )}
            <div className="mt-2 flex flex-col gap-2">
              <Button
                as={Link}
                to="/login"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Sign in
              </Button>
              <Button as={Link} to="/register" onClick={() => setOpen(false)}>
                Get started
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
