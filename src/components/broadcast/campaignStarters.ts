// Built-in starting points for new broadcast campaigns.
// Each starter fills the create form; everything stays editable afterward.

import { ROOTS_STARTER } from "./templates/rootsRoundtables";
import { BRETT_STARTER } from "./templates/brettGuide";
import { PODCAST_INVITE_STARTER } from "./templates/podcastInvite";
import { NATHAN_STARTER } from "./templates/nathanHenry";

export type CampaignStarter = {
  id: string;
  label: string;
  description: string;
  subject: string;
  tags?: string;
  excludeTags?: string;
  /** Plain text body: blank lines become paragraphs, wrapped in the branded layout. */
  body: string;
  /** Optional pre-built HTML body. When set, the builder switches to HTML mode. */
  html_body?: string;
  /** Editor mode to open when this starter is selected. */
  mode?: "text" | "html";
};


export const CAMPAIGN_STARTERS: CampaignStarter[] = [
  NATHAN_STARTER,
  PODCAST_INVITE_STARTER,
  BRETT_STARTER,
  ROOTS_STARTER,
  {
    id: "partner-swap",
    label: "Partner swap intro",
    description: "Introduce a partner and point to their free resource.",
    subject: "Two questions that can change everything",
    excludeTags: "ebn",
    body: `Hi {{name}},

I want to introduce you to someone I trust.

[Partner name] has spent years helping people [result they create]. When we talked last week, two questions came up that I have not stopped thinking about.

Here is the free resource they put together for you: [link]

Grab it, use it, and tell me what shifts.

Dr. Lyman Montgomery`,
  },
  {
    id: "value-newsletter",
    label: "Weekly value newsletter",
    description: "One lesson, one action step, one soft CTA.",
    subject: "The one move that changes your week",
    body: `Hi {{name}},

Here is the idea for this week: [one sentence lesson].

Why it matters: [two or three sentences of context].

Your action step: [a single specific thing they can do in ten minutes].

If you want help building this into your business, reply to this email and tell me where you are stuck.

Dr. Lyman Montgomery`,
  },
  {
    id: "followup-reminder",
    label: "Follow-up reminder",
    description: "Second touch for anyone who did not click the first email.",
    subject: "Did you grab the guide?",
    body: `Hi {{name}},

Quick nudge in case the last email got buried.

[Resource name] is still free and still takes about ten minutes to work through: [link]

Here is what people are telling me they got out of it: [one short proof point].

Dr. Lyman Montgomery`,
  },
  {
    id: "event-invite",
    label: "Event or webinar invite",
    description: "Date, time, promise, and a single registration link.",
    subject: "You are invited: [event name]",
    body: `Hi {{name}},

I am hosting [event name] on [day, date] at [time] Eastern.

What you will walk away with:

1. [outcome one]
2. [outcome two]
3. [outcome three]

Save your seat here: [link]

Seats are limited, so grab yours before it fills.

Dr. Lyman Montgomery`,
  },
  {
    id: "offer-launch",
    label: "Offer or pre-order push",
    description: "Story, offer, deadline, and clear CTA.",
    subject: "Pre-order From I CANT to I WILL",
    body: `Hi {{name}},

[One short story or observation that sets up the problem.]

That is exactly why I wrote From I CANT to I WILL, and pre-orders are open now.

When you pre-order today you also get [bonus].

Pre-order here: https://www.coachlyman.com/preorder-i-will

Dr. Lyman Montgomery`,
  },
];
