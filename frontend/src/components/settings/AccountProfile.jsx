import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Card from "../ui/Card";
import ProfileAvatar from "../ui/ProfileAvatar";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const MAX_SIZE_BYTES = 2 * 1024 * 1024;

function EyePasswordInput({ id, placeholder, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className="min-h-11 w-full rounded-lg border border-slate-700/80 bg-surface-900/70 pr-10 pl-3.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-200"
      >
        {visible ? (
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="3" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24M1 1l22 22"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}

export default function AccountProfile() {
  const {
    user,
    saveProfile,
    uploadProfilePicture,
    deleteProfilePicture,
    updatePassword,
  } = useAuth();

  const fileInputRef = useRef(null);
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [removePicture, setRemovePicture] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function resetDraft() {
    setUsername(user?.full_name || "");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setRemovePicture(false);
    setError("");
  }

  function handleOpenEdit() {
    resetDraft();
    setNotice("");
    setEditing(true);
  }

  function handleCancelEdit() {
    resetDraft();
    setEditing(false);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setNotice("");

    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      setError("Only JPG, JPEG, PNG, and WEBP images are allowed.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("Profile picture must be 2 MB or smaller.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemovePicture(false);

    if (!editing) {
      setUsername(user?.full_name || "");
      setEditing(true);
    }
  }

  function handleRemovePicture() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setSelectedFile(null);
    setRemovePicture(true);
    setError("");
  }

  async function handleSaveChanges(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const trimmedName = username.trim();
    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 100) {
      setError("Username must be between 2 and 100 characters.");
      return;
    }

    const wantsPasswordChange = Boolean(
      currentPassword || newPassword || confirmPassword,
    );
    if (wantsPasswordChange) {
      if (!currentPassword) {
        setError("Enter your current password to change your password.");
        return;
      }
      if (newPassword.length < 8) {
        setError("New password must be at least 8 characters.");
        return;
      }
      if (newPassword.length > 72) {
        setError("New password must be at most 72 characters.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("New password and confirm password do not match.");
        return;
      }
      if (newPassword === currentPassword) {
        setError("New password must be different from current password.");
        return;
      }
    }

    setSaving(true);
    try {
      const updates = [];

      if (trimmedName !== (user?.full_name || "")) {
        await saveProfile(trimmedName);
        updates.push("username");
      }

      if (selectedFile) {
        await uploadProfilePicture(selectedFile);
        updates.push("profile picture");
      } else if (removePicture && user?.profile_image) {
        await deleteProfilePicture();
        updates.push("profile picture removed");
      }

      if (wantsPasswordChange) {
        await updatePassword({
          currentPassword,
          newPassword,
          confirmPassword,
        });
        updates.push("password");
      }

      resetDraft();
      setEditing(false);
      setNotice(
        updates.length > 0
          ? "Profile changes saved successfully."
          : "No changes to save.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const displayUser = removePicture ? { ...user, profile_image: null } : user;
  const hasVisiblePhoto = Boolean(
    previewUrl || (!removePicture && user?.profile_image),
  );

  return (
    <Card className="rounded-xl bg-[#0b1220]">
      <h2 className="text-lg font-semibold text-white">Account Profile</h2>

      <div className="mt-5 flex flex-col items-center">
        <div className="relative">
          <ProfileAvatar
            user={displayUser}
            imageSrc={previewUrl}
            className="h-28 w-28 rounded-full border-2 border-brand-400 shadow-[0_0_24px_rgba(34,211,238,0.28)]"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            disabled={saving}
            aria-label="Upload profile picture"
            className="sr-only"
            onChange={handleFileChange}
          />

          <button
            type="button"
            disabled={saving}
            onClick={() => fileInputRef.current?.click()}
            title="Upload profile picture"
            aria-label="Upload profile picture"
            className="absolute right-0 bottom-0 flex h-9 w-9 items-center justify-center rounded-full border border-brand-400/70 bg-[#0b1220] text-brand-400 shadow transition-colors hover:bg-surface-800"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              aria-hidden="true"
            >
              <path d="M4 7h4l2-3h4l2 3h4v12H4z" strokeLinejoin="round" />
              <circle cx="12" cy="13" r="3" />
            </svg>
          </button>
        </div>

        {editing && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs">
            <button
              type="button"
              disabled={saving}
              onClick={() => fileInputRef.current?.click()}
              className="font-medium text-brand-400 hover:underline"
            >
              Upload Picture
            </button>
            {hasVisiblePhoto && (
              <button
                type="button"
                disabled={saving}
                onClick={handleRemovePicture}
                className="font-medium text-red-400 hover:underline"
              >
                Remove Picture
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-1.5">
        <label
          htmlFor="account-email"
          className="text-sm font-medium text-slate-300"
        >
          Email
        </label>
        <input
          id="account-email"
          type="email"
          value={user?.email || ""}
          readOnly
          className="min-h-11 w-full cursor-default rounded-lg border border-slate-700/80 bg-surface-950/70 px-3.5 text-sm text-slate-200 outline-none"
        />
      </div>

      <div className="mt-4">
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2 rounded-lg border-brand-400/70 text-brand-400 hover:bg-brand-400/10"
          onClick={handleOpenEdit}
          disabled={editing}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            aria-hidden="true"
          >
            <path
              d="M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Edit Profile</span>
        </Button>
      </div>

      {notice && (
        <div className="mt-4">
          <Alert type="success">{notice}</Alert>
        </div>
      )}

      {!editing && error && (
        <div className="mt-4">
          <Alert>{error}</Alert>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSaveChanges}
          className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-700/80 bg-surface-950/80 p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Edit Profile</h3>
            <button
              type="button"
              aria-label="Close edit profile"
              disabled={saving}
              onClick={handleCancelEdit}
              className="rounded px-2 text-lg leading-none text-slate-400 hover:text-white"
            >
              &times;
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-name"
              className="text-sm font-medium text-slate-300"
            >
              Username
            </label>
            <input
              id="profile-name"
              type="text"
              value={username}
              maxLength={100}
              onChange={(event) => setUsername(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-slate-700/80 bg-surface-900/70 px-3.5 text-sm text-slate-100 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20"
            />
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-1.5 text-sm font-medium text-slate-300">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-slate-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <span>Change Password</span>
            </div>

            <EyePasswordInput
              id="profile-current-password"
              placeholder="Current Password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
            />

            <EyePasswordInput
              id="profile-new-password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
            />

            <EyePasswordInput
              id="profile-confirm-password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          <Alert>{error}</Alert>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button type="submit" disabled={saving} className="rounded-lg">
              {saving ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={handleCancelEdit}
              className="rounded-lg"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
