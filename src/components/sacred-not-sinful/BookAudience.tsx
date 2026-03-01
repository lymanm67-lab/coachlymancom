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
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-12">
          Who This Book Is For
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {audiences.map((audience, index) => (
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
);

export default BookAudience;
