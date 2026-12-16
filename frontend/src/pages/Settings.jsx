import { useState } from "react";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";

export default function Settings() {
  const { user } = useAuth();
  const [fontFamily, setFontFamily] = useState("JetBrains Mono");
  const [fontSize, setFontSize] = useState("14px");
  const [tabSize, setTabSize] = useState("2 Spaces");
  const [formatOnSave, setFormatOnSave] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [theme, setTheme] = useState("Dark Modern");
  const [savedMessage, setSavedMessage] = useState("");

  function handleReset() {
    setFontFamily("JetBrains Mono");
    setFontSize("14px");
    setTabSize("2 Spaces");
    setFormatOnSave(true);
    setAutoSave(true);
    setTheme("Dark Modern");
    setSavedMessage("Preferences reset to defaults.");
  }

  function handleSave() {
    setSavedMessage("Workspace preferences saved locally.");
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-400 uppercase">
            Preferences / Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage your editor appearance, code preferences, and account
            details.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset Defaults
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </div>

      {savedMessage && (
        <div className="mt-5">
          <Alert type="success">{savedMessage}</Alert>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card className="bg-[#0b1220]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Editor &amp; Code Preferences
                </h2>
                <p className="text-xs text-slate-400">
                  Configure typography, indentation, and formatting triggers.
                </p>
              </div>
              <span className="rounded border border-brand-400/30 bg-brand-400/10 px-2.5 py-0.5 text-xs font-semibold text-brand-400">
                Active Profile
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-white">Font Family</p>
                  <p className="text-xs text-slate-400">
                    Primary monospace typeface in code buffers
                  </p>
                </div>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="min-h-10 rounded-lg border border-slate-700 bg-surface-950 px-3 text-sm text-slate-100 outline-none focus:border-brand-400"
                >
                  <option value="JetBrains Mono">JetBrains Mono</option>
                  <option value="Fira Code">Fira Code</option>
                  <option value="Source Code Pro">Source Code Pro</option>
                </select>
              </div>

              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-white">Font Size</p>
                  <p className="text-xs text-slate-400">
                    Adjust optical balance for code lines
                  </p>
                </div>
                <div className="flex gap-2">
                  {["13px", "14px", "16px"].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setFontSize(size)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        fontSize === size
                          ? "border-brand-400 bg-brand-400/15 text-brand-400"
                          : "border-slate-700 bg-surface-950 text-slate-400"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-white">
                    Tab Indentation
                  </p>
                  <p className="text-xs text-slate-400">
                    Spaces rendered per tab stop
                  </p>
                </div>
                <div className="flex gap-2">
                  {["2 Spaces", "4 Spaces"].map((spaces) => (
                    <button
                      key={spaces}
                      type="button"
                      onClick={() => setTabSize(spaces)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        tabSize === spaces
                          ? "border-brand-400 bg-brand-400/15 text-brand-400"
                          : "border-slate-700 bg-surface-950 text-slate-400"
                      }`}
                    >
                      {spaces}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between gap-4 border-t border-slate-800 pt-4">
                <div>
                  <p className="text-sm font-medium text-white">
                    Format on Save
                  </p>
                  <p className="text-xs text-slate-400">
                    Automatically format HTML, CSS, and JS buffers
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={formatOnSave}
                  onChange={(e) => setFormatOnSave(e.target.checked)}
                  className="h-4 w-4 accent-brand-400"
                />
              </label>

              <label className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">Auto Save</p>
                  <p className="text-xs text-slate-400">
                    Save dirty buffers after short pauses
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={autoSave}
                  onChange={(e) => setAutoSave(e.target.checked)}
                  className="h-4 w-4 accent-brand-400"
                />
              </label>
            </div>
          </Card>

          <Card className="bg-[#0b1220]">
            <h2 className="text-base font-semibold text-white">
              Appearance &amp; Theme
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Select the interface palette for your workspace.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {["Dark Modern", "Midnight", "High Contrast"].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTheme(option)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    theme === option
                      ? "border-brand-400 bg-brand-400/10"
                      : "border-slate-800 bg-surface-950/70 hover:border-slate-700"
                  }`}
                >
                  <p className="text-sm font-semibold text-white">{option}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {theme === option ? "Active selection" : "Click to preview"}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="bg-[#0b1220]">
            <h2 className="text-base font-semibold text-white">
              Account Profile
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Signed-in CodeLens account details.
            </p>

            <div className="mt-5 rounded-xl border border-slate-800 bg-surface-950/70 p-4">
              <p className="text-sm font-semibold text-white">
                {user?.full_name}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">{user?.email}</p>
              <span className="mt-3 inline-block rounded border border-brand-400/30 bg-brand-400/10 px-2 py-0.5 text-[11px] font-semibold text-brand-400 uppercase">
                Role: {user?.role}
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
