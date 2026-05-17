import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import PainPointGrid from "@/components/PainPointGrid";
import ProofNumbers from "@/components/ProofNumbers";
import { Inbox, Clock, TrendingDown, MessageSquareOff, Target, Zap } from "lucide-react";

const ComponentsPreview = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Components Preview | Coach Lyman</title>
      <meta name="robots" content="noindex,nofollow" />
    </Helmet>
    <Header />

    <PainPointGrid
      eyebrow="Sound familiar?"
      heading="Your day is buried in busywork"
      subheading="Most founders lose 12 hours a week to tasks that should run themselves."
      pains={[
        { icon: Inbox, title: "Inbox chaos", description: "Hot leads slip through the cracks while you chase replies." },
        { icon: Clock, title: "No time to follow up", description: "By the time you respond, the buyer has moved on." },
        { icon: TrendingDown, title: "Conversion stalls", description: "Traffic is fine. Sales are not. The gap is the follow-through." },
        { icon: MessageSquareOff, title: "Disconnected channels", description: "DMs, email, SMS, calls. Nothing talks to anything." },
        { icon: Target, title: "Unclear next step", description: "Prospects ghost because the path forward is fuzzy." },
        { icon: Zap, title: "Manual everything", description: "You are the bottleneck. The business stops when you do." },
      ]}
      accent="gold"
    />

    <ProofNumbers
      eyebrow="Real results"
      heading="Numbers that matter"
      stats={[
        { target: 312, suffix: "%", label: "Avg revenue lift" },
        { target: 47, label: "Hours saved per month" },
        { target: 12000, prefix: "$", label: "Recovered per client" },
      ]}
      variant="dark"
      accent="gold"
    />

    <ProofNumbers
      stats={[
        { target: 98, suffix: "%", label: "Client satisfaction" },
        { target: 1500, suffix: "+", label: "Leaders coached" },
        { target: 24, suffix: "/7", label: "AI support" },
        { target: 15, suffix: "+", label: "Frameworks" },
      ]}
      variant="light"
      accent="teal"
    />
  </div>
);

export default ComponentsPreview;
