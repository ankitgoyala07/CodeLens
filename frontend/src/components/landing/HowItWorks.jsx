import Container from "../layout/Container";

const steps = [
  {
    title: "Create an account",
    text: "Sign up in seconds to save your projects, preferences, and learning progress.",
  },
  {
    title: "Code with live preview",
    text: "Build HTML, CSS, and JavaScript projects with real-time rendering and error hints.",
  },
  {
    title: "Solve challenges",
    text: "Complete graded tasks across Easy, Medium, and Hard tracks to level up.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how"
      className="scroll-mt-16 border-y border-slate-800/70 bg-surface-900/50 py-16 sm:py-20"
    >
      <Container>
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">
          How CodeLens works
        </h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-400 text-lg font-bold text-slate-950">
                {index + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
