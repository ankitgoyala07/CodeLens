import { useState } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateChallenge } from "../../utils/validators";

export default function ChallengeForm({
  initial,
  title,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    category: initial?.category ?? "",
    difficulty: initial?.difficulty ?? "Easy",
    points: initial?.points ?? 50,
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
    const nextErrors = validateChallenge(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        category: form.category.trim(),
        difficulty: form.difficulty,
        points: Number(form.points),
        description: form.description.trim(),
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="bg-[#0b1220]">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 flex flex-col gap-4"
      >
        <Alert>{serverError}</Alert>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="challenge-title"
            name="title"
            label="Challenge title"
            placeholder="e.g. Debounce & Throttle Hook"
            value={form.title}
            onChange={handleChange}
            error={errors.title}
          />
          <Input
            id="challenge-category"
            name="category"
            label="Category"
            placeholder="e.g. JavaScript, CSS & Layout"
            value={form.category}
            onChange={handleChange}
            error={errors.category}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="challenge-difficulty"
              className="text-sm font-medium text-slate-300"
            >
              Difficulty
            </label>
            <select
              id="challenge-difficulty"
              name="difficulty"
              value={form.difficulty}
              onChange={handleChange}
              className="min-h-11 w-full rounded-lg border border-slate-700/80 bg-surface-950/70 px-3.5 text-sm text-slate-100 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            {errors.difficulty && (
              <p className="text-xs text-red-400">{errors.difficulty}</p>
            )}
          </div>

          <Input
            id="challenge-points"
            name="points"
            type="number"
            min="10"
            max="1000"
            label="Points (XP)"
            value={form.points}
            onChange={handleChange}
            error={errors.points}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="challenge-description"
            className="text-sm font-medium text-slate-300"
          >
            Description
          </label>
          <textarea
            id="challenge-description"
            name="description"
            rows={3}
            placeholder="Describe the challenge task and requirements..."
            value={form.description}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-surface-950/70 px-3.5 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20 ${
              errors.description ? "border-red-500" : "border-slate-700/80"
            }`}
          />
          {errors.description && (
            <p className="text-xs text-red-400">{errors.description}</p>
          )}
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
