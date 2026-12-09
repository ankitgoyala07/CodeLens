import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { validateRegister } from "../utils/validators";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          full_name: form.name,
          email: form.email,
          password: form.password,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus({
          type: "error",
          message: data.message || "Unable to create account",
        });
        return;
      }
      setStatus({
        type: "success",
        message: "Account created! Redirecting to sign in...",
      });
      setTimeout(() => navigate("/login"), 900);
    } catch {
      setStatus({
        type: "error",
        message: "Could not reach the server. Please try again.",
      });
    } finally {
      setLoading(false);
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
        <Alert type={status.type}>{status.message}</Alert>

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

        <Button type="submit" disabled={loading} className="mt-1 w-full">
          {loading ? "Creating account..." : "Create Account →"}
        </Button>
      </form>
    </AuthCard>
  );
}
