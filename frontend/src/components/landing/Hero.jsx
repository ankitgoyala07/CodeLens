import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section
      id="top"
      className="border-b border-slate-800/70 bg-gradient-to-b from-surface-900 to-surface-950"
    >
      <Container className="py-16 text-center sm:py-24">
        <p className="inline-block rounded-full border border-brand-400/30 bg-brand-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-brand-400 uppercase">
          Interactive Code Editor Web
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Write, test, and master web code in one workspace
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-400 sm:text-lg">
          CodeLens helps learners write HTML, CSS, and JavaScript with instant
          live preview, beginner-friendly error explanations, and structured
          coding challenges.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button as={Link} to="/register" className="sm:min-w-44">
            Start coding free &rarr;
          </Button>
          <Button as="a" href="#features" variant="outline">
            Explore features
          </Button>
        </div>

        <div className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-2xl border border-slate-800 bg-surface-900 text-left shadow-2xl shadow-black/50">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
              <span className="ml-2 font-mono text-slate-300">index.html</span>
            </div>
            <span className="rounded bg-brand-400/10 px-2 py-0.5 font-mono text-brand-400">
              Live Preview Ready
            </span>
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-xs leading-6 text-slate-300 sm:text-sm">
            <code>{`<div class="workspace">
  <h1>Hello, CodeLens!</h1>
  <p>Edit HTML, CSS & JS and see instant results.</p>
</div>`}</code>
          </pre>
        </div>
      </Container>
    </section>
  );
}
