import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { useAuth } from "../hooks/useAuth";

export default function Dashboard() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const recentProjects = [];

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "Coder";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Welcome back, <span className="text-brand-400">{firstName}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Here&apos;s what&apos;s happening with your projects today.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="min-h-11 w-full rounded-xl border border-slate-800 bg-surface-900/90 pr-12 pl-10 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400"
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-slate-700 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              ⌘K
            </span>
          </div>

          <Button as={Link} to="/editor" className="shrink-0 gap-1.5 rounded-xl">
            <span>+</span>
            <span>Create Project</span>
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card className="bg-[#0b1220]">
          <div className="flex items-start justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Total Projects
            </p>
            <span className="h-7 w-7 rounded-lg border border-brand-400/20 bg-brand-400/10" />
          </div>
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold text-white">0</span>
            <span className="text-xs text-slate-400">active workspaces</span>
          </div>
        </Card>

        <Card className="bg-[#0b1220]">
          <div className="flex items-start justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Challenges Completed
            </p>
            <span className="h-7 w-7 rounded-lg border border-emerald-400/20 bg-emerald-400/10" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">0</span>
            <span className="text-xs text-slate-400">/ 0 complete</span>
          </div>
        </Card>

        <Card className="bg-[#0b1220]">
          <div className="flex items-start justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Current Level
            </p>
            <span className="h-7 w-7 rounded-lg border border-amber-400/20 bg-amber-400/10" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-white sm:text-3xl">
              Beginner
            </span>
          </div>
        </Card>
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-brand-400/30 bg-brand-400/10 text-xs text-brand-400">
              &lt;&gt;
            </span>
            <h2 className="text-lg font-semibold text-white">Recent Projects</h2>
          </div>

          <Link
            to="/projects"
            className="text-sm font-medium text-brand-400 hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        {recentProjects.length === 0 && (
          <Card className="mt-4 border-dashed border-slate-800 bg-[#0b1220]/70 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-surface-900 text-brand-400">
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
            <h3 className="mt-4 text-base font-semibold text-white">
              No recent projects yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
              Your recent HTML, CSS, and JavaScript workspaces will show up here
              once you create your first project.
            </p>
            <div className="mt-6 flex justify-center">
              <Button as={Link} to="/editor" className="rounded-xl">
                + Create Project
              </Button>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
