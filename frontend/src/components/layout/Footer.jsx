import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-slate-800/80 bg-surface-900 py-8"
    >
      <Container className="flex flex-col items-center gap-3 text-center text-sm text-slate-400 sm:flex-row sm:justify-between sm:text-left">
        <p>CodeLens — Interactive HTML, CSS &amp; JavaScript Learning Editor</p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/terms" className="hover:text-brand-400">
            Terms &amp; Conditions
          </Link>
          <span>&copy; {year} CodeLens</span>
        </div>
      </Container>
    </footer>
  );
}
