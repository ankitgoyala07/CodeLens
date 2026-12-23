import Container from "../layout/Container";

const steps = [
  {
    title: "Create an account",
    text: "Sign up to keep your projects and learning progress together.",
  },
  {
    title: "Write and preview",
    text: "Edit HTML, CSS and JavaScript and see the result in the preview.",
  },
  {
    title: "Try a challenge",
    text: "Choose an Easy, Medium or Hard task and use the hints to work through it.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 border-y border-slate-800 bg-surface-900 py-12 sm:py-16">
      <Container>
        <h2 className="text-2xl font-bold text-white sm:text-3xl">How CodeLens works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-slate-700 text-sm font-semibold text-brand-400">
                {index + 1}
              </span>
              <div>
                <h3 className="text-base font-semibold text-white">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
