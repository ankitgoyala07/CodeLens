import { useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { runProjectGit } from "../../utils/projectGit";

const commands = ["help", "pwd", "ls", "cat", "echo", "write", "append", "run", "history", "clear", "git"];
const gitCommands = ["init", "status", "add", "commit", "log", "branch", "switch", "checkout", "remote", "clone", "pull", "push"];
const help = [
  "help                 Show available commands",
  "pwd                  Show the project directory",
  "ls                   List project files",
  "cat <file>           Print a file",
  "echo <text>          Print text",
  "write <file> <text>  Replace a file's contents",
  "append <file> <text> Add text to the end of a file",
  "run                  Refresh the live preview",
  "history              Show command history",
  "clear                Clear terminal output",
  "git init / status    Initialize or inspect a repository",
  "git clone <url>      Clone a GitHub repository into a new project",
  "git remote add origin <url>  Connect an existing project",
  "git pull             Fast forward from origin",
  "git push             Push the current branch to origin",
  "                     Use GitHub connection to enter a token",
  "git add / commit / log / branch / switch / checkout",
];

export default function ProjectTerminal({ ref, files, onFileChange, onFilesReplace, onRun, gitKey, gitAuthor }) {
  const [output, setOutput] = useState(["Project terminal. Type help for commands."]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const historyIndex = useRef(-1);
  const draft = useRef("");
  const container = useRef(null);
  const latestFiles = useRef(files);
  const mounted = useRef(false);
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [githubToken, setGithubToken] = useState("");

  useLayoutEffect(() => { latestFiles.current = files; }, [files]);
  useLayoutEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useImperativeHandle(ref, () => ({ clear: () => setOutput([]) }), []);

  useLayoutEffect(() => {
    if (container.current?.offsetParent) {
      const panel = container.current.closest(".console-content");
      if (panel) panel.scrollTop = panel.scrollHeight;
    }
  }, [output]);

  async function execute(event) {
    event.preventDefault();
    if (running.current) return;
    const line = input.trim();
    if (!line) return;
    const [command, ...args] = line.split(/\s+/);
    const nextHistory = [...history, line];
    setHistory(nextHistory);
    historyIndex.current = -1;
    draft.current = "";
    setInput("");
    if (command === "clear") {
      setOutput([]);
      return;
    }
    if (command === "git") {
      if (/^git\s+clone(?:\s|$)/.test(line) && !window.confirm("Clone into this project? The editor's current files will be replaced.")) return;
      running.current = true;
      setBusy(true);
      try {
        const tokens = line.slice(3).trim().match(/"[^"]*"|'[^']*'|\S+/g) || [];
        const gitArgs = tokens.map((token) => token.replace(/^(['"])(.*)\1$/, "$2"));
        if (!gitArgs.length) throw new Error("Usage: git <command>");
        const result = await runProjectGit({ args: gitArgs, files, workspaceKey: gitKey, author: gitAuthor, token: githubToken.trim() });
        if (!mounted.current) return;
        if (result.files) {
          if (JSON.stringify(latestFiles.current) !== JSON.stringify(files)) {
            result.lines.push("Editor changed during checkout. Your current edits were kept.");
          } else {
            onFilesReplace(result.files);
          }
        }
        setOutput((previous) => [...previous, `$ ${line}`, ...result.lines].slice(-500));
      } catch (error) {
        if (mounted.current) setOutput((previous) => [...previous, `$ ${line}`, `Git: ${error.message}`].slice(-500));
      } finally {
        running.current = false;
        if (mounted.current) setBusy(false);
      }
      return;
    }
    let result = [];
    const name = args[0]?.replace(/^\.\//, "");
    switch (command) {
      case "help": result = help; break;
      case "pwd": result = ["/project"]; break;
      case "ls": result = Object.keys(files); break;
      case "echo": result = [args.join(" ")]; break;
      case "history": result = nextHistory.map((item, index) => `${index + 1}  ${item}`); break;
      case "run": onRun(); result = ["Preview updated."]; break;
      case "cat":
        result = !name ? ["Usage: cat <file>"]
          : !Object.hasOwn(files, name) ? [`File not found: ${name}`]
          : [files[name] || "(empty file)"];
        break;
      case "write":
      case "append": {
        if (!name || args.length < 2) {
          result = [`Usage: ${command} <file> <text>`];
        } else if (!Object.hasOwn(files, name)) {
          result = [`File not found: ${name}`];
        } else {
          const match = line.match(/^\S+\s+\S+\s+([\s\S]*)$/);
          const text = match?.[1] ?? "";
          onFileChange(name, command === "append" ? files[name] + text : text);
          result = [`Updated ${name}.`];
        }
        break;
      }
      default: result = [`Unknown command: ${command}. Type help for commands.`];
    }
    setOutput((previous) => [...previous, `$ ${line}`, ...result].slice(-500));
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      if (!history.length) return;
      if (historyIndex.current === -1) draft.current = input;
      const index = historyIndex.current === -1 ? history.length : historyIndex.current;
      const next = Math.max(0, Math.min(history.length, index + (event.key === "ArrowUp" ? -1 : 1)));
      historyIndex.current = next === history.length ? -1 : next;
      setInput(next === history.length ? draft.current : history[next]);
    } else if (event.key === "Tab") {
      const parts = input.split(/\s+/);
      const choices = parts.length === 1 ? commands
        : parts[0] === "git" && parts.length === 2 ? gitCommands
        : ["cat", "write", "append"].includes(parts[0]) && parts.length === 2 ? Object.keys(files) : [];
      const prefix = parts.at(-1);
      const matches = choices.filter((choice) => choice.startsWith(prefix));
      if (prefix && matches.length === 1) {
        event.preventDefault();
        parts[parts.length - 1] = matches[0];
        setInput(parts.join(" ") + " ");
      }
    }
  }

  return (
    <div ref={container} className="project-terminal">
      <details className="github-connection">
        <summary>GitHub connection</summary>
        <label htmlFor="github-terminal-token">GitHub access token</label>
        <input id="github-terminal-token" type="password" autoComplete="off" value={githubToken}
          onChange={(event) => setGithubToken(event.target.value)} placeholder="Required for push and private repositories" />
        <p>Used for this terminal session. Public repositories can be cloned without a token.</p>
      </details>
      <div className="terminal-output" aria-live="polite">
        {output.map((line, index) => <pre key={index}>{line}</pre>)}
      </div>
      <form onSubmit={execute} className="terminal-input-row">
        <span aria-hidden="true">$</span>
        <input aria-label="Terminal command" value={input} onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown} disabled={busy} autoComplete="off" spellCheck={false} />
      </form>
    </div>
  );
}
