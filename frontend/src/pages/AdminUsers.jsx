import { useEffect, useState } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { deleteUserAccount, getUsers, updateUserRole } from "../api/users";
import { useAuth } from "../hooks/useAuth";

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    let ignore = false;
    getUsers()
      .then((data) => {
        if (!ignore) setUsers(data);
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

  async function handleRoleToggle(targetUser) {
    setError("");
    setNotice("");
    const nextRole = targetUser.role === "admin" ? "user" : "admin";
    try {
      const updated = await updateUserRole(targetUser.user_id, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.user_id === updated.user_id ? updated : u)),
      );
      setNotice(`Updated ${updated.full_name} role to ${updated.role}`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteUser(targetUser) {
    setError("");
    setNotice("");
    try {
      await deleteUserAccount(targetUser.user_id);
      setUsers((prev) => prev.filter((u) => u.user_id !== targetUser.user_id));
      setConfirmDeleteId(null);
      setNotice(`Deleted user ${targetUser.full_name}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-xs font-semibold tracking-wider text-brand-400 uppercase">
          Admin Control Panel
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Users Overview
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Registered learners and administrators ({users.length} total)
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>

      <Card className="mt-6 overflow-x-auto bg-surface-900 p-0">
        {loading ? (
          <p className="p-6 text-sm text-slate-400">Loading users...</p>
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {users.map((u) => {
                const isSelf = u.user_id === currentUser?.user_id;
                const isConfirming = confirmDeleteId === u.user_id;
                return (
                  <tr key={u.user_id} className="hover:bg-slate-900/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{u.full_name}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded border px-2 py-0.5 text-xs font-semibold uppercase ${
                          u.role === "admin"
                            ? "border-brand-400/40 bg-brand-400/15 text-brand-400"
                            : "border-slate-700 bg-slate-800 text-slate-300"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          variant="outline"
                          disabled={isSelf}
                          onClick={() => handleRoleToggle(u)}
                        >
                          {isSelf
                            ? "Current Admin"
                            : u.role === "admin"
                              ? "Make User"
                              : "Make Admin"}
                        </Button>

                        {!isSelf &&
                          (isConfirming ? (
                            <>
                              <Button
                                variant="danger"
                                onClick={() => handleDeleteUser(u)}
                              >
                                Confirm
                              </Button>
                              <Button
                                variant="ghost"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="ghost"
                              onClick={() => setConfirmDeleteId(u.user_id)}
                            >
                              Delete
                            </Button>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
