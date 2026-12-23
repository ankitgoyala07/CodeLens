import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="py-10 sm:py-12">
      <Container className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Start your first project</h2>
          <p className="mt-1 text-sm text-slate-400">
            Create an account to use the editor and explore coding challenges.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button as={Link} to="/register">Create an account</Button>
          <Button as={Link} to="/login" variant="outline">Login</Button>
        </div>
      </Container>
    </section>
  );
}
