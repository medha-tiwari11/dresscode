
const features = [
  {
    number: "01",
    title: "Digital Wardrobe",
    description:
      "Everything you own, organised in one beautiful digital space. Your wardrobe, without the clutter.",
    id: "wardrobe",
  },
  {
    number: "02",
    title: "Virtual Styling",
    description:
      "Experiment with combinations and visualise different looks using your digital avatar.",
    id: "styling",
  },
  {
    number: "03",
    title: "AI Personal Stylist",
    description:
      "Get personalised outfit suggestions and discover new ways to express your individual style.",
    id: "about",
  },
];

export default function Features() {
  return (
    <section className="grid gap-12 px-8 pb-24 md:grid-cols-3 md:px-12">

      {features.map((feature) => (
        <div
          key={feature.number}
          id={feature.id}
          className="feature-card border-t border-[#D9D3C9] pt-6"
        >
          <p className="text-xs tracking-widest text-[#A18F7B]">
            {feature.number}
          </p>

          <h3 className="mt-5 font-serif text-3xl">
            {feature.title}
          </h3>

          <p className="mt-4 text-sm leading-7 text-[#777168]">
            {feature.description}
          </p>
        </div>
      ))}

    </section>
  );
}
