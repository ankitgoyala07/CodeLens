import { useState } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateProject } from "../../utils/validators";

export default function ProjectForm({
  initial,
  title,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    project_name: initial?.project_name ?? "",
    description: initial?.description ?? "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateProject(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        project_name: form.project_name.trim(),
        description: form.description.trim(),
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="bg-surface-900">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 flex flex-col gap-4"
      >
        <Alert>{serverError}</Alert>

        <Input
          id="project-name"
          name="project_name"
          label="Project name"
          placeholder="e.g. Portfolio Canvas"
          value={form.project_name}
          onChange={handleChange}
          error={errors.project_name}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="project-description"
            className="text-sm font-medium text-slate-300"
          >
            Description
          </label>
          <textarea
            id="project-description"
            name="description"
            rows={2}
            placeholder="Short summary of what this project does..."
            value={form.description}
            onChange={handleChange}
            className="w-full rounded border border-slate-700/80 bg-surface-950/70 px-3.5 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : submitLabel}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
