const paths = {
  folder: "M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  play: "m8 5 12 7-12 7z",
  save: "M5 3h12l4 4v14H3V3z M7 3v6h10V3 M7 21v-8h10v8",
  send: "m3 10 18-7-7 18-3-8z M11 13 21 3",
  expand: "M8 3H3v5 M16 3h5v5 M3 16v5h5 M21 16v5h-5",
  shrink: "M3 8h5V3 M21 8h-5V3 M8 21v-5H3 M16 21v-5h5",
  refresh: "M20 7v5h-5 M4 17v-5h5 M5 9a8 8 0 0 1 14-2l1 5 M4 12l1 5a8 8 0 0 0 14-2",
  terminal: "M3 5h18v14H3z M6 9l3 3-3 3 M12 15h5",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l3 2",
  warning: "M12 3 2 21h20z M12 9v5 M12 17v1",
  trash: "M4 7h16 M9 7V4h6v3 M7 7l1 14h8l1-14 M10 10v8 M14 10v8",
  down: "m6 9 6 6 6-6",
};

export default function EditorIcon({ name, className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={`editor-icon ${className}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
