import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ROICalculator from "@/components/ROICalculator";
import StickyMobileCTA from "@/components/StickyMobileCTA";

const ROICalculatorPage = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Coaching ROI Calculator | Coach Lyman Montgomery</title>
        <meta name="description" content="Discover the measurable impact of executive coaching on your business. Calculate your projected ROI with Coach Lyman Montgomery's free interactive tool." />
        <link rel="canonical" href="https://www.coachlyman.com/roi-calculator" />
      </Helmet>
      <Header />
      <main id="main-content" role="main" className="pt-16">
        <ROICalculator />
      </main>
      <StickyMobileCTA />
      <Footer />
    </div>
  );
};

export default ROICalculatorPage;
