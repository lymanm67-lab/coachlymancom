import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Home, BookOpen, GraduationCap, ShieldCheck, Search } from "lucide-react";

const quickLinks = [
  { to: "/focus-driven-coaching", label: "Leadership Coaching", icon: GraduationCap, description: "1-on-1 & group coaching programs" },
  { to: "/focused-driven-compliance", label: "Compliance & HR", icon: ShieldCheck, description: "Audit-ready compliance solutions" },
  { to: "/books", label: "Books & Resources", icon: BookOpen, description: "Published works & free guides" },
  { to: "/blog", label: "Blog & Insights", icon: Search, description: "Articles, tips & strategies" },
];

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Page Not Found | Coach Lyman</title>
        <meta name="description" content="The page you're looking for doesn't exist. Return to CoachLyman.com." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Header />
      <main id="main-content" role="main" className="flex-1 flex items-center justify-center py-16 md:py-24">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <p className="text-8xl md:text-9xl font-bold text-accent/20 select-none leading-none mb-4">404</p>
          <h1 className="text-3xl md:text-5xl font-bold mb-3 text-foreground">Page Not Found</h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-lg mx-auto">
            The page you're looking for doesn't exist or has been moved. Let's get you back on track.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            {quickLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="group flex items-start gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/50 hover:shadow-md transition-all text-left"
              >
                <div className="rounded-lg bg-accent/10 p-2.5 text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                  <link.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{link.label}</p>
                  <p className="text-sm text-muted-foreground">{link.description}</p>
                </div>
              </Link>
            ))}
          </div>

          <Link to="/">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2">
              <Home className="w-5 h-5" />
              Back to Home
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
