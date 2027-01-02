import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Alert from "../components/ui/Alert";
import EditorWorkspace from "../components/editor/EditorWorkspace";
import { createProject, getProjectById, getProjects, updateProject } from "../api/projects";
import { getChallenges } from "../api/challenges";
import { createSubmission } from "../api/submissions";
import { useAuth } from "../hooks/useAuth";
import { projectGitKey, rememberProjectGitKey } from "../utils/projectGit";

const DEFAULT_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>CodeLens</title>
  </head>
  <body>
  </body>
</html>`;

const DEFAULT_CSS = "";

const DEFAULT_JS = "";

function buildDocument(html, css, js) {
  const safeJs = js.replace(/<\/script>/gi, "<\\/script>");
  const script = `<script>
      (function () {
        const send = (level, args) => {
          window.parent.postMessage(
            { type: "codelens-console", level, text: args.map(String).join(" ") },
            "*"
          );
        };
        console.log = (...a) => send("log", a);
        console.error = (...a) => send("error", a);
        window.onerror = (msg) => send("error", [msg]);
        try {
          ${safeJs}
        } catch (err) {
          send("error", [err.message]);
        }
      })();
    </script>`;
  if (/<html[\s>]/i.test(html) && /<\/body>/i.test(html)) {
    const withStyles = /<\/head>/i.test(html)
      ? html.replace(/<\/head>/i, `<style>${css}</style>\n</head>`)
      : html.replace(/<html[^>]*>/i, (tag) => `${tag}<head><style>${css}</style></head>`);
    return withStyles.replace(/<\/body>/i, `${script}\n</body>`);
  }
  return `<!doctype html><html><head><style>${css}</style></head><body>${html}${script}</body></html>`;
}

export default function Editor() {
  const { user } = useAuth();
  const [draftGitKey, setDraftGitKey] = useState(() => `user-${user.user_id}-draft-${crypto.randomUUID()}`);
  const [searchParams, setSearchParams] = useSearchParams();
  const projectIdParam = searchParams.get("projectId");
  const challengeIdParam = searchParams.get("challengeId");
  const gitKey = projectIdParam ? projectGitKey(user.user_id, projectIdParam) : draftGitKey;

  const [activeTab, setActiveTab] = useState("html");
  const [projectName, setProjectName] = useState("Untitled Project");
  const [htmlCode, setHtmlCode] = useState(DEFAULT_HTML);
  const [cssCode, setCssCode] = useState(DEFAULT_CSS);
  const [jsCode, setJsCode] = useState(DEFAULT_JS);
  const [srcDoc, setSrcDoc] = useState(() =>
    buildDocument(DEFAULT_HTML, DEFAULT_CSS, DEFAULT_JS),
  );
  const [logs, setLogs] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState(
    challengeIdParam || "",
  );
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const savedSnapshot = useRef(JSON.stringify(["Untitled Project", DEFAULT_HTML, DEFAULT_CSS, DEFAULT_JS]));

  useEffect(() => {
    function onMessage(event) {
      if (event.data?.type === "codelens-console") {
        setLogs((prev) => [
          ...prev.slice(-19),
          { level: event.data.level, text: event.data.text },
        ]);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    getProjects().then(setProjects).catch(() => {});
    getChallenges()
      .then((data) => setChallenges(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!projectIdParam) return;
    let ignore = false;
    getProjectById(projectIdParam)
      .then((project) => {
        if (ignore) return;
        setProjectName(project.project_name);
        setHtmlCode(project.html_code);
        setCssCode(project.css_code);
        setJsCode(project.js_code);
        savedSnapshot.current = JSON.stringify([project.project_name, project.html_code, project.css_code, project.js_code]);
        setSrcDoc(
          buildDocument(project.html_code, project.css_code, project.js_code),
        );
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [projectIdParam]);

  function handleRun() {
    setLogs([]);
    setSrcDoc(buildDocument(htmlCode, cssCode, jsCode));
  }

  async function handleSaveProject() {
    setError("");
    setNotice("");
    if (!projectName.trim() || projectName.trim().length < 2) {
      setError("Project name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        project_name: projectName.trim(),
        html_code: htmlCode,
        css_code: cssCode,
        js_code: jsCode,
      };
      if (projectIdParam) {
        await updateProject(projectIdParam, payload);
        setProjects((previous) => previous.map((project) =>
          String(project.project_id) === projectIdParam ? { ...project, project_name: payload.project_name } : project
        ));
        setNotice("Project saved.");
      } else {
        const created = await createProject(payload);
        rememberProjectGitKey(user.user_id, created.project_id, gitKey);
        setProjects((previous) => [created, ...previous]);
        const params = new URLSearchParams(searchParams);
        params.set("projectId", String(created.project_id));
        setSearchParams(params);
        setNotice("New project created and saved.");
      }
      savedSnapshot.current = JSON.stringify([payload.project_name, htmlCode, cssCode, jsCode]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitChallenge() {
    setError("");
    setNotice("");
    if (!selectedChallengeId) {
      setError("Select a challenge before submitting.");
      return;
    }

    const combinedCode = `<!-- HTML -->\n${htmlCode}\n\n/* CSS */\n${cssCode}\n\n// JS\n${jsCode}`;
    setSaving(true);
    try {
      await createSubmission({
        challenge_id: Number(selectedChallengeId),
        submitted_code: combinedCode,
        status: "passed",
        score: 100,
      });
      setNotice("Solution submitted and recorded in Progress.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const currentCode =
    activeTab === "html" ? htmlCode : activeTab === "css" ? cssCode : jsCode;

  function updateCurrentCode(value) {
    if (activeTab === "html") setHtmlCode(value);
    else if (activeTab === "css") setCssCode(value);
    else setJsCode(value);
  }

  function openProject(id) {
    const currentSnapshot = JSON.stringify([projectName, htmlCode, cssCode, jsCode]);
    if (currentSnapshot !== savedSnapshot.current && !window.confirm("Discard unsaved changes and open another project?")) return;
    const params = new URLSearchParams(searchParams);
    if (id) {
      params.set("projectId", String(id));
    } else {
      params.delete("projectId");
      setDraftGitKey(`user-${user.user_id}-draft-${crypto.randomUUID()}`);
      setProjectName("Untitled Project");
      setHtmlCode(DEFAULT_HTML);
      setCssCode(DEFAULT_CSS);
      setJsCode(DEFAULT_JS);
      savedSnapshot.current = JSON.stringify(["Untitled Project", DEFAULT_HTML, DEFAULT_CSS, DEFAULT_JS]);
      setSrcDoc(buildDocument(DEFAULT_HTML, DEFAULT_CSS, DEFAULT_JS));
    }
    setLogs([]);
    setNotice("");
    setError("");
    setSearchParams(params);
  }

  return (
    <EditorWorkspace
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      code={currentCode}
      onCodeChange={updateCurrentCode}
      gitKey={gitKey}
      gitAuthor={{ name: user.full_name, email: user.email }}
      onFilesReplace={(files) => {
        setHtmlCode(files["index.html"]);
        setCssCode(files["styles.css"]);
        setJsCode(files["script.js"]);
        setSrcDoc(buildDocument(files["index.html"], files["styles.css"], files["script.js"]));
      }}
      files={{ "index.html": htmlCode, "styles.css": cssCode, "script.js": jsCode }}
      onFileChange={(name, value) => {
        if (name === "index.html") setHtmlCode(value);
        else if (name === "styles.css") setCssCode(value);
        else if (name === "script.js") setJsCode(value);
      }}
      projectName={projectName}
      setProjectName={setProjectName}
      projects={projects}
      projectId={projectIdParam}
      onOpenProject={openProject}
      onRun={handleRun}
      onSave={handleSaveProject}
      onSubmit={handleSubmitChallenge}
      challenges={challenges}
      selectedChallengeId={selectedChallengeId}
      setSelectedChallengeId={setSelectedChallengeId}
      srcDoc={srcDoc}
      logs={logs}
      onClear={() => setLogs([])}
      saving={saving}
      notice={notice}
      error={error}
      alerts={<><Alert type="success">{notice}</Alert><Alert>{error}</Alert></>}
    />
  );
}
