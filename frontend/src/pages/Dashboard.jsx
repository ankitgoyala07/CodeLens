import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { useAuth } from "../hooks/useAuth";
import { getProjects } from "../api/projects";
import { getSubmissions } from "../api/submissions";
import { getChallenges } from "../api/challenges";
import AdminDashboard from "./AdminDashboard";

export default function Dashboard() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <UserDashboard />;
}

function UserDashboard() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState([]);
  const [solvedCount, setSolvedCount] = useState(0);
  const [challengeTotal, setChallengeTotal] = useState(0);

  useEffect(() => {
    let ignore = false;
    getProjects()
      .then((data) => {
        if (!ignore) setProjects(data);
      })
      .catch(() => {});

    getSubmissions()
      .then((data) => {
        if (ignore) return;
        const uniqueSolved = new Set(
          data.filter((s) => s.status === "passed").map((s) => s.challenge_id),
        );
        setSolvedCount(uniqueSolved.size);
      })
      .catch(() => {});

    getChallenges()
      .then((data) => {
        if (!ignore) setChallengeTotal(data.length);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  const filteredProjects = projects
    .filter((p) =>
      p.project_name.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .slice(0, 3);

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "Coder";
  const levelLabel =
    solvedCount >= 5 ? "Senior" : solvedCount >= 2 ? "Intermediate" : "Beginner";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Welcome back, <span className="text-brand-400">{firstName}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Your projects and practice progress.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            aria-label="Search projects"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="min-h-11 w-full rounded border border-slate-800 bg-surface-900 px-3.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400 sm:w-64"
          />

          <Button as={Link} to="/editor" className="shrink-0 gap-1.5 rounded">
            <span>+ Create Project</span>
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card className="bg-surface-900">
          <p className="text-sm font-medium text-slate-400">Total Projects</p>
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold text-white">
              {projects.length}
            </span>
            <span className="text-xs text-slate-400">active workspaces</span>
          </div>
        </Card>

        <Card className="bg-surface-900">
          <p className="text-sm font-medium text-slate-400">
            Challenges Completed
          </p>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{solvedCount}</span>
            <span className="text-xs text-slate-400">
              / {challengeTotal} complete
            </span>
          </div>
        </Card>

        <Card className="bg-surface-900">
          <p className="text-sm font-medium text-slate-400">Current Level</p>
          <div className="mt-4">
            <span className="text-2xl font-bold text-white sm:text-3xl">
              {levelLabel}
            </span>
          </div>
        </Card>
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Projects</h2>
          <Link
            to="/projects"
            className="text-sm font-medium text-brand-400 hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        {filteredProjects.length === 0 ? (
          <Card className="mt-4 border-dashed border-slate-800 bg-surface-900/70 py-14 text-center">
            <h3 className="text-base font-semibold text-white">
              No recent projects yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
              Your recent HTML, CSS, and JavaScript workspaces will show up here
              once you create your first project.
            </p>
            <div className="mt-6 flex justify-center">
              <Button as={Link} to="/editor" className="rounded">
                + Create Project
              </Button>
            </div>
          </Card>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <Card
                key={project.project_id}
                className="flex flex-col justify-between bg-surface-900"
              >
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {project.project_name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    {project.description || "HTML, CSS & JavaScript workspace"}
                  </p>
                </div>
                <div className="mt-5">
                  <Button
                    as={Link}
                    to={`/editor?projectId=${project.project_id}`}
                    variant="outline"
                    className="w-full"
                  >
                    Open Editor
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
