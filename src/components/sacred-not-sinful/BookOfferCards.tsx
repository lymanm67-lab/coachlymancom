import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, Gift } from "lucide-react";

const BookOfferCards = () => (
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
              {[
                { text: <>First 100 lock in <span className="text-[#ffd700] font-bold">$0/mo</span> (Reg. $49)</> },
                { text: <><span className="text-[#ffd700] font-bold">FREE</span> copy of Sacred, Not Sinful</> },
                { text: <>Exclusive "Charter Member" badge</> },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Gift className="w-5 h-5 text-[#ffd700] mt-0.5" />
                  <p className="text-white">{item.text}</p>
                </div>
              ))}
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
);

export default BookOfferCards;
