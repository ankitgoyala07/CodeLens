import { useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import {
  deleteSubmission,
  getSubmissions,
  updateSubmission,
} from "../api/submissions";

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let ignore = false;
    getSubmissions("all")
      .then((data) => {
        if (!ignore) setSubmissions(data);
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
  }, []);

  async function handleToggleStatus(item) {
    setError("");
    setNotice("");
    const nextStatus = item.status === "passed" ? "in_progress" : "passed";
    const nextScore = nextStatus === "passed" ? 100 : 50;
    try {
      const updated = await updateSubmission(item.submission_id, {
        status: nextStatus,
        score: nextScore,
      });
      setSubmissions((prev) =>
        prev.map((s) =>
          s.submission_id === updated.submission_id
            ? { ...s, status: updated.status, score: updated.score }
            : s,
        ),
      );
      setNotice("Submission status updated.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError("");
    setNotice("");
    try {
      await deleteSubmission(id);
      setSubmissions((prev) => prev.filter((s) => s.submission_id !== id));
      if (selected?.submission_id === id) setSelected(null);
      setNotice("Submission deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = submissions.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.full_name?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.challenge_title?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-400">Administration</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            User Submissions
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Review learner challenge submissions and scores ({filtered.length}{" "}
            shown).
          </p>
        </div>

        <input
          type="search"
          aria-label="Search submissions"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search user or challenge..."
          className="min-h-10 w-full rounded border border-slate-800 bg-surface-900 px-3.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400 sm:w-64"
        />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>

      {selected && (
        <Card className="mt-4 bg-surface-900">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                {selected.challenge_title} — {selected.full_name}
              </h2>
              <p className="text-xs text-slate-400">{selected.email}</p>
            </div>
            <Button variant="outline" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
          <pre className="mt-4 max-h-72 overflow-auto rounded border border-slate-800 bg-surface-950 p-4 font-mono text-xs text-slate-200">
            <code>{selected.submitted_code}</code>
          </pre>
        </Card>
      )}

      <Card className="mt-6 overflow-x-auto bg-surface-900 p-0">
        {loading ? (
          <p className="p-6 text-sm text-slate-400">Loading submissions...</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-slate-400">No submissions found.</p>
        ) : (
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Challenge</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Score</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((s) => (
                <tr key={s.submission_id} className="hover:bg-slate-900/40">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-white">{s.full_name}</p>
                    <p className="text-xs text-slate-400">{s.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-slate-200">{s.challenge_title}</p>
                    <p className="text-xs text-slate-400">{s.difficulty}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded border px-2 py-0.5 text-xs font-semibold uppercase ${
                        s.status === "passed"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-200">{s.score}%</td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setSelected(s)}
                      >
                        View Code
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleToggleStatus(s)}
                      >
                        {s.status === "passed" ? "Mark In Progress" : "Mark Passed"}
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => handleDelete(s.submission_id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
