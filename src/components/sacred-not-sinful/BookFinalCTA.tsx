import { Button } from "@/components/ui/button";

const BookFinalCTA = () => (
  <>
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

    <footer className="border-t border-white/10 py-8">
      <div className="container mx-auto px-4 text-center">
        <p className="text-gray-400">
          © {new Date().getFullYear()} Dr. Lyman A. Montgomery, III. All rights reserved.
        </p>
      </div>
    </footer>
  </>
);

export default BookFinalCTA;
