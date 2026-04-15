import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const DataDeletion = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Data Deletion Instructions | CoachLyman.com</title>
        <meta name="description" content="Learn how to request deletion of your personal data from CoachLyman.com and the Focused Driven Leadership Ecosystem." />
        <link rel="canonical" href="https://www.coachlyman.com/data-deletion" />
        <meta property="og:title" content="Data Deletion Instructions | CoachLyman.com" />
        <meta property="og:description" content="How to request deletion of your personal data from CoachLyman.com." />
        <meta property="og:url" content="https://www.coachlyman.com/data-deletion" />
        <meta property="og:type" content="website" />
      </Helmet>
      <Header />
      <main id="main-content" role="main" className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-3xl prose prose-lg prose-headings:font-heading prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-a:text-accent">
          <h1>Data Deletion Instructions</h1>
          <p className="text-sm text-muted-foreground">Last updated: April 15, 2026</p>

          <h2>How to Request Data Deletion</h2>
          <p>
            If you would like to request the deletion of your personal data from CoachLyman.com and the
            Focused Driven Leadership Ecosystem, you can do so by following the steps below.
          </p>

          <h2>1. Email Request</h2>
          <p>
            Send an email to{" "}
            <a href="mailto:info@focuseddriven.com">info@focuseddriven.com</a>{" "}
            with the subject line "Data Deletion Request" and include the following information:
          </p>
          <ul>
            <li>Your full name</li>
            <li>The email address associated with your account</li>
            <li>A description of the data you would like deleted</li>
          </ul>

          <h2>2. What We Delete</h2>
          <p>Upon receiving your request, we will delete the following data where applicable:</p>
          <ul>
            <li>Account profile information</li>
            <li>Email and contact information stored in our systems</li>
            <li>Activity logs and usage data</li>
            <li>Any content you submitted through our forms</li>
          </ul>

          <h2>3. Facebook / Meta Data</h2>
          <p>
            If you signed up or logged in using Facebook, you can also remove our app's access to your
            data by visiting your{" "}
            <a
              href="https://www.facebook.com/settings?tab=applications"
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook App Settings
            </a>{" "}
            and removing "Coach Lyman" from the list of connected apps.
          </p>

          <h2>4. Processing Time</h2>
          <p>
            We will process your deletion request within 30 days of receipt. You will receive a
            confirmation email once your data has been deleted. Some data may be retained as required
            by law or for legitimate business purposes, such as fraud prevention or financial
            record-keeping.
          </p>

          <h2>5. Contact Us</h2>
          <p>
            If you have any questions about data deletion, please contact us at{" "}
            <a href="mailto:info@focuseddriven.com">info@focuseddriven.com</a>.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default DataDeletion;
