import { useRef, useState } from "react";
import CodePane from "./CodePane";
import EditorIcon from "./EditorIcon";
import ProjectTerminal from "./ProjectTerminal";
import "./editor.css";

const consoleTabs = [
  { id: "console", label: "Console", icon: "terminal" },
  { id: "output", label: "Output", icon: "clock" },
  { id: "errors", label: "Errors", icon: "warning" },
  { id: "terminal", label: "Terminal", icon: "terminal" },
];

export default function EditorWorkspace({
  activeTab, setActiveTab, code, onCodeChange, projectName, setProjectName,
  projects, projectId, onOpenProject, onRun, onSave, onSubmit, challenges,
  selectedChallengeId, setSelectedChallengeId, srcDoc, logs, onClear, saving,
  alerts,
  files, onFileChange, onFilesReplace, gitKey, gitAuthor,
}) {
  const [expanded, setExpanded] = useState("");
  const [consoleTab, setConsoleTab] = useState("console");
  const [runs, setRuns] = useState(0);
  const [showInfo, setShowInfo] = useState(true);
  const [codeShare, setCodeShare] = useState(65);
  const [resizing, setResizing] = useState(false);
  const [paneHeight, setPaneHeight] = useState(null);
  const [heightResizing, setHeightResizing] = useState(false);
  const terminalRef = useRef(null);
  const projectMenu = useRef(null);
  const splitRef = useRef(null);
  const heightDrag = useRef(null);
  const errors = logs.filter((entry) => entry.level === "error");

  function run() {
    setRuns((count) => count + 1);
    setShowInfo(true);
    setConsoleTab("console");
    onRun();
  }

  function chooseProject(id) {
    onOpenProject(id);
    if (projectMenu.current) projectMenu.current.open = false;
  }

  function resizeTo(value) {
    setCodeShare(Math.max(25, Math.min(75, Math.round(value))));
  }

  function handleResizeMove(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !splitRef.current) return;
    const bounds = splitRef.current.getBoundingClientRect();
    resizeTo(((event.clientX - bounds.left) / bounds.width) * 100);
  }

  function handleResizeKey(event) {
    const values = { ArrowLeft: codeShare - 2, ArrowRight: codeShare + 2, Home: 25, End: 75 };
    if (!(event.key in values)) return;
    event.preventDefault();
    resizeTo(values[event.key]);
  }

  function resizeHeight(height) {
    const bounds = splitRef.current?.getBoundingClientRect();
    const workspace = splitRef.current?.parentElement?.getBoundingClientRect();
    const maxHeight = Math.max(140, (workspace?.bottom ?? window.innerHeight) - (bounds?.top ?? 0) - 96);
    setPaneHeight(Math.round(Math.max(140, Math.min(maxHeight, height))));
  }

  function handleHeightKey(event) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const height = splitRef.current?.getBoundingClientRect().height ?? 350;
    resizeHeight(height + (event.key === "ArrowDown" ? 24 : -24));
  }

  return (
    <div className="editor-workspace">
      <div className="editor-toolbar">
        <div className="toolbar-actions">
          <details ref={projectMenu} className="project-menu">
            <summary className="editor-button project-trigger">
              <EditorIcon name="folder" />
              <span>{projectName}</span>
              <EditorIcon name="down" />
            </summary>
            <div className="project-menu-content">
              <label htmlFor="editor-project-name">Project name</label>
              <input id="editor-project-name" value={projectName} maxLength={100} onChange={(event) => setProjectName(event.target.value)} />
              <button type="button" onClick={() => chooseProject("")}>New project</button>
              {projects.map((project) => (
                <button key={project.project_id} type="button" onClick={() => chooseProject(project.project_id)}
                  aria-current={String(project.project_id) === String(projectId) ? "true" : undefined}>
                  {project.project_name}
                </button>
              ))}
            </div>
          </details>
          <button type="button" className="editor-button run-button" onClick={run}>
            Run Code <EditorIcon name="play" />
          </button>
          <button type="button" className="editor-button" onClick={onSave} disabled={saving}>
            <EditorIcon name="save" /> {saving ? "Saving…" : "Save Project"}
          </button>
        </div>
        <div className="toolbar-actions challenge-actions">
          <select aria-label="Select challenge" value={selectedChallengeId} onChange={(event) => setSelectedChallengeId(event.target.value)} className="editor-select">
            <option value="">Select challenge</option>
            {challenges.map((challenge) => (
              <option key={challenge.challenge_id} value={challenge.challenge_id}>
                {challenge.title} ({challenge.difficulty})
              </option>
            ))}
          </select>
          <button type="button" className="editor-button" onClick={onSubmit} disabled={saving}>
            <EditorIcon name="send" /> Submit Solution
          </button>
        </div>
      </div>

      <div className="editor-alerts">{alerts}</div>

      <div ref={splitRef} className={`editor-split ${resizing ? "is-resizing" : ""} ${heightResizing ? "height-resizing" : ""}`}
        style={{ "--code-fr": `${codeShare}fr`, "--preview-fr": `${100 - codeShare}fr`, ...(paneHeight ? { "--pane-height": `${paneHeight}px` } : {}) }}>
        <CodePane activeTab={activeTab} setActiveTab={setActiveTab} code={code} onCodeChange={onCodeChange}
          expanded={expanded === "code"} onExpand={() => setExpanded(expanded === "code" ? "" : "code")} />
        <div className="editor-divider" role="separator" tabIndex={0} aria-label="Resize code and preview panes"
          aria-orientation="vertical" aria-valuemin={25} aria-valuemax={75} aria-valuenow={codeShare}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            setResizing(true);
          }}
          onPointerMove={handleResizeMove}
          onLostPointerCapture={() => setResizing(false)}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
          }}
          onPointerCancel={() => setResizing(false)}
          onKeyDown={handleResizeKey} />
        <section className={`editor-panel preview-panel ${expanded === "preview" ? "panel-expanded" : ""}`} aria-label="Live preview">
          <div className="editor-panel-head preview-head">
            <h2><span className="preview-dot" /> Live Preview</h2>
            <div className="preview-actions">
              <button type="button" className="editor-icon-button" onClick={run} aria-label="Refresh preview" title="Refresh preview">
                <EditorIcon name="refresh" />
              </button>
              <button type="button" className="editor-icon-button" onClick={() => setExpanded(expanded === "preview" ? "" : "preview")}
                aria-label={expanded === "preview" ? "Exit expanded preview" : "Expand preview"} title="Toggle expanded preview">
                <EditorIcon name={expanded === "preview" ? "shrink" : "expand"} />
              </button>
            </div>
          </div>
          <iframe key={runs} title="CodeLens live preview" sandbox="allow-scripts" srcDoc={srcDoc} className="preview-frame" />
        </section>
      </div>

      <div className={`terminal-divider ${heightResizing ? "is-active" : ""}`} role="separator" tabIndex={0}
        aria-label="Resize editor and terminal" aria-orientation="horizontal" aria-valuemin={140}
        aria-valuenow={paneHeight ?? 350} aria-valuemax={Math.max(paneHeight ?? 350, 720, typeof window === "undefined" ? 720 : window.innerHeight)}
        onPointerDown={(event) => {
          if (event.button !== 0 || !splitRef.current) return;
          event.preventDefault();
          heightDrag.current = {
            y: event.clientY,
            height: splitRef.current.getBoundingClientRect().height,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
          setHeightResizing(true);
        }}
        onPointerMove={(event) => {
          if (heightDrag.current && event.currentTarget.hasPointerCapture(event.pointerId)) {
            resizeHeight(heightDrag.current.height + event.clientY - heightDrag.current.y);
          }
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onLostPointerCapture={() => { heightDrag.current = null; setHeightResizing(false); }}
        onPointerCancel={() => { heightDrag.current = null; setHeightResizing(false); }}
        onKeyDown={handleHeightKey} />

      <section className="editor-panel console-panel" aria-label="Editor console">
        <div className="editor-panel-head console-head">
          <div className="console-tabs" role="tablist" aria-label="Console views">
            {consoleTabs.map((tab) => (
              <button key={tab.id} type="button" role="tab" aria-selected={consoleTab === tab.id}
                className={`console-tab ${consoleTab === tab.id ? "selected" : ""}`} onClick={() => setConsoleTab(tab.id)}>
                <EditorIcon name={tab.icon} /> {tab.label}{tab.id === "errors" ? ` (${errors.length})` : ""}
              </button>
            ))}
          </div>
          <button className="editor-button clear-button" type="button" onClick={() => {
            if (consoleTab === "terminal") terminalRef.current?.clear();
            else { onClear(); setShowInfo(false); }
          }}><EditorIcon name="trash" /> Clear</button>
        </div>
        <div className="console-content" role="tabpanel" aria-label={consoleTab}>
          {consoleTab === "console" && (
            <>
              {showInfo && <p><span className="console-info">[INFO]</span> {runs ? "Preview updated." : "Ready to run your code."}</p>}
              {logs.map((entry, index) => (
                <p key={index} className={entry.level === "error" ? "console-error" : ""}>{"> "}{entry.text}</p>
              ))}
              <p className="console-prompt">&gt;</p>
            </>
          )}
          {consoleTab === "output" && (logs.filter((entry) => entry.level !== "error").length
            ? logs.filter((entry) => entry.level !== "error").map((entry, index) => <p key={index}>{entry.text}</p>)
            : <p className="console-muted">No output yet. Run your code to see console messages.</p>)}
          {consoleTab === "errors" && (errors.length
            ? errors.map((entry, index) => <p key={index} className="console-error">{entry.text}</p>)
            : <p className="console-muted">No errors reported.</p>)}
          <div hidden={consoleTab !== "terminal"}>
            <ProjectTerminal key={gitKey} ref={terminalRef} files={files} onFileChange={onFileChange}
              onFilesReplace={onFilesReplace} gitKey={gitKey} gitAuthor={gitAuthor} onRun={() => {
              setRuns((count) => count + 1);
              onRun();
            }} />
          </div>
        </div>
      </section>
    </div>
  );
}
