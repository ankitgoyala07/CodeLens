import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUsers } from "../api/users";
import { getChallenges } from "../api/challenges";
import { getSubmissions } from "../api/submissions";
import Card from "../components/ui/Card";

export default function AdminDashboard() {
  const [users, setUsers] = useState({ count: null, error: false });
  const [challenges, setChallenges] = useState({ count: null, error: false });
  const [submissions, setSubmissions] = useState({ count: null, error: false });

  useEffect(() => {
    let ignore = false;

    getUsers()
      .then((data) => {
        if (!ignore) setUsers({ count: data.length, error: false });
      })
      .catch(() => {
        if (!ignore) setUsers({ count: null, error: true });
      });

    getChallenges()
      .then((data) => {
        if (!ignore) setChallenges({ count: data.length, error: false });
      })
      .catch(() => {
        if (!ignore) setChallenges({ count: null, error: true });
      });

    getSubmissions("all")
      .then((data) => {
        if (!ignore) setSubmissions({ count: data.length, error: false });
      })
      .catch(() => {
        if (!ignore) setSubmissions({ count: null, error: true });
      });

    return () => {
      ignore = true;
    };
  }, []);

  const metrics = [
    { label: "Total users", value: users, to: "/admin/users", link: "Manage users" },
    { label: "Total challenges", value: challenges, to: "/challenges", link: "Manage challenges" },
    { label: "User submissions", value: submissions, to: "/admin/submissions", link: "Review submissions" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <header>
        <p className="text-sm font-medium text-brand-400">Administration</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Admin dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">
          Overview of CodeLens users, coding challenges, and learner submissions.
        </p>
      </header>

      <section aria-label="Platform totals" className="mt-8 grid gap-4 sm:grid-cols-3">
        {metrics.map(({ label, value, to, link }) => (
          <Card key={label}>
            <h2 className="text-sm font-medium text-slate-400">{label}</h2>
            <p className="mt-3 text-3xl font-bold text-white" aria-live="polite">
              {value.error ? "Unavailable" : value.count ?? "Loading…"}
            </p>
            {value.error && (
              <p className="mt-2 text-sm text-red-300">Could not load this total.</p>
            )}
            <Link to={to} className="mt-5 inline-block text-sm font-medium text-brand-400 hover:underline">
              {link} &rarr;
            </Link>
          </Card>
        ))}
      </section>
    </div>
  );
}
