import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../ui/Card";
import Button from "../ui/Button";
import {
  deleteProjectFile,
  listProjectFiles,
  uploadProjectFile,
} from "../../api/projects";
import { apiUrl } from "../../utils/urls";

export default function ProjectCard({
  project,
  onEdit,
  onDelete,
  onToggleStar,
  onError,
}) {
  const [confirming, setConfirming] = useState(false);
  const [showFiles, setShowFiles] = useState(false);
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  async function handleToggleFiles() {
    const next = !showFiles;
    setShowFiles(next);
    if (!next) return;

    setLoadingFiles(true);
    try {
      const data = await listProjectFiles(project.project_id);
      setFiles(data);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setLoadingFiles(false);
    }
  }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    onError?.("");
    try {
      const data = await uploadProjectFile(project.project_id, file);
      setFiles((prev) => [data.file, ...prev]);
      setShowFiles(true);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteFile(fileId) {
    onError?.("");
    try {
      await deleteProjectFile(project.project_id, fileId);
      setFiles((prev) => prev.filter((f) => f.upload_id !== fileId));
    } catch (err) {
      onError?.(err.message);
    }
  }

  return (
    <Card className="flex flex-col justify-between bg-surface-900">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold text-white">
            {project.project_name}
          </h3>
          <button
            type="button"
            onClick={() => onToggleStar(project)}
            aria-label={project.is_starred ? "Unstar project" : "Star project"}
            className={`rounded border px-2 py-0.5 text-xs font-medium ${
              project.is_starred
                ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                : "border-slate-700 text-slate-400 hover:text-slate-200"
            }`}
          >
            {project.is_starred ? "Starred" : "Star"}
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          {project.description || "HTML, CSS & JavaScript workspace"}
        </p>
        <p className="mt-3 text-xs text-slate-500">
          Updated {new Date(project.updated_at).toLocaleDateString()}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-slate-800 pt-4">
        <div className="flex flex-wrap gap-2">
          <Button
            as={Link}
            to={`/editor?projectId=${project.project_id}`}
            className="flex-1"
          >
            Open in Editor
          </Button>
          <Button variant="outline" onClick={handleToggleFiles}>
            {showFiles ? "Hide Files" : "Files"}
          </Button>
        </div>

        {showFiles && (
          <div className="rounded border border-slate-800 bg-surface-950 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-300">
                Attached Assets (JPG, PNG, WEBP, PDF)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                className="sr-only"
                onChange={handleFileSelect}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-brand-400 hover:underline"
              >
                {uploading ? "Uploading..." : "+ Upload File"}
              </button>
            </div>

            {loadingFiles ? (
              <p className="mt-2 text-xs text-slate-400">Loading files...</p>
            ) : files.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No files uploaded to this project yet.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-1.5">
                {files.map((f) => (
                  <li
                    key={f.upload_id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <a
                      href={apiUrl(
                        `/projects/${project.project_id}/files/${f.upload_id}/download`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate text-slate-300 hover:text-brand-400 hover:underline"
                    >
                      {f.file_name}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(f.upload_id)}
                      className="shrink-0 text-red-400 hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {confirming ? (
            <>
              <Button variant="danger" onClick={() => onDelete(project)}>
                Yes, delete
              </Button>
              <Button variant="outline" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => onEdit(project)}>
                Edit
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(true)}>
                Delete
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
