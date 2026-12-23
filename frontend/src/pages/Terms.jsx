import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By creating an account or using CodeLens, you agree to follow these Terms and Conditions. CodeLens is an interactive HTML, CSS, and JavaScript learning environment designed for educational projects and coding practice.",
  },
  {
    title: "2. User Accounts & Security",
    body: "You are responsible for maintaining the confidentiality of your login credentials and providing accurate registration information. Passwords are stored securely as hashes and authenticated sessions use HTTP-only cookies.",
  },
  {
    title: "3. Acceptable Use of the Code Editor",
    body: "You agree to use the CodeLens editor, challenges, and file upload features strictly for lawful learning and development. You must not upload malicious code, attempt unauthorized access to other users' projects, or disrupt platform services.",
  },
  {
    title: "4. Projects, Submissions & Progress Data",
    body: "You retain ownership of the HTML, CSS, and JavaScript code you write in your projects and challenge submissions. CodeLens stores your project files, automated test scores, and progress metrics to display your learning reports.",
  },
  {
    title: "5. Privacy & Data Handling",
    body: "We collect only the account information needed to run the platform, such as your full name, email address, role, and optional profile image. Your email and personal details are never sold to third parties.",
  },
  {
    title: "6. Platform Administration",
    body: "Administrators may manage coding challenges, review submissions, and moderate or remove accounts that violate these terms to keep the learning environment safe and reliable.",
  },
];

export default function Terms() {
  const { user } = useAuth();

  return (
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-brand-400 uppercase">
          Legal &amp; Platform Policy
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          Last updated: December 2026 &middot; Applies to all CodeLens learners
          and administrators.
        </p>

        <div className="mt-8 flex flex-col gap-4">
          {sections.map((section) => (
            <section key={section.title} className="border-t border-slate-800 pt-4">
              <h2 className="text-lg font-semibold text-white">
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {user ? (
            <Button as={Link} to="/dashboard">
              Back to dashboard
            </Button>
          ) : (
            <>
              <Button as={Link} to="/register">
                Back to Sign up
              </Button>
              <Button as={Link} to="/" variant="outline">
                Back to Home
              </Button>
            </>
          )}
        </div>
      </div>
    </Container>
  );
}
