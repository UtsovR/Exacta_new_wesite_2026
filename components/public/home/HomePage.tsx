import { HomeMotionShell } from "@/components/animation/HomeMotionShell";
import { ContactPanel } from "./ContactPanel";
import { DeliverableTabs } from "./DeliverableTabs";
import { DirectorMessage } from "./DirectorMessage";
import { FeedbackPreview } from "./FeedbackPreview";
import { FinalCta } from "./FinalCta";
import { MetricStrip } from "./MetricStrip";
import { MissingContentNotice } from "./MissingContentNotice";
import { ProcessTimeline } from "./ProcessTimeline";
import { SelectedWork } from "./SelectedWork";
import { ServiceMarquee } from "./ServiceMarquee";
import { ServicesOverview } from "./ServicesOverview";
import { SplitHero } from "./SplitHero";
import { WhyChooseExacta } from "./WhyChooseExacta";

export function HomePage() {
  return (
    <HomeMotionShell>
      <SplitHero />
      <MetricStrip />
      <ServiceMarquee />
      <ServicesOverview />
      <ProcessTimeline />
      <DeliverableTabs />
      <SelectedWork />
      <WhyChooseExacta />
      <DirectorMessage />
      <FeedbackPreview />
      <ContactPanel />
      <FinalCta />
      <MissingContentNotice />
    </HomeMotionShell>
  );
}
