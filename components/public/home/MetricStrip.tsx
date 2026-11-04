import { metricPlaceholders } from "./home-data";

export function MetricStrip() {
  return (
    <section className="home-metrics" data-section="metrics" aria-labelledby="metrics-title">
      <div className="exacta-container">
        <div className="home-metrics__header">
          <p className="eyebrow">Performance and trust</p>
          <h2 id="metrics-title">Results that speak for themselves.</h2>
          <p>
            Proven experience across projects, client partnerships, campaigns
            and website delivery.
          </p>
        </div>
        <dl className="home-metrics__grid">
          {metricPlaceholders.map((item) => (
            <div className="home-metrics__item" key={item.label}>
              <dt>{item.label}</dt>
              <dd data-count-up data-count-value={item.value}>
                {item.value}
              </dd>
              <span>And growing</span>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
