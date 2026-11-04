export function HeroVisual() {
  return (
    <div
      aria-label="Exacta digital marketing and web development showcase"
      className="home-hero-visual"
      role="img"
    >
      <div className="home-hero-visual__screen">
        <video
          aria-hidden="true"
          autoPlay
          className="home-hero-visual__video"
          loop
          muted
          playsInline
          preload="metadata"
        >
          <source src="/video_asset/hero1.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
