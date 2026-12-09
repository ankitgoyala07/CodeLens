import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="rounded-3xl border border-brand-400/30 bg-gradient-to-r from-surface-900 via-surface-800 to-surface-900 px-6 py-12 text-center sm:px-12">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to start building?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Create your free CodeLens account and start writing, testing, and
            debugging code directly in your browser.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button as={Link} to="/register">
              Create an account &rarr;
            </Button>
            <Button as={Link} to="/login" variant="outline">
              Sign in
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
