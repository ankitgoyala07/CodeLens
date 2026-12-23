import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section id="top" className="border-b border-slate-800 bg-surface-900">
      <Container className="grid items-center gap-8 py-12 md:grid-cols-2 md:gap-10 lg:py-20">
        <div className="max-w-xl">
          <p className="text-sm font-semibold text-brand-400">CodeLens editor</p>
          <h1 className="mt-3 text-4xl leading-tight font-bold text-white lg:text-5xl">
            Practice web development in your browser
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300">
            Write HTML, CSS and JavaScript, see your changes in a live preview,
            and work through coding challenges at your own pace.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button as={Link} to="/register">Create an account</Button>
            <Button as="a" href="#features" variant="outline">Explore features</Button>
          </div>
        </div>

        <div className="min-w-0 border border-slate-700 bg-surface-950">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 px-4 py-3 text-xs">
            <span className="font-mono text-slate-300">index.html</span>
            <span className="text-slate-400">Editor example</span>
          </div>
          <pre className="overflow-x-auto px-4 py-5 font-mono text-xs leading-6 text-slate-300 sm:text-sm">
            <code>{`<main>
  <h1>Hello, CodeLens!</h1>
  <p>My first web page.</p>
</main>`}</code>
          </pre>
        </div>
      </Container>
    </section>
  );
}
