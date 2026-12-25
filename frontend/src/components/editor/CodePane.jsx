import { useRef, useState } from "react";
import EditorIcon from "./EditorIcon";

const files = [
  { id: "html", name: "index.html", badge: "H" },
  { id: "css", name: "styles.css", badge: "C" },
  { id: "js", name: "script.js", badge: "JS" },
];

function highlightTag(tag, key) {
  return (
    <span key={key} className="code-tag">
      {tag.split(/("[^"]*"|'[^']*')/g).map((part, i) =>
        /^["']/.test(part) ? <span key={i} className="code-string">{part}</span> : part
      )}
    </span>
  );
}

function highlight(code, language) {
  const pattern = language === "html"
    ? /<!--[\s\S]*?-->|<[^>]*>/g
    : /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\b(?:const|let|var|function|return|if|else|new|true|false|null|document|console|import|export|from)\b|\b\d+(?:\.\d+)?\b)/g;
  const parts = [];
  let position = 0;
  for (const match of code.matchAll(pattern)) {
    if (match.index > position) parts.push(code.slice(position, match.index));
    const token = match[0];
    const key = match.index;
    if (token.startsWith("<!--") || token.startsWith("//") || token.startsWith("/*")) {
      parts.push(<span key={key} className="code-comment">{token}</span>);
    } else if (language === "html") {
      parts.push(highlightTag(token, key));
    } else {
      const kind = /^["'`]/.test(token) ? "code-string" : "code-keyword";
      parts.push(<span key={key} className={kind}>{token}</span>);
    }
    position = key + token.length;
  }
  parts.push(code.slice(position));
  return parts;
}

export default function CodePane({ activeTab, setActiveTab, code, onCodeChange, expanded, onExpand }) {
  const paintRef = useRef(null);
  const gutterRef = useRef(null);
  const inputRef = useRef(null);
  const allowTabExit = useRef(false);
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  const lineCount = code.split("\n").length;

  function updateCursor(element) {
    const before = element.value.slice(0, element.selectionStart);
    const lines = before.split("\n");
    setCursor({ line: lines.length, column: lines[lines.length - 1].length + 1 });
  }

  function syncScroll(event) {
    if (paintRef.current) {
      paintRef.current.scrollTop = event.target.scrollTop;
      paintRef.current.scrollLeft = event.target.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = event.target.scrollTop;
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      allowTabExit.current = true;
      return;
    }
    if (event.key === "Tab" && allowTabExit.current) {
      allowTabExit.current = false;
      return;
    }
    if (event.key !== "Tab" || event.shiftKey) return;
    event.preventDefault();
    const { selectionStart, selectionEnd } = event.currentTarget;
    onCodeChange(code.slice(0, selectionStart) + "  " + code.slice(selectionEnd));
    requestAnimationFrame(() => {
      inputRef.current?.setSelectionRange(selectionStart + 2, selectionStart + 2);
      if (inputRef.current) updateCursor(inputRef.current);
    });
  }

  return (
    <section className={`editor-panel code-panel ${expanded ? "panel-expanded" : ""}`} aria-label="Code editor">
      <div className="editor-panel-head code-head">
        <div className="file-tabs" role="tablist" aria-label="Code files">
          {files.map((file) => (
            <button key={file.id} type="button" role="tab" aria-selected={activeTab === file.id}
              className={`file-tab ${activeTab === file.id ? "selected" : ""}`}
              onClick={() => { setActiveTab(file.id); setCursor({ line: 1, column: 1 }); }}>
              <span className={`file-badge badge-${file.id}`}>{file.badge}</span>
              {file.name}
            </button>
          ))}
        </div>
        <button className="editor-icon-button" type="button" onClick={onExpand} aria-label={expanded ? "Exit expanded editor" : "Expand editor"}>
          <EditorIcon name={expanded ? "shrink" : "expand"} />
        </button>
      </div>
      <div className="code-body" key={activeTab}>
        <div className="code-gutter" ref={gutterRef} aria-hidden="true">
          {Array.from({ length: lineCount }, (_, index) => <div key={index}>{index + 1}</div>)}
        </div>
        <div className="code-input-area">
          <pre ref={paintRef} className="code-paint" aria-hidden="true"><code>{highlight(code, activeTab)}{"\n"}</code></pre>
          <textarea ref={inputRef} aria-label={`${activeTab.toUpperCase()} code. Press Escape then Tab to leave the editor.`} value={code}
            onChange={(event) => { onCodeChange(event.target.value); updateCursor(event.target); }}
            onSelect={(event) => updateCursor(event.target)} onScroll={syncScroll} onKeyDown={handleKeyDown}
            spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" className="code-textarea" />
        </div>
      </div>
      <div className="code-status">
        <span>Ln {cursor.line}, Col {cursor.column}</span><span>Spaces: 2</span><span>UTF-8</span><span>{activeTab.toUpperCase()}</span>
      </div>
    </section>
  );
}
