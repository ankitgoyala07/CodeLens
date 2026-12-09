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
    <section id="features" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">
          Everything beginners need to code
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-400">
          CodeLens combines a real-time editor, error explanations, projects, and
          coding challenges in one place.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              number={index + 1}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
