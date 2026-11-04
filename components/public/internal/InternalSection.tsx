import type { ReactNode } from "react";

export type InternalSectionProps = {
  children: ReactNode;
  description?: string;
  eyebrow?: string;
  title: string;
};

export function InternalSection({
  children,
  description,
  eyebrow,
  title
}: InternalSectionProps) {
  return (
    <section className="internal-section exacta-container">
      <div className="internal-section__header">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
