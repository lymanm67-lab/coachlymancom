import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Ecosystem from "@/components/Ecosystem";
import Pathways from "@/components/Pathways";
import BridgeStatement from "@/components/BridgeStatement";
import About from "@/components/About";
import Speaking from "@/components/Speaking";
import Testimonials from "@/components/Testimonials";
import ContactForm from "@/components/ContactForm";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <Ecosystem />
      <Pathways />
      <BridgeStatement />
      <About />
      <Speaking />
      <Testimonials />
      <ContactForm />
      <CTA />
      <Footer />
    </div>
  );
};

export default Index;
