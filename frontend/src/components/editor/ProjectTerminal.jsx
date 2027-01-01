import { useLayoutEffect, useRef, useState } from "react";

const commands = ["help"];
const help = [
  "help                 Show available commands"
];

export default function ProjectTerminal({ ref, files, onFileChange, onRun }) {
  const [output, setOutput] = useState(["Project terminal. Type help for commands."]);
  const [input, setInput] = useState("");
  const container = useRef(null);

  useLayoutEffect(() => {
    if (container.current?.offsetParent) {
      const panel = container.current.closest(".console-content");
      if (panel) panel.scrollTop = panel.scrollHeight;
    }
  }, [output]);

  function execute(event) {
    event.preventDefault();
    const line = input.trim();
    if (!line) return;
    const [command, ...args] = line.split(/\s+/);
    setInput("");
    let result = [];
    const name = args[0]?.replace(/^\.\//, "");
    switch (command) {
      case "help": result = help; break;
      default: result = [`Unknown command: ${command}. Type help for commands.`];
    }
    setOutput((previous) => [...previous, `$ ${line}`, ...result].slice(-500));
  }

  function handleKeyDown(event) {
  }

  return (
    <div ref={container} className="project-terminal">
      <div className="terminal-output" aria-live="polite">
        {output.map((line, index) => <pre key={index}>{line}</pre>)}
      </div>
      <form onSubmit={execute} className="terminal-input-row">
        <span aria-hidden="true">$</span>
        <input aria-label="Terminal command" value={input} onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown} autoComplete="off" spellCheck={false} />
      </form>
    </div>
  );
}
