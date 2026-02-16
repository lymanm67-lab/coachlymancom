import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const blogPosts = [
  {
    id: 1,
    title: "The Power of Focus: Why Clarity Beats Motivation",
    excerpt: "Discover why focus is the ultimate competitive advantage and how to cultivate it in your daily life. Learn practical strategies to cut through distractions and achieve real results.",
    category: "Focus & Productivity",
    date: "November 15, 2024",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=60",
  },
  {
    id: 2,
    title: "Faith and Greek Life: Finding Your Path",
    excerpt: "Exploring the intersection of Christian faith and Black Greek Letter Organizations. How believers can honor both their walk with Christ and their organizational commitments.",
    category: "Sacred Greeks",
    date: "November 8, 2024",
    readTime: "7 min read",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60",
  },
  {
    id: 3,
    title: "Compliance Without Compromise: Building Systems That Last",
    excerpt: "For DODD agency owners and HR leaders: how to build compliance systems that protect your license and your people without sacrificing your mission.",
    category: "Compliance",
    date: "October 28, 2024",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop&q=60",
  },
  {
    id: 4,
    title: "Breaking Free from the Performance Mask",
    excerpt: "High achievers often wear masks to hide their true selves. Learn how to identify when you're performing versus living authentically, and take the first steps toward healing.",
    category: "Personal Growth",
    date: "October 20, 2024",
    readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=60",
  },
  {
    id: 5,
    title: "Leadership Lessons from Two Decades of Coaching",
    excerpt: "Key insights from over 20 years of helping leaders find clarity, build confidence, and achieve lasting transformation in their personal and professional lives.",
    category: "Leadership",
    date: "October 12, 2024",
    readTime: "10 min read",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&auto=format&fit=crop&q=60",
  },
  {
    id: 6,
    title: "The Three Pillars of Sustainable Success",
    excerpt: "Success isn't just about achievement—it's about alignment. Discover how structure, spirit, and strategy work together to create excellence that lasts.",
    category: "Focus & Productivity",
    date: "October 5, 2024",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&auto=format&fit=crop&q=60",
  },
];

const categories = ["All", "Focus & Productivity", "Sacred Greeks", "Compliance", "Personal Growth", "Leadership"];

const Blog = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Blog | Leadership, Coaching, and Compliance Insights | Dr. Lyman Montgomery</title>
        <meta name="description" content="Insights on leadership coaching, DODD compliance, faith integration, and personal growth from Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/blog" />
        <meta property="og:title" content="Blog | Dr. Lyman Montgomery" />
        <meta property="og:description" content="Leadership, coaching, compliance, and faith integration insights from the Focused Driven Leadership Ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/blog" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Blog | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Insights on leadership, coaching, compliance, and faith driven growth." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <Header />
      
      {/* Hero Section */}
      <section className="pt-24 lg:pt-8 pb-16 bg-gradient-to-br from-primary/10 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Insights & Resources
            </h1>
            <p className="text-xl text-muted-foreground">
              Practical wisdom on focus, faith, compliance, and leadership from Dr. Lyman Montgomery
            </p>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-8 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <Button 
                key={category} 
                variant={category === "All" ? "default" : "outline"}
                size="sm"
                className={category === "All" ? "bg-accent hover:bg-accent/90" : ""}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {blogPosts.map((post) => (
              <Card key={post.id} className="group overflow-hidden border-2 hover:border-accent/30 transition-all hover:shadow-[var(--shadow-elegant)]">
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardHeader>
                  <Badge variant="secondary" className="w-fit mb-2">
                    {post.category}
                  </Badge>
                  <CardTitle className="text-xl group-hover:text-accent transition-colors line-clamp-2">
                    {post.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="line-clamp-3">
                    {post.excerpt}
                  </CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {post.readTime}
                    </span>
                  </div>
                  <Button variant="link" className="px-0 text-accent hover:text-accent/80">
                    Read More <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">Stay Connected</h2>
            <p className="text-muted-foreground mb-6">
              Get weekly insights on focus, faith, and leadership delivered straight to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-lg border border-border bg-background"
              />
              <Button className="bg-accent hover:bg-accent/90 text-white">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Blog;
