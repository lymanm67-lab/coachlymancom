import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const TermsOfService = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Terms of Service | CoachLyman.com</title>
        <meta name="description" content="Terms of Service for CoachLyman.com — the terms and conditions governing your use of our website and services." />
        <link rel="canonical" href="https://www.coachlyman.com/terms-of-service" />
        <meta property="og:title" content="Terms of Service | CoachLyman.com" />
        <meta property="og:description" content="Terms and conditions governing your use of CoachLyman.com and its services." />
        <meta property="og:url" content="https://www.coachlyman.com/terms-of-service" />
        <meta property="og:type" content="website" />
      </Helmet>
      <Header />
      <main id="main-content" role="main" className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-3xl prose prose-lg prose-headings:font-heading prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-a:text-accent">
          <h1>Terms of Service</h1>
          <p className="text-sm text-muted-foreground">Last updated: February 16, 2026</p>

          <h2>1. Agreement to Terms</h2>
          <p>
            By accessing or using CoachLyman.com ("the Website"), operated by Dr. Lyman Montgomery and the Focused 
            Driven Leadership Ecosystem, you agree to be bound by these Terms of Service. If you do not agree to these 
            terms, please do not use our website or services.
          </p>

          <h2>2. Services</h2>
          <p>CoachLyman.com provides:</p>
          <ul>
            <li>Leadership coaching and consulting services</li>
            <li>Compliance consulting for DODD and HCBS providers</li>
            <li>Faith and identity integration resources (Sacred Greeks)</li>
            <li>Speaking and workshop engagements</li>
            <li>Educational content, books, and digital resources</li>
          </ul>

          <h2>3. Use of the Website</h2>
          <p>You agree to use this website only for lawful purposes and in a way that does not:</p>
          <ul>
            <li>Infringe the rights of others</li>
            <li>Restrict or inhibit anyone else's use of the website</li>
            <li>Violate any applicable laws or regulations</li>
            <li>Transmit harmful, threatening, or offensive content</li>
            <li>Attempt to gain unauthorized access to our systems</li>
          </ul>

          <h2>4. Intellectual Property</h2>
          <p>
            All content on this website — including text, graphics, logos, images, audio, video, and software — is the 
            property of Dr. Lyman Montgomery and the Focused Driven Leadership Ecosystem, or its content suppliers, and 
            is protected by copyright, trademark, and other intellectual property laws.
          </p>
          <p>
            You may not reproduce, distribute, modify, or create derivative works from any content without our prior 
            written consent.
          </p>

          <h2>5. Coaching and Consulting Disclaimer</h2>
          <p>
            Our coaching and consulting services are designed to provide guidance and support. They are not a substitute 
            for professional legal, medical, financial, or therapeutic advice. Results may vary and are not guaranteed.
          </p>
          <p>
            Compliance consulting is based on our professional expertise but should be used in conjunction with your own 
            legal counsel and regulatory advisors.
          </p>

          <h2>6. Booking and Payments</h2>
          <p>
            Consultation bookings made through our website are subject to availability. Cancellation and rescheduling 
            policies will be communicated at the time of booking. Payment terms for paid services will be outlined in 
            a separate service agreement.
          </p>

          <h2>7. User Content</h2>
          <p>
            When you submit information through our contact forms, email subscriptions, or other interactive features, 
            you grant us the right to use that information to respond to your inquiry and provide our services. We will 
            handle your information in accordance with our Privacy Policy.
          </p>

          <h2>8. Third-Party Links</h2>
          <p>
            Our website may contain links to third-party websites (e.g., Calendly, social media platforms, podcast 
            platforms). We are not responsible for the content or practices of these external sites. Visiting linked 
            sites is at your own risk.
          </p>

          <h2>9. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, Dr. Lyman Montgomery and the Focused Driven Leadership Ecosystem 
            shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from 
            your use of the website or services.
          </p>

          <h2>10. Indemnification</h2>
          <p>
            You agree to indemnify and hold harmless Dr. Lyman Montgomery, the Focused Driven Leadership Ecosystem, 
            and its affiliates from any claims, damages, or expenses arising from your use of the website or violation 
            of these terms.
          </p>

          <h2>11. Changes to Terms</h2>
          <p>
            We reserve the right to modify these Terms of Service at any time. Changes will be effective upon posting 
            to this page. Your continued use of the website constitutes acceptance of the updated terms.
          </p>

          <h2>12. Governing Law</h2>
          <p>
            These Terms of Service shall be governed by and construed in accordance with the laws of the State of Ohio, 
            without regard to its conflict of law provisions.
          </p>

          <h2>13. Contact Us</h2>
          <p>
            If you have questions about these Terms of Service, please contact us at:{" "}
            <a href="mailto:info@focuseddriven.com">info@focuseddriven.com</a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TermsOfService;
