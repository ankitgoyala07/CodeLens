import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

export default function NotFound() {
  const { user } = useAuth();

  return (
    <Container className="py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-400">404</p>
      <h1 className="mt-4 text-2xl font-bold text-white">Page not found</h1>
      <p className="mt-2 text-slate-400">
        The page you are looking for does not exist.
      </p>
      <div className="mt-8 flex justify-center">
        <Button as={Link} to={user ? "/dashboard" : "/"}>
          {user ? "Back to dashboard" : "Back to home"}
        </Button>
      </div>
    </Container>
  );
}
