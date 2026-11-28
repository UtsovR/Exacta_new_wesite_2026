import type { ReactNode } from "react";

export function OfficeMap({ children, className }: { children: ReactNode; className: string }) {
  return (
    <div className={className}>
      <iframe
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src="https://www.google.com/maps?q=4%2F36A%2C%20Chanditala%20Ln%2C%20Nehru%20Colony%2C%20Regent%20Park%2C%20Tollygunge%2C%20Kolkata%2C%20West%20Bengal%20700040&output=embed"
        title="Exacta Web Solution office location on Google Maps"
      />
      {children}
    </div>
  );
}
