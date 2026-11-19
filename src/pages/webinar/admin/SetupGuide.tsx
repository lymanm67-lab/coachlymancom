import { useState } from "react";
import { ChevronDown } from "lucide-react";

/** Plain-language how-to for evergreen webinars and multi-day challenges, with real examples. */
export function SetupGuide() {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border bg-card">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between p-4 text-left font-semibold">
        Setup guide and examples
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="grid gap-6 px-4 pb-4 text-sm md:grid-cols-2">
          <div className="space-y-2">
            <h2 className="font-semibold">Evergreen webinar</h2>
            <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
              <li>Fill in title, subtitle, presenter and length in minutes.</li>
              <li>Upload your recorded video.</li>
              <li>Pick a schedule: Every few minutes (starts every 15 minutes), Daily times (for example 12:00, 19:00) or Fixed dates.</li>
              <li>Set the replay window, such as 48 hours.</li>
              <li>Add the offer title, link and the minute it appears.</li>
              <li>Write AI notes: key points, prices and FAQs. AI hides prices until the offer appears.</li>
              <li>Save, press Manage, then add timed moments: polls, handouts, scripted chat.</li>
              <li>Tick Published and share the page link.</li>
            </ol>
            <p className="rounded-md bg-muted p-2"><b>Example:</b> DODD Compliance Made Simple. 55 minutes, starts every 15 minutes, offer "Get the DODD Compliance Guide" at minute 45, poll at minute 10: "What is your biggest citation risk?"</p>
          </div>
          <div className="space-y-2">
            <h2 className="font-semibold">Multi-day challenge</h2>
            <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
              <li>Open the Challenges tab and create the challenge with a title and what people get.</li>
              <li>Create one webinar per day.</li>
              <li>In each webinar, pick the challenge and enter its day number (1, 2, 3).</li>
              <li>Upload each day's video and publish each day.</li>
              <li>Tick Published on the challenge and share its page link.</li>
            </ol>
            <p className="rounded-md bg-muted p-2"><b>Example:</b> From I CAN'T to I WILL 3 Day Challenge. Day 1: Name Your I CAN'T. Day 2: Build Your I WILL Plan. Day 3: Keep the Momentum. Each runs daily at 12:00 and 19:00 with a book pre-order offer.</p>
          </div>
        </div>
      )}
    </div>
  );
}
