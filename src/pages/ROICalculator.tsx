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
        <meta property="og:title" content="Coaching ROI Calculator | Coach Lyman Montgomery" />
        <meta property="og:description" content="Calculate the projected return on investment from executive coaching. Free interactive tool by Coach Lyman Montgomery." />
        <meta property="og:url" content="https://www.coachlyman.com/roi-calculator" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Coaching ROI Calculator",
            "url": "https://www.coachlyman.com/roi-calculator",
            "description": "Calculate the measurable impact of executive coaching on your business — including revenue growth, time savings, and turnover reduction.",
            "applicationCategory": "BusinessApplication",
            "operatingSystem": "All",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            },
            "author": {
              "@type": "Person",
              "name": "Dr. Lyman A. Montgomery",
              "alternateName": ["Coach Lyman", "Coach Lyman Montgomery"],
              "url": "https://www.coachlyman.com"
            },
            "publisher": {
              "@type": "Organization",
              "name": "Focused Driven Leadership Ecosystem",
              "url": "https://www.coachlyman.com"
            },
            "featureList": [
              "Revenue growth projection",
              "Time savings calculation",
              "Employee turnover cost analysis",
              "Annual ROI estimation"
            ]
          }
        `}</script>
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "What is the ROI of executive coaching?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Studies show executive coaching delivers an average ROI of 500-700%. Typical gains include 20% revenue growth, 60% reduction in wasted time, and 40% lower employee turnover."
                }
              },
              {
                "@type": "Question",
                "name": "How does the coaching ROI calculator work?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Input your current annual revenue, weekly hours lost to inefficiency, team size, and turnover rate. The calculator projects your potential gains from coaching based on industry benchmarks."
                }
              }
            ]
          }
        `}</script>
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
