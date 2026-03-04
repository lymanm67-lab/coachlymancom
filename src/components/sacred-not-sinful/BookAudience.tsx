import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";

const audiences = [
  "BGLO Members seeking biblical clarity",
  "Pastors and church leaders",
  "Parents with questions about Greek life",
  "College students exploring membership",
  "Anyone curious about faith and culture",
  "Small groups and Bible study leaders",
];

const BookAudience = () => (
  <section className="py-24 bg-black/20">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-12 text-center">
          Who This Book Is For
        </h2>
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 grid md:grid-cols-2 gap-6">
            {audiences.map((audience, index) => (
              <div 
                key={index}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-all"
              >
                <p className="text-white font-medium text-lg">{audience}</p>
              </div>
            ))}
          </div>
          <div className="hidden lg:block">
            <div className="rounded-2xl overflow-hidden border-2 border-[#ffd700]/20 shadow-2xl">
              <img
                src={drLymanHeadshot}
                alt="Dr. Lyman A. Montgomery, author"
                className="w-full h-auto object-cover"
                loading="lazy"
                width={600}
                height={600}
              />
            </div>
            <p className="text-center text-sm text-gray-400 mt-3 font-medium">
              Dr. Lyman A. Montgomery, III
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default BookAudience;
