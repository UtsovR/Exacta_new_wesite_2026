import { benefits } from "./home-data";

export function WhyChooseExacta() {
  return (
    <section className="home-why section-block" data-section="why-exacta" aria-labelledby="why-title">
      <div className="exacta-container home-why__layout">
        <div>
          <p className="eyebrow">Why Choose Exacta</p>
          <h2 id="why-title">Creative thinking with technical delivery.</h2>
        </div>
        <div className="home-why__benefits">
          {benefits.map((benefit) => (
            <article key={benefit}>
              <h3>{benefit}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
