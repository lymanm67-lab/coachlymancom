import { lazy, Suspense } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import LazySection from "@/components/LazySection";

const ClaritySprintOffer = lazy(() => import("@/components/homepage/ClaritySprintOffer"));
const ValueLadder = lazy(() => import("@/components/homepage/ValueLadder"));
const Footer = lazy(() => import("@/components/Footer"));

const Start = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Start Here: Pick Your Next Step | Coach Lyman</title>
        <meta
          name="description"
          content="Free Clarity Sprint and the full value ladder. Pick the right starting point: coaching, compliance, or community."
        />
        <link rel="canonical" href="https://www.coachlyman.com/start" />
        <meta property="og:title" content="Start Here: Pick Your Next Step | Coach Lyman" />
        <meta property="og:description" content="Free Clarity Sprint and the full value ladder. Pick the right starting point." />
        <meta property="og:url" content="https://www.coachlyman.com/start" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://www.coachlyman.com/og-image.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>
      <Header />
      <main id="main-content" role="main">
        <section className="container mx-auto px-4 pt-24 md:pt-32 pb-6 text-center max-w-3xl">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            Pick your next step
          </h1>
          <p className="text-lg text-muted-foreground">
            Start with the free Clarity Sprint, then pick the rung that fits where you are right now.
          </p>
        </section>

        <Suspense fallback={null}>
          <LazySection minHeight="320px">
            <ClaritySprintOffer />
          </LazySection>

          <LazySection minHeight="500px">
            <ValueLadder />
          </LazySection>
        </Suspense>
      </main>

      <LazySection minHeight="200px">
        <Footer />
      </LazySection>
    </div>
  );
};

export default Start;
