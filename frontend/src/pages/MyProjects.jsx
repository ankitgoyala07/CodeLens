import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

export default function MyProjects() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-400 uppercase">
            Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            My Projects
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage, edit, and organize your HTML, CSS, and JavaScript
            workspaces.
          </p>
        </div>

        <Button as={Link} to="/editor" className="shrink-0">
          + Create Project
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
            className={`rounded border px-3.5 py-2 text-xs font-semibold transition-colors ${
              filter === "all"
                ? "border-brand-400 bg-brand-400/15 text-brand-400"
                : "border-slate-800 bg-surface-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            All Projects (0)
          </button>
          <button
            type="button"
            aria-pressed={filter === "starred"}
            onClick={() => setFilter("starred")}
            className={`rounded border px-3.5 py-2 text-xs font-semibold transition-colors ${
              filter === "starred"
                ? "border-brand-400 bg-brand-400/15 text-brand-400"
                : "border-slate-800 bg-surface-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            Starred Only
          </button>
        </div>

        <input
          aria-label="Filter projects by name"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter projects by name..."
          className="min-h-10 w-full rounded border border-slate-800 bg-surface-900 px-3.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400 sm:w-64"
        />
      </div>

      <Card className="mt-8 border-dashed border-slate-800 bg-surface-900/70 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded border border-slate-800 bg-surface-900 text-brand-400">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 className="mt-4 text-base font-semibold text-white">
          No saved projects yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
          Your saved HTML, CSS and JavaScript projects will appear here.
        </p>
        <div className="mt-6 flex justify-center">
          <Button as={Link} to="/challenges" variant="outline">
            Browse Challenges
          </Button>
        </div>
      </Card>
    </div>
  );
}
