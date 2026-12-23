import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Interactive Code Editor",
    description:
      "Write HTML, CSS, and JavaScript in one organized browser workspace.",
  },
  {
    title: "Live Code Preview",
    description:
      "Run your code and inspect output instantly with an integrated developer console.",
  },
  {
    title: "Error Detective",
    description:
      "Spot syntax and runtime mistakes with clear explanations built for beginners.",
  },
  {
    title: "Challenges & Progress",
    description:
      "Practise Easy, Medium, and Hard tasks with automated tests, hints, and XP tracking.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 py-12 sm:py-16">
      <Container>
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          Editor features
        </h2>
        <p className="mt-2 max-w-2xl text-slate-400">
          Tools for writing, checking and practicing web code.
        </p>
        <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
