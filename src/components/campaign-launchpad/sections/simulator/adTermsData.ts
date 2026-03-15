export interface AdTerm {
  term: string;
  definition: string;
  example: string;
  whyItMatters: string;
  platformNote?: string;
}

export interface AdTermCategory {
  category: string;
  icon: string;
  terms: AdTerm[];
}

export const AD_TERMS_DATA: AdTermCategory[] = [
  {
    category: "Performance Metrics",
    icon: "📊",
    terms: [
      {
        term: "CTR (Click-Through Rate)",
        definition: "The percentage of people who clicked your ad after seeing it.",
        example: "Your ad was shown 10,000 times and received 150 clicks → CTR = 1.5%. If you're running a lead gen ad for coaching services, a 1.5% CTR means your headline and image are resonating with about 1 in 67 viewers.",
        whyItMatters: "A higher CTR signals your ad creative and targeting are aligned. Low CTR means your message isn't grabbing attention — time to test new hooks.",
        platformNote: "Meta average: 0.9–1.5%. Google Search: 3–5%. LinkedIn: 0.4–0.65%. Don't compare across platforms — each has different norms.",
      },
      {
        term: "CPC (Cost Per Click)",
        definition: "The average amount you pay each time someone clicks your ad.",
        example: "You spent $300 on a Meta campaign and got 200 clicks → CPC = $1.50. For a coaching funnel where your landing page converts at 10%, that means each lead costs you roughly $15.",
        whyItMatters: "CPC directly impacts your cost per lead and ROI. Lower CPC = more traffic for the same budget. But cheap clicks that don't convert are worthless.",
        platformNote: "Meta: $0.50–$2.00. Google Search: $1–$5+ (varies by keyword competitiveness). LinkedIn: $5–$12 (higher but more qualified B2B traffic).",
      },
      {
        term: "CPM (Cost Per 1,000 Impressions)",
        definition: "The cost to show your ad 1,000 times, regardless of clicks.",
        example: "Your brand awareness campaign has a $12 CPM — you're paying $12 for every 1,000 eyeballs. In a competitive holiday season, this could spike to $25+ as more advertisers compete for attention.",
        whyItMatters: "CPM tells you how expensive it is to reach your audience. Rising CPM often means increased competition or narrow targeting — consider broadening your audience.",
        platformNote: "Meta: $5–$15. Google Display: $2–$10. LinkedIn: $25–$45. LinkedIn's higher CPM reflects its professional, high-intent audience.",
      },
      {
        term: "CPA (Cost Per Acquisition/Action)",
        definition: "The average cost to get one conversion — a sale, signup, or lead.",
        example: "You spent $1,000 on ads and got 25 email signups → CPA = $40. If your coaching program costs $2,500 and you close 1 in 10 leads, your actual cost to acquire a client is $400.",
        whyItMatters: "CPA is the metric that connects ad spend to revenue. If your CPA exceeds what a customer is worth, you're losing money on every conversion.",
      },
      {
        term: "ROAS (Return on Ad Spend)",
        definition: "Revenue generated for every dollar spent on ads.",
        example: "You spent $500 on ads and generated $2,000 in course sales → ROAS = 4x (or 400%). For every $1 you invested, you got $4 back. A 4x ROAS is strong for digital products.",
        whyItMatters: "ROAS is your ultimate profitability indicator. Below 2x usually means you're barely breaking even after costs. Aim for 3x+ for sustainable growth.",
        platformNote: "Track ROAS per platform separately. Meta often shows higher ROAS for impulse purchases; Google captures high-intent searches; LinkedIn drives bigger B2B deals with longer sales cycles.",
      },
      {
        term: "Conversion Rate",
        definition: "The percentage of people who completed a desired action after clicking your ad.",
        example: "100 people clicked your ad and landed on your webinar signup page. 22 registered → Conversion Rate = 22%. If only 5 registered, your landing page needs work, not your ad.",
        whyItMatters: "Separates ad performance from landing page performance. High CTR + low conversion rate = your ad promise doesn't match your landing page delivery.",
      },
    ],
  },
  {
    category: "Audience & Targeting",
    icon: "🎯",
    terms: [
      {
        term: "Lookalike Audience",
        definition: "An audience the platform creates that resembles your existing customers or leads.",
        example: "You upload your list of 500 paying coaching clients. Meta analyzes their demographics, interests, and behaviors, then finds 2 million similar people. A 1% lookalike is most similar; 5% is broader.",
        whyItMatters: "Lookalikes are often your highest-performing cold audiences because they're modeled on people who already buy from you.",
        platformNote: "Meta: 1–10% lookalikes (start with 1%). Google: 'Similar Audiences' (being phased out for AI-based targeting). LinkedIn: Predictive Audiences based on conversion data.",
      },
      {
        term: "Custom Audience",
        definition: "An audience built from your own data — email lists, website visitors, app users, or engagement.",
        example: "You create a custom audience of everyone who visited your pricing page in the last 30 days but didn't purchase. These warm prospects see a retargeting ad with a testimonial and limited-time offer.",
        whyItMatters: "Custom audiences target people who already know you — they convert at 2–5x the rate of cold audiences because trust is partially established.",
        platformNote: "Meta: Minimum 100 people. Google: Minimum 1,000 for Search, 100 for Display. LinkedIn: Minimum 300 matched members.",
      },
      {
        term: "Retargeting (Remarketing)",
        definition: "Showing ads to people who have already interacted with your brand — visited your site, watched a video, or engaged with content.",
        example: "Someone watched 75% of your Facebook Live about leadership coaching but didn't sign up. They now see an ad: 'Still thinking about leveling up? Here's what our graduates say…' with a testimonial carousel.",
        whyItMatters: "Only 2–3% of first-time visitors convert. Retargeting brings back the other 97% when they're ready to act.",
        platformNote: "Meta: Pixel-based + engagement retargeting. Google: Tag-based across Display, YouTube, Search. LinkedIn: Insight Tag for website retargeting.",
      },
      {
        term: "Interest Targeting",
        definition: "Reaching people based on their hobbies, behaviors, and topics they engage with on the platform.",
        example: "You target people interested in 'Business Coaching,' 'Personal Development,' and 'Tony Robbins' on Meta. This reaches people who've liked related pages, joined groups, or engaged with similar content.",
        whyItMatters: "Interest targeting is your starting point for cold audiences, but it's broad. Layer interests together and exclude irrelevant groups to sharpen results.",
      },
      {
        term: "Exclusion Audience",
        definition: "People you deliberately remove from seeing your ad — existing customers, recent converters, or irrelevant groups.",
        example: "You're running a 'first client' discount offer. You exclude everyone who's already purchased to avoid giving discounts to existing customers and wasting budget on people who've already converted.",
        whyItMatters: "Without exclusions, you waste 10–30% of budget showing ads to the wrong people. Always exclude recent converters from acquisition campaigns.",
      },
    ],
  },
  {
    category: "Budget & Bidding",
    icon: "💰",
    terms: [
      {
        term: "Daily Budget",
        definition: "The maximum amount you're willing to spend per day on a campaign or ad set.",
        example: "You set a $50/day budget for your lead gen campaign. Meta may spend $55 one day and $45 the next, but your weekly average won't exceed $50/day × 7 = $350.",
        whyItMatters: "Daily budgets give you control and flexibility to adjust quickly. Start with $20–$50/day when testing, then scale winners.",
        platformNote: "Meta: Flexible daily spend (can exceed by up to 25%). Google: Spend can be up to 2x daily budget on high-traffic days.",
      },
      {
        term: "Lifetime Budget",
        definition: "A total budget for the entire duration of a campaign, which the platform paces automatically.",
        example: "You have a 2-week webinar promotion with a $700 lifetime budget. Meta distributes spending across 14 days, spending more on high-opportunity days and less on slow ones.",
        whyItMatters: "Best for time-bound promotions. The platform optimizes delivery timing, often outperforming daily budgets for short campaigns.",
      },
      {
        term: "Bid Cap",
        definition: "The maximum amount you'll pay for a single result (click, conversion, etc.).",
        example: "You set a $10 bid cap for leads. The platform won't pay more than $10 per lead, but you may get fewer leads if the market rate is higher. If competitors are bidding $15, you'll miss some auctions.",
        whyItMatters: "Bid caps control costs but can limit delivery. Use when you have a hard CPA ceiling; otherwise, let the platform optimize.",
      },
      {
        term: "Cost Cap",
        definition: "Tells the platform your target average cost per result — it will try to stay at or below this average.",
        example: "You set a $25 cost cap for webinar registrations. Some leads may cost $30, others $18, but the platform aims for a $25 average. More flexible than bid cap, with better delivery.",
        whyItMatters: "Cost cap balances cost control with volume. It's the recommended bidding strategy for most advertisers after the testing phase.",
        platformNote: "Meta: Cost cap available. Google: Equivalent is 'Target CPA.' LinkedIn: Manual CPC bidding is most common.",
      },
      {
        term: "Target CPA (tCPA)",
        definition: "A Google Ads smart bidding strategy where you set your desired cost per conversion and Google's AI optimizes bids automatically.",
        example: "You set a target CPA of $35 for consultation bookings. Google adjusts bids in real-time — bidding higher for searches likely to convert and lower for long shots. After 30+ conversions, the algorithm is well-trained.",
        whyItMatters: "Requires conversion history to work well (30+ conversions/month recommended). Powerful once trained, but can overspend during the learning phase.",
        platformNote: "Primarily a Google Ads feature. Meta equivalent: Cost Cap. LinkedIn: Not available — use manual bidding.",
      },
    ],
  },
  {
    category: "Creative & Copy",
    icon: "🎨",
    terms: [
      {
        term: "Primary Text (Body Copy)",
        definition: "The main text block above the image/video in a social ad — your persuasion zone.",
        example: "\"I spent 3 years burning through coaches who gave me theory. Then I found a framework that actually worked. In 90 days, I went from 0 clients to a waitlist. Here's the exact system…\" — This story-driven opener stops the scroll.",
        whyItMatters: "Your primary text does the heavy selling. Lead with a hook (first 125 characters are visible before 'See More'), then build desire, then call to action.",
        platformNote: "Meta: 125 chars visible before truncation. Google: No primary text (uses headlines + descriptions). LinkedIn: 150 chars visible in feed.",
      },
      {
        term: "Headline",
        definition: "The bold text below your ad image/video — typically the offer or value proposition.",
        example: "\"Free Coaching Blueprint — Download Now\" is clear and action-oriented. Compare to \"Welcome to Our Page\" which says nothing. Headlines should answer: 'What do I get and what do I do?'",
        whyItMatters: "Headlines are often the first thing read after the image catches attention. Weak headlines kill conversion even with great visuals.",
        platformNote: "Meta: 40 chars recommended. Google Search: 30 chars per headline (up to 15 headlines in RSAs). LinkedIn: 70 chars max.",
      },
      {
        term: "CTA (Call to Action)",
        definition: "The button or instruction telling people what to do next — Learn More, Sign Up, Book Now, etc.",
        example: "An ebook download ad uses 'Download' CTA. A webinar registration uses 'Sign Up.' A consultation booking uses 'Book Now.' Match your CTA to the commitment level — 'Learn More' for cold audiences, 'Buy Now' for warm.",
        whyItMatters: "The wrong CTA creates friction. 'Buy Now' on a cold audience scares people away. 'Learn More' on a retargeting ad is too weak. Match CTA intensity to audience warmth.",
      },
      {
        term: "Ad Format",
        definition: "The visual structure of your ad — single image, carousel, video, collection, or story/reel.",
        example: "A carousel ad showing 5 client transformation stories, each card with a before/after and quote, ending with a 'Your Turn' CTA card. Carousels get 72% more engagement than single images on Meta.",
        whyItMatters: "Format affects engagement, cost, and storytelling ability. Video builds trust fastest. Carousels drive engagement. Single images are easiest to test.",
      },
      {
        term: "Creative Fatigue",
        definition: "When your audience has seen your ad too many times, causing declining performance — lower CTR, higher CPC.",
        example: "Your ad performed great for 2 weeks (2.1% CTR) but now shows 0.8% CTR and rising costs. The frequency is at 4.5 (people have seen it 4–5 times). Time to rotate in fresh creative while pausing the tired one.",
        whyItMatters: "Even great ads expire. Plan to refresh creative every 2–4 weeks. Monitor frequency — above 3.0 for cold audiences signals fatigue.",
        platformNote: "Meta: Check Frequency metric. Google: Monitor impression share and CTR trends. LinkedIn: Smaller audiences fatigue faster.",
      },
    ],
  },
  {
    category: "Tracking & Attribution",
    icon: "🔍",
    terms: [
      {
        term: "Pixel (Tracking Pixel)",
        definition: "A small piece of code installed on your website that tracks visitor actions and reports them back to the ad platform.",
        example: "You install the Meta Pixel on your coaching site. Now when someone clicks your ad, visits your pricing page, and books a call, Meta knows that click led to a conversion — and optimizes to find more people like them.",
        whyItMatters: "Without a pixel, you're flying blind. The pixel is what allows the platform to optimize delivery, build retargeting audiences, and measure true ROI.",
        platformNote: "Meta: Meta Pixel + Conversions API. Google: Google Tag (gtag.js). LinkedIn: LinkedIn Insight Tag. Install ALL relevant pixels before running ads.",
      },
      {
        term: "Conversion Window",
        definition: "The time period after someone sees or clicks your ad during which a conversion is attributed to that ad.",
        example: "With a 7-day click window: Someone clicks your ad Monday, browses your site, leaves, then signs up Thursday — that conversion counts. With a 1-day window, it wouldn't. Longer windows capture more conversions but may over-attribute.",
        whyItMatters: "Your conversion window affects how many conversions your campaigns report. Shorter windows are more conservative; longer windows capture delayed decisions.",
        platformNote: "Meta default: 7-day click, 1-day view. Google: 30-day click default. LinkedIn: 30-day click, 7-day view. Match your window to your sales cycle length.",
      },
      {
        term: "UTM Parameters",
        definition: "Tags added to your URLs that tell analytics tools where traffic came from — source, medium, campaign, content, and term.",
        example: "yoursite.com/webinar?utm_source=meta&utm_medium=paid&utm_campaign=spring_launch&utm_content=testimonial_video — This tells Google Analytics exactly which ad, on which platform, in which campaign drove each visit.",
        whyItMatters: "UTMs are your source of truth for cross-platform tracking. Without them, you can't tell which specific ad drove which results in your analytics dashboard.",
      },
      {
        term: "Attribution Model",
        definition: "The rule that determines which ad touchpoint gets credit for a conversion when a customer interacted with multiple ads.",
        example: "A prospect: (1) clicks your Google ad, (2) sees your Meta retargeting ad, (3) clicks your email, (4) buys. Last-click gives all credit to email. First-click credits Google. Data-driven splits credit proportionally.",
        whyItMatters: "Your attribution model determines which channels look profitable. Wrong attribution = wrong budget decisions. Most platforms default to self-serving models (they credit themselves).",
        platformNote: "Meta: Defaults to last-click within Meta. Google: Data-driven attribution default. Always cross-reference with Google Analytics for a neutral view.",
      },
      {
        term: "View-Through Conversion",
        definition: "A conversion that happens after someone saw (but didn't click) your ad, then later converted through another path.",
        example: "Someone scrolls past your Instagram ad for a leadership workshop. Two days later, they Google your name and register directly. Meta counts this as a view-through conversion. Did the ad actually influence them? Probably — but it's debated.",
        whyItMatters: "View-through conversions can inflate your reported results. Some are legitimate influence; others are coincidence. Use 1-day view windows and take view-throughs with a grain of salt.",
      },
    ],
  },
];
