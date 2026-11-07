import { Link } from "react-router-dom";
import EBNShell from "@/components/ebn/EBNShell";
import EBNSeo from "@/components/ebn/EBNSeo";
import { EBN_LINKS } from "@/lib/ebnLinks";

const BENEFITS = [
  { title: "Alumni directory", body: "Find Bobcats by industry, employer, city and grad decade. Listing is opt-in and visible only to signed in members.", to: "/ebn/my-hub", cta: "Open My Hub" },
  { title: "Mentoring", body: "Mark yourself open to mentoring or looking for a mentor, then connect directly through the directory.", to: "/ebn/my-hub", cta: "Set my mentoring status" },
  { title: "Bobcat Businesses", body: "Support and get discovered through our directory of Black-owned businesses led by Ohio University alumni in Akron and Canton.", to: "/ebn/businesses", cta: "Browse businesses" },
  { title: "Monthly meetings", body: "Network every second Wednesday at 7 PM Eastern on Zoom, with no meetings in July or December.", to: "/ebn/agendas", cta: "See agendas" },
  { title: "Scholarship impact", body: "Your dues and gifts support the Urban Scholars endowment for students from our region.", to: "/ebn/scholarship", cta: "Learn more" },
  { title: "Events and T-BAR", body: "Member access to local events, volunteer roles and the T-BAR reunion.", to: "/ebn/events", cta: "View events" },
];

export default function EBNBenefits() {
  return (
    <EBNShell title="Member Benefits">
      <EBNSeo page="benefits" />
      <h1 className="text-3xl font-extrabold">Member Benefits</h1>
      <p className="mt-2 max-w-2xl text-emerald-100">Everything you get as an Akron/Canton Ebony Bobcat Network member.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BENEFITS.map((b) => (
          <div key={b.title} className="flex flex-col rounded-2xl border border-emerald-800 bg-emerald-950/60 p-5">
            <h2 className="text-lg font-bold">{b.title}</h2>
            <p className="mt-2 flex-1 text-sm text-emerald-100">{b.body}</p>
            <Link to={b.to} className="mt-4 font-semibold underline">{b.cta} →</Link>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-4">
        <a href={EBN_LINKS.bobcatNetwork} target="_blank" rel="noopener noreferrer" className="underline">Join the OU Bobcat Network</a>
        <a href={EBN_LINKS.dues} target="_blank" rel="noopener noreferrer" className="underline">Pay dues</a>
      </div>
    </EBNShell>
  );
}
