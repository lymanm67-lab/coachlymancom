import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Users, Gift, Check } from "lucide-react";
import bookCover from "@/assets/sacred-not-sinful-book.jpg";

const SacredNotSinful = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a2e] via-[#16213e] to-[#0f3460]">
      <Helmet>
        <title>Sacred Not Sinful | Book by Dr. Lyman Montgomery</title>
        <meta name="description" content="Sacred Not Sinful by Dr. Lyman Montgomery explores faith, identity, and Greek life. A guide for believers navigating culture and conviction." />
        <link rel="canonical" href="https://coachlyman.com/sacred-not-sinful" />
        <meta property="og:title" content="Sacred Not Sinful | Book by Dr. Lyman Montgomery" />
        <meta property="og:description" content="A powerful book for believers navigating faith, identity, and Greek life with biblical clarity." />
        <meta property="og:url" content="https://coachlyman.com/sacred-not-sinful" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="book" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sacred Not Sinful | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Faith, identity, and Greek life explored with biblical clarity." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a0a2e]/50 to-[#0a0a2e]" />
        
        {/* Decorative elements */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-[#ffd700]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
            {/* Left: Book Image */}
            <div className="relative group animate-fade-in">
              <div className="absolute inset-0 bg-gradient-to-r from-[#ffd700] to-purple-500 rounded-2xl blur-2xl opacity-30 group-hover:opacity-50 transition-opacity" />
              <img 
                src={bookCover}
                alt="Sacred Not Sinful Book Cover"
                className="relative rounded-2xl shadow-2xl w-full max-w-md mx-auto transform group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            
            {/* Right: Content */}
            <div className="text-white space-y-8 animate-fade-in">
              <div>
                <div className="inline-block mb-4">
                  <span className="px-4 py-2 bg-[#ffd700]/20 border border-[#ffd700]/30 rounded-full text-[#ffd700] text-sm font-semibold">
                    PRE-ORDER NOW
                  </span>
                </div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                  <span className="text-[#ffd700]">SACRED</span><br />
                  <span className="text-white">NOT SINFUL</span>
                </h1>
                <p className="text-xl text-gray-300 mb-4">
                  A Biblical Response to the Black Greek Letter Organization Debate
                </p>
                <p className="text-lg text-purple-300 italic">
                  By Dr. Lyman A. Montgomery, III
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-[#ffd700] mt-1 flex-shrink-0" />
                  <p className="text-gray-200">Clarity without compromise</p>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-[#ffd700] mt-1 flex-shrink-0" />
                  <p className="text-gray-200">Hope without condemnation</p>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-6 h-6 text-[#ffd700] mt-1 flex-shrink-0" />
                  <p className="text-gray-200">Guidance without guilt</p>
                </div>
              </div>
              
              <p className="text-gray-300 leading-relaxed text-lg">
                For decades, Christians have asked: Is membership in Black Greek Letter Organizations (BGLOs) 
                compatible with biblical faith? This balanced, biblical response equips you to discern wisely, 
                live faithfully, and shine as salt and light in cultural spaces.
              </p>
            </div>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-[#ffd700]/50 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-[#ffd700] rounded-full" />
          </div>
        </div>
      </section>

      {/* Two Ways to Join Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Two Ways to Join the Movement
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Extremes have shaped the conversation around BGLOs and faith for too long. 
              It's time for balance. It's time for clarity.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Pre-Order Book Card */}
            <Card className="bg-white/5 backdrop-blur-lg border-2 border-white/10 hover:border-[#ffd700]/50 transition-all hover:shadow-[0_0_30px_rgba(255,215,0,0.3)] group">
              <CardContent className="p-8 space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-[#ffd700] to-[#ffed4e] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <BookOpen className="w-8 h-8 text-[#0a0a2e]" />
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">📖 Pre-Order the Book</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Secure your copy today and gain a fresh, biblical perspective on BGLO life.
                  </p>
                </div>
                
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
                  <p className="text-purple-300 font-semibold mb-1">Bulk Savings Available</p>
                  <p className="text-gray-300 text-sm">
                    Use code <span className="text-[#ffd700] font-bold">Sacred50</span> for 50% off 4+ copies
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Perfect for churches, small groups, and campus ministries
                  </p>
                </div>
                
                <Button 
                  size="lg"
                  className="w-full bg-[#ffd700] hover:bg-[#ffed4e] text-[#0a0a2e] font-bold text-lg py-6 shadow-lg hover:shadow-xl transition-all"
                  onClick={() => window.open('https://buy.stripe.com/5kQ7sLf5F1skbaK6Wy3ZK00', '_blank')}
                >
                  Pre-Order Now
                </Button>
              </CardContent>
            </Card>
            
            {/* Charter Member Card */}
            <Card className="bg-gradient-to-br from-purple-500/20 to-[#ffd700]/20 backdrop-blur-lg border-2 border-[#ffd700]/30 hover:border-[#ffd700]/60 transition-all hover:shadow-[0_0_40px_rgba(255,215,0,0.4)] group relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <span className="bg-[#ffd700] text-[#0a0a2e] px-3 py-1 rounded-full text-xs font-bold">
                  LIMITED OFFER
                </span>
              </div>
              
              <CardContent className="p-8 space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-white" />
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">👥 Become a Charter Member</h3>
                  <p className="text-gray-200 leading-relaxed">
                    Join the Sacred Greeks Community for teaching, fellowship, and live mentorship with Dr. Montgomery.
                  </p>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Gift className="w-5 h-5 text-[#ffd700] mt-0.5" />
                    <p className="text-white">
                      First 100 lock in <span className="text-[#ffd700] font-bold">$0/mo</span> (Reg. $49)
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Gift className="w-5 h-5 text-[#ffd700] mt-0.5" />
                    <p className="text-white">
                      <span className="text-[#ffd700] font-bold">FREE</span> copy of Sacred, Not Sinful
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Gift className="w-5 h-5 text-[#ffd700] mt-0.5" />
                    <p className="text-white">
                      Exclusive "Charter Member" badge
                    </p>
                  </div>
                </div>
                
                <Button 
                  size="lg"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-lg py-6 shadow-lg hover:shadow-xl transition-all"
                  onClick={() => window.open('https://www.skool.com/sacred-greeks-2049/about?ref=afdfd84242c144708a807b4296f6b0d5', '_blank')}
                >
                  Join Community
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Who This Book Is For */}
      <section className="py-24 bg-black/20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-12">
              Who This Book Is For
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {[
                "BGLO Members seeking biblical clarity",
                "Pastors and church leaders",
                "Parents with questions about Greek life",
                "College students exploring membership",
                "Anyone curious about faith and culture",
                "Small groups and Bible study leaders"
              ].map((audience, index) => (
                <div 
                  key={index}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-all"
                >
                  <p className="text-white font-medium text-lg">{audience}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold text-white">
              Don't Miss This Movement
            </h2>
            <p className="text-xl text-gray-300 leading-relaxed max-w-2xl mx-auto">
              Whether you're a BGLO member, pastor, parent, or simply curious, this resource equips 
              you to discern wisely, live faithfully, and shine as salt and light in cultural spaces.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button 
                size="lg"
                className="bg-[#ffd700] hover:bg-[#ffed4e] text-[#0a0a2e] font-bold text-xl px-12 py-8 shadow-2xl hover:shadow-[0_0_40px_rgba(255,215,0,0.5)] transition-all"
                onClick={() => window.open('https://buy.stripe.com/5kQ7sLf5F1skbaK6Wy3ZK00', '_blank')}
              >
                Pre-Order Now
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-white hover:text-[#0a0a2e] font-bold text-xl px-12 py-8"
                onClick={() => window.open('https://www.skool.com/sacred-greeks-2049/about?ref=afdfd84242c144708a807b4296f6b0d5', '_blank')}
              >
                Join Community
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">
            © {new Date().getFullYear()} Dr. Lyman A. Montgomery, III. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default SacredNotSinful;
