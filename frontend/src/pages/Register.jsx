import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
    picture: null,
  });
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  function handlePictureChange(e) {
    const file = e.target.files?.[0] || null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(file ? URL.createObjectURL(file) : "");
    setForm((prev) => ({ ...prev, picture: file }));
    if (errors.picture) {
      setErrors((prev) => ({ ...prev, picture: "" }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        full_name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        picture: form.picture,
      });
      navigate("/login", { state: { registered: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create an account"
      subtitle="Start coding in seconds"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-400 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-picture"
            className="text-sm font-medium text-slate-300"
          >
            Profile picture <span className="text-red-400">*</span>
          </label>
          <div className="flex items-center gap-3 rounded border border-slate-700/80 bg-surface-950/70 p-2.5">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected profile preview"
                className="h-12 w-12 shrink-0 rounded-full border border-slate-700 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-surface-900 text-xs text-slate-400">
                Photo
              </div>
            )}
            <div className="min-w-0 flex-1">
              <input
                id="register-picture"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handlePictureChange}
                className="block w-full text-xs text-slate-300 file:mr-3 file:rounded file:border file:border-slate-700 file:bg-surface-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-200 hover:file:border-brand-400"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Required for learners (JPG, PNG, or WEBP, max 2 MB)
              </p>
            </div>
          </div>
          {errors.picture && (
            <p className="text-xs text-red-400">{errors.picture}</p>
          )}
        </div>

        <Input
          id="name"
          name="name"
          label="Full name"
          placeholder="Ankit Goyala"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@domain.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="At least 8 characters"
          hint="Must contain at least 8 characters"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-2.5 text-sm text-slate-400">
            <input
              type="checkbox"
              name="acceptTerms"
              checked={form.acceptTerms}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-surface-950 accent-brand-400"
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" className="font-medium text-brand-400 hover:underline">
                Terms &amp; Conditions
              </Link>
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="text-xs text-red-400">{errors.acceptTerms}</p>
          )}
        </div>

        <Button type="submit" disabled={submitting} className="mt-1 w-full">
          {submitting ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </AuthCard>
  );
}
