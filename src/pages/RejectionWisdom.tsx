import { Helmet } from "react-helmet-async";
import { useState, useRef } from "react";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { Button } from "@/components/ui/button";
import { Volume2, Pause, Play, Lock, Headphones, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

interface WisdomTrack {
  id: string;
  title: string;
  description: string;
  script: string;
  duration: string;
  framework: string;
  tier: "free" | "premium";
}

const WISDOM_TRACKS: WisdomTrack[] = [
  {
    id: "w1",
    title: "Rejection Is Redirection",
    description: "Why every 'no' is actually a compass pointing you toward your 'yes.'",
    script: `Let me ask you something. When was the last time someone told you no, and you treated it like a dead end? Most people do. They hear no, and they stop. They turn around. They retreat.

But what if I told you that every single no you've ever received was actually a compass? Not a wall, a compass. Pointing you toward your yes.

In the CAN'T Model, the T stands for Trust. And here's what trust looks like when it's broken by rejection: you stop trusting the process. You stop trusting yourself. You start believing that the rejection is proof that you're not good enough, not ready, not worthy.

But that's the lie. The truth is, rejection doesn't mean you're on the wrong path. It means you're on a path at all. People who never get rejected are people who never ask for anything. They never put themselves out there. They never take the shot.

So the next time someone tells you no, I want you to pause. Don't react. Don't retreat. Ask yourself: what is this no redirecting me toward? What door is it closing so a better one can open?

Rejection is not your enemy. It's your navigation system. Trust it.`,
    duration: "2:30",
    framework: "CAN'T Model — Trust",
    tier: "free",
  },
  {
    id: "w2",
    title: "The Closed Fist vs. Open Hand",
    description: "The F.I.S.T. framework teaches you to open your hand.",
    script: `When rejection hits, what does your body do? It clenches. Your jaw tightens. Your shoulders rise. Your fists close. It's instinct. It's protection. But it's also a trap.

The F.I.S.T. framework isn't about fighting back. It's about learning to open your fist. Let me walk you through it.

F is for Facts. What actually happened? Not what you think happened. Not the story your mind created. The raw, observable facts. Someone said no. An email went unanswered. A deal fell through.

I is for Interpretation. This is where the damage happens. Your mind takes those facts and wraps them in a narrative. They said no because I'm not good enough. They didn't respond because I don't matter. That's not truth. That's interpretation.

S is for Story. When you repeat that interpretation enough times, it becomes your story. It becomes part of your identity. I'm the person who always gets rejected. I'm not built for this.

T is for Truth. And truth is where freedom lives. The truth separates what happened from what you decided it meant. The truth says: they said no. That's it. Everything else, you added.

So here's your practice. The next time rejection clenches your fist, walk through F.I.S.T. Get to the truth. And then, open your hand.`,
    duration: "3:15",
    framework: "F.I.S.T. Framework",
    tier: "free",
  },
  {
    id: "w3",
    title: "The Mask You Wear to Work",
    description: "The Performer mask and what happens when you stop performing.",
    script: `Every morning, millions of people put on a mask before they leave the house. Not a physical one. An emotional one. And the most common mask in the professional world is the Performer.

The Performer mask says: if I achieve enough, nobody can reject the real me, because nobody will ever see the real me. They'll only see my results. My titles. My wins.

Sound familiar?

The Performer works eighty hours a week, not because they love the work, but because they're terrified of what happens when the work stops. Without the achievements, who are they? Without the applause, do they exist?

Here's the painful truth: the Performer mask is the most socially rewarded mask. People praise you for wearing it. Your boss loves it. Your LinkedIn network celebrates it. But underneath, you're exhausted. You're performing for approval, not purpose.

So what happens when you take the mask off? What if your next rejection is actually permission to stop performing? Permission to show up as you, not as your resume?

The first step is awareness. Name the mask. Say it out loud: I am wearing the Performer mask right now. That simple act of recognition begins to shatter it.

Your value is not your output. Your worth is not your work. Take the mask off. Let them see you.`,
    duration: "4:00",
    framework: "Shattered Masks — Performer",
    tier: "free",
  },
  {
    id: "w4",
    title: "The Cost of Not Asking",
    description: "We calculate the cost of rejection but never the cost of silence.",
    script: `The C in CAN'T stands for Cost. And here's how most people use it: they calculate the cost of rejection. What if they say no? What if I look foolish? What if I lose the relationship?

But here's the question nobody asks: what is the cost of NOT asking?

Think about it. Every promotion you didn't pursue. Every relationship you didn't initiate. Every idea you didn't pitch. Every boundary you didn't set. Those aren't neutral decisions. Those are rejections you gave yourself.

When you don't ask, you've already been told no. You just did it to yourself. And that's the most expensive rejection of all, because it comes without any data, any feedback, any chance of a different outcome.

The real cost calculation looks like this: the cost of asking and being told no is temporary discomfort. The cost of not asking is permanent regret and compound interest on unlived potential.

So I want you to make a list right now. Three things you've been avoiding because the cost feels too high. Then ask yourself: what is the cost of another month, another year, another decade of not asking?

Silence is not safety. Silence is the most expensive rejection you'll ever experience.`,
    duration: "2:45",
    framework: "CAN'T Model — Cost",
    tier: "premium",
  },
  {
    id: "w5",
    title: "100 Rejections: The Science",
    description: "Why psychologists prescribe rejection exposure therapy.",
    script: `Let me tell you about a field of psychology called exposure therapy. The basic principle is simple: the thing you fear loses its power when you face it repeatedly.

Phobia of spiders? You gradually expose yourself to spiders until the fear response diminishes. Fear of heights? You practice being in elevated places until your nervous system recalibrates.

Rejection works the same way. And that's exactly what the 100 Rejections Challenge is built on.

When you log your first rejection, your amygdala, the brain's fear center, fires hard. Your cortisol spikes. Your heart rate increases. Your body treats a social no the same way it treats a physical threat.

But here's what the research shows: by your tenth rejection, that amygdala response starts to weaken. By your twenty-fifth, you begin to process rejection cognitively instead of emotionally. By your fiftieth, you start seeking rejection out, because you've trained your brain to see it as data instead of danger.

By one hundred, rejection has become a reflex you manage, not a force that manages you.

This isn't motivation. This is neuroscience. Your brain literally rewires itself through repeated exposure. The neural pathways that associate rejection with threat begin to atrophy, and new pathways that associate rejection with growth take their place.

So every rejection you log isn't just a number. It's a neural rep. And a hundred reps builds an unshakeable mind.`,
    duration: "5:00",
    framework: "100 Rejections Challenge",
    tier: "premium",
  },
  {
    id: "w6",
    title: "When Family Doesn't Believe",
    description: "How to hold your vision without holding a grudge.",
    script: `The hardest rejections don't come from strangers. They come from the people who are supposed to believe in you the most. Your parents. Your siblings. Your spouse. The people at the dinner table.

When your family dismisses your dream, it cuts differently. It's not a professional no. It's personal. It's primal. It says: the people who know me best don't think I can do this.

But here's what I need you to understand: family rejection is almost never about you. It's about them. It's about their fears, their unfinished dreams, their comfort zones. When your mother says be realistic, she's usually saying I'm scared for you, and I don't know how to say that.

So how do you hold your vision without holding a grudge? Three steps.

First, separate the love from the opinion. Your family can love you deeply and still be wrong about your potential. Both things can be true.

Second, stop seeking their permission. You don't need your father's approval to build your business. You don't need your sibling's validation to change careers. Permission is something you give yourself.

Third, lead by example. The best response to family doubt is quiet, consistent action. Over time, your results will speak louder than their concerns.

Hold your vision. Release the grudge. They'll come around when they see who you're becoming.`,
    duration: "3:30",
    framework: "Domain: Family",
    tier: "free",
  },
  {
    id: "w7",
    title: "The Pleaser's Prison",
    description: "Every false yes is a rejection of yourself.",
    script: `The Pleaser mask is the most invisible mask of all. Because from the outside, the Pleaser looks like the kindest person in the room. They say yes to everything. They accommodate everyone. They never rock the boat.

But here's the truth about the Pleaser: every time you say yes to someone else to avoid their rejection, you are saying no to yourself. Every false yes is a rejection of your own needs, your own boundaries, your own voice.

The Pleaser's prison works like this: you agree to things you don't want to do. You absorb other people's emotions as your responsibility. You smile when you're angry. You say of course when you mean absolutely not.

And the worst part? The more you please, the less people actually know you. Because you're not showing up as yourself. You're showing up as whoever they need you to be.

Breaking out of the Pleaser's prison starts with one word: no. Not a cruel no. Not an angry no. A kind, honest, boundaried no.

No, I can't take that on this week. No, that doesn't work for my schedule. No, I disagree, and here's what I think instead.

Every no you speak on behalf of yourself is a yes to your own integrity. And that is the bravest thing a former Pleaser can do.`,
    duration: "3:00",
    framework: "Shattered Masks — Pleaser",
    tier: "premium",
  },
  {
    id: "w8",
    title: "From Interpretation to Truth",
    description: "Slow down between what happened and what you decided it means.",
    script: `Your mind creates stories at the speed of light. Something happens, a rejection, a dismissal, a silence, and before you can even take a breath, your brain has already written a three-act play about what it means.

They didn't call back. That means they don't value me. Which means I'm not good enough. Which means I'll never succeed. All of that happens in about two seconds.

But here's the F.I.S.T. insight that changes everything: there is a space between interpretation and truth. And in that space lives your power.

Interpretation is the story your mind creates automatically. It's fast. It's emotional. And it's almost always wrong, or at least, incomplete.

Truth requires you to slow down. To ask: is that actually what happened? Or is that what I decided happened based on my fears, my history, my insecurities?

Here's a practice I want you to try. The next time you feel the sting of rejection, write down two things. First: what actually happened, in objective terms. He said no to the proposal. She didn't respond to my text for three days.

Second: what I decided it meant. He thinks my work is mediocre. She doesn't care about me.

Then look at the gap between those two statements. That gap is where your freedom lives. The facts are small. The interpretations are enormous. And the truth, the actual truth, is usually somewhere much more nuanced than either one.

Slow down. The space between interpretation and truth is where courage is built.`,
    duration: "4:15",
    framework: "F.I.S.T. — Interpretation to Truth",
    tier: "premium",
  },
  {
    id: "w9",
    title: "Authority Is Not Permission",
    description: "Courage doesn't wait for permission.",
    script: `The A in CAN'T stands for Authority. And it sounds like this: I can't do that because I don't have the authority. I need my boss to approve it. I need my partner to agree. I need someone, anyone, to give me permission.

But here's the breakthrough: authority is not permission. Permission is something you seek from others. Authority is something you claim for yourself.

Think about every leader you admire. Did they wait for someone to give them authority? Did Martin Luther King wait for permission to lead a movement? Did your favorite entrepreneur wait for approval to start a company?

No. They saw something that needed to change, and they gave themselves the authority to act.

Now I'm not saying ignore your boss or defy your organization. I'm saying stop using lack of authority as a shield against rejection. Because most of the time, the authority you think you're missing, you actually already have.

You have the authority to speak up in a meeting. You have the authority to pitch an idea. You have the authority to set a boundary. You have the authority to say what you really think.

The question is never do I have authority. The question is: am I willing to exercise it and accept the possibility of rejection?

Authority is not given. It is taken. And the moment you take it, you stop waiting for someone else to validate your right to act.`,
    duration: "2:50",
    framework: "CAN'T Model — Authority",
    tier: "free",
  },
  {
    id: "w10",
    title: "The Daily Courage Habit",
    description: "One micro-rejection per day, and the compound interest of courage.",
    script: `I want to introduce you to the most powerful habit you've never tried: one micro-rejection per day.

Here's how it works. Every single day, for thirty days, you intentionally put yourself in a situation where you might be told no. Not a life-changing situation. A small one.

Day one: ask a stranger for a recommendation. Day two: negotiate a price you normally wouldn't. Day three: disagree with someone in a meeting. Day four: ask for a table upgrade at a restaurant. Day five: pitch an idea you've been sitting on.

These aren't grand gestures. They're micro-doses of rejection. And just like compound interest in finance, they add up in ways you can't see at first but become undeniable over time.

Here's the math of courage. One micro-rejection per day is seven per week. Thirty per month. Three hundred and sixty-five per year. Each one slightly weakens the fear response. Each one slightly strengthens the courage muscle.

After thirty days, you'll notice something strange. You'll stop avoiding situations where rejection is possible. You'll start seeking them out. Not because you enjoy pain, but because you've rewired your relationship with discomfort.

The daily courage habit doesn't require motivation. It requires a decision. Every morning, ask yourself: what is my one courageous ask today? Then do it. Log it. Move on.

That's it. One ask. One day. Repeated until courage becomes automatic. That is the compound interest of courage. And it pays dividends for the rest of your life.`,
    duration: "3:45",
    framework: "Daily Courage Loop",
    tier: "premium",
  },
];

export default function RejectionWisdom() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playTrack = async (track: WisdomTrack) => {
    if (track.tier === "premium") {
      toast.info("Premium track — upgrade to Audio Library Premium for full access.", { action: { label: "Learn More", onClick: () => window.location.href = "/audio-library/subscribe" } });
      return;
    }

    if (playingId === track.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }

    setLoadingId(track.id);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            text: track.script,
            voiceId: "gyXGf6WExgNvq2dyemv3",
          }),
        }
      );

      if (!response.ok) throw new Error("TTS failed");

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setPlayingId(null);
      await audio.play();
      setPlayingId(track.id);
    } catch (e) {
      console.error("TTS error:", e);
      toast.error("Could not generate audio. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  const freeTracks = WISDOM_TRACKS.filter(t => t.tier === "free");
  const premiumTracks = WISDOM_TRACKS.filter(t => t.tier === "premium");

  return (
    <RRALayout>
      <Helmet>
        <title>Audio Wisdom — The Rejection Advantage™</title>
        <meta name="description" content="Short narrated lessons on rejection resilience by Dr. Lyman Montgomery. CAN'T Model, F.I.S.T. Framework, and Shattered Masks teachings." />
      </Helmet>

      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Audio Wisdom Series</h1>
          <p className="text-white/40 text-sm">Full narrated lessons on rejection resilience — in <span className="text-amber-400">Dr. Lyman's voice</span>.</p>
        </div>

        {/* Free tracks */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">Free Lessons</h2>
          <div className="space-y-3">
            {freeTracks.map(track => (
              <motion.div key={track.id} whileHover={{ scale: 1.005 }} className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-amber-500/15 transition-all">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => playTrack(track)}
                    disabled={loadingId === track.id}
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity"
                  >
                    {loadingId === track.id ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : playingId === track.id ? (
                      <Pause className="w-4 h-4 text-white" />
                    ) : (
                      <Play className="w-4 h-4 text-white ml-0.5" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm mb-0.5">{track.title}</h3>
                    <p className="text-white/40 text-xs line-clamp-2 mb-1">{track.description}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] px-2 py-0.5 rounded border border-amber-500/20 bg-amber-500/10 text-amber-400">{track.framework}</span>
                      <span className="text-[10px] text-white/20 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{track.duration}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Premium tracks */}
        <div>
          <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Lock className="w-3 h-3" /> Premium Lessons
          </h2>
          <div className="space-y-3">
            {premiumTracks.map(track => (
              <motion.div key={track.id} whileHover={{ scale: 1.005 }} className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] opacity-70 hover:opacity-90 transition-all">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => playTrack(track)}
                    className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0"
                  >
                    <Lock className="w-4 h-4 text-white/30" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm mb-0.5">{track.title}</h3>
                    <p className="text-white/40 text-xs line-clamp-2 mb-1">{track.description}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] px-2 py-0.5 rounded border border-white/10 text-white/30">{track.framework}</span>
                      <span className="text-[10px] text-white/20 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{track.duration}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 text-center">
            <Headphones className="w-8 h-8 text-amber-400 mx-auto mb-3" />
            <p className="text-sm text-white/60 mb-3">Unlock all premium wisdom tracks with Audio Library Premium</p>
            <a href="/audio-library/subscribe">
              <Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-sm">
                View Plans
              </Button>
            </a>
          </div>
        </div>
      </div>
    </RRALayout>
  );
}
