import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Privacy Policy | CoachLyman.com</title>
        <meta name="description" content="Privacy Policy for CoachLyman.com — how we collect, use, and protect your personal information." />
        <link rel="canonical" href="https://www.coachlyman.com/privacy-policy" />
        <meta property="og:title" content="Privacy Policy | CoachLyman.com" />
        <meta property="og:description" content="How CoachLyman.com collects, uses, and protects your personal information." />
        <meta property="og:url" content="https://www.coachlyman.com/privacy-policy" />
        <meta property="og:type" content="website" />
      </Helmet>
      <Header />
      <main id="main-content" role="main" className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-3xl prose prose-lg prose-headings:font-heading prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-a:text-accent">
          <h1>Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">Last updated: February 16, 2026</p>

          <h2>1. Introduction</h2>
          <p>
            CoachLyman.com ("we," "us," or "our"), operated by Dr. Lyman Montgomery and the Focused Driven Leadership Ecosystem, 
            is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard 
            your information when you visit our website or use our services.
          </p>

          <h2>2. Information We Collect</h2>
          <h3>Personal Information You Provide</h3>
          <ul>
            <li><strong>Contact Forms:</strong> Name, email address, phone number, and message content when you submit our contact form.</li>
            <li><strong>Email Subscriptions:</strong> Name and email address when you sign up for our free resources or newsletter.</li>
            <li><strong>Booking:</strong> Information provided when scheduling consultations through our booking platform (Calendly).</li>
          </ul>

          <h3>Information Automatically Collected</h3>
          <ul>
            <li><strong>Usage Data:</strong> Browser type, operating system, pages visited, time spent on pages, and referring URLs.</li>
            <li><strong>Cookies:</strong> We use cookies and similar technologies to improve your experience. You can control cookies through your browser settings.</li>
          </ul>

          <h2>3. How We Use Your Information</h2>
          <ul>
            <li>To respond to your inquiries and provide requested services</li>
            <li>To send you free resources you've requested</li>
            <li>To send occasional updates about our services (with your consent)</li>
            <li>To improve our website and services</li>
            <li>To comply with legal obligations</li>
          </ul>

          <h2>4. Third-Party Services</h2>
          <p>We use the following third-party services that may collect information:</p>
          <ul>
            <li><strong>Calendly:</strong> For scheduling consultations</li>
            <li><strong>Resend:</strong> For sending transactional and confirmation emails</li>
            <li><strong>Tawk.to:</strong> For live chat support</li>
          </ul>
          <p>Each of these services has their own privacy policies governing how they handle your data.</p>

          <h2>5. Data Security</h2>
          <p>
            We implement appropriate technical and organizational measures to protect your personal information. 
            However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
          </p>

          <h2>6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access the personal information we hold about you</li>
            <li>Request correction of inaccurate information</li>
            <li>Request deletion of your personal information</li>
            <li>Opt out of marketing communications at any time</li>
            <li>Withdraw consent where processing is based on consent</li>
          </ul>

          <h2>7. Data Retention</h2>
          <p>
            We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy, 
            unless a longer retention period is required by law.
          </p>

          <h2>8. Children's Privacy</h2>
          <p>
            Our services are not directed to individuals under the age of 18. We do not knowingly collect personal 
            information from children.
          </p>

          <h2>9. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new 
            policy on this page and updating the "Last updated" date.
          </p>

          <h2>10. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy, please contact us at:{" "}
            <a href="mailto:info@focuseddriven.com">info@focuseddriven.com</a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
