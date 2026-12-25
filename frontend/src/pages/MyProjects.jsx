import { useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ProjectCard from "../components/projects/ProjectCard";
import ProjectForm from "../components/projects/ProjectForm";
import { useDebounce } from "../hooks/useDebounce";
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../api/projects";

export default function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [starredOnly, setStarredOnly] = useState(false);
  const [editing, setEditing] = useState(null);
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    let ignore = false;
    getProjects({ search: debouncedSearch.trim(), starred: starredOnly })
      .then((data) => {
        if (ignore) return;
        setProjects(data);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, starredOnly]);

  function openForm(project = {}) {
    setNotice("");
    setError("");
    setEditing(project);
  }

  async function handleCreate(data) {
    const created = await createProject(data);
    setProjects((prev) => [created, ...prev]);
    setEditing(null);
    setNotice("Project created");
  }

  async function handleUpdate(data) {
    const updated = await updateProject(editing.project_id, data);
    setProjects((prev) =>
      prev.map((p) => (p.project_id === updated.project_id ? updated : p)),
    );
    setEditing(null);
    setNotice("Project updated");
  }

  async function handleDelete(project) {
    setNotice("");
    setError("");
    try {
      await deleteProject(project.project_id);
      setProjects((prev) =>
        prev.filter((p) => p.project_id !== project.project_id),
      );
      setNotice("Project deleted");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleStar(project) {
    setNotice("");
    setError("");
    try {
      const updated = await updateProject(project.project_id, {
        is_starred: !project.is_starred,
      });
      setProjects((prev) =>
        prev.map((p) => (p.project_id === updated.project_id ? updated : p)),
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const isEditingExisting = Boolean(editing && editing.project_id);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-400 uppercase">
            Workspaces
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            My Projects
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Create, edit, upload project assets, and manage your saved coding
            projects.
          </p>
        </div>

        <Button onClick={() => openForm()} className="shrink-0">
          + Create Project
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>

        {editing && (
          <ProjectForm
            key={editing.project_id ?? "new"}
            initial={isEditingExisting ? editing : null}
            title={isEditingExisting ? "Edit project" : "Create new project"}
            submitLabel={isEditingExisting ? "Save changes" : "Create project"}
            onSubmit={isEditingExisting ? handleUpdate : handleCreate}
            onCancel={() => setEditing(null)}
          />
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStarredOnly(false)}
              className={`rounded border px-3.5 py-2 text-xs font-semibold transition-colors ${
                !starredOnly
                  ? "border-brand-400 bg-brand-400/15 text-brand-400"
                  : "border-slate-800 bg-surface-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              All Projects ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setStarredOnly(true)}
              className={`rounded border px-3.5 py-2 text-xs font-semibold transition-colors ${
                starredOnly
                  ? "border-brand-400 bg-brand-400/15 text-brand-400"
                  : "border-slate-800 bg-surface-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              Starred Only
            </button>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects by name..."
            className="min-h-10 w-full rounded border border-slate-800 bg-surface-900 px-3.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400 sm:w-64"
          />
        </div>
      </div>

      <div className="mt-6">
        {loading && (
          <p className="text-sm text-slate-400">Loading projects...</p>
        )}

        {!loading && projects.length === 0 && (
          <Card className="border-dashed border-slate-800 bg-surface-900/70 py-14 text-center">
            <h2 className="text-base font-semibold text-white">
              No saved projects yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
              Create your first HTML, CSS, and JavaScript project to save your
              code and attach project files.
            </p>
            <div className="mt-6 flex justify-center">
              <Button onClick={() => openForm()}>+ Create Project</Button>
            </div>
          </Card>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.project_id}
              project={project}
              onEdit={openForm}
              onDelete={handleDelete}
              onToggleStar={handleToggleStar}
              onError={setError}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
