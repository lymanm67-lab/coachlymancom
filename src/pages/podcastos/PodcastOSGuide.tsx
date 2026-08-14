import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import StudioShell from "@/components/podcastos/StudioShell";
import {
  Upload,
  Wand2,
  Scissors,
  Sparkles,
  Film,
  Rss,
  Share2,
  BarChart3,
  Mic,
  CheckCircle2,
} from "lucide-react";

type Step = {
  n: number;
  title: string;
  icon: React.ElementType;
  where: string;
  body: string[];
  tips?: string[];
};

const STEPS: Step[] = [
  {
    n: 1,
    title: "Create the episode and upload your files",
    icon: Upload,
    where: "New episode",
    body: [
      "Click New episode in the top right, then name the episode and pick the show it belongs to.",
      "Drop your video file in the Video box and your audio file in the Audio box. Zoom exports two separate files, so upload both. The audio track is what gets transcribed and cleaned, and the video track is what gets cut and enhanced.",
      "If you only have audio, upload it in the Audio box and leave Video empty. You will still get a transcript, show notes, clips, and an audio episode.",
      "Wait for both uploads to finish, then click Create episode. You land in the workspace for that episode.",
    ],
    tips: [
      "Use the highest quality original files you have. Do not upload a file that was already compressed for social.",
      "Long files are fine. Uploads run in the background, so keep the tab open until the progress bars complete.",
    ],
  },
  {
    n: 2,
    title: "Transcribe and let Autopilot do the first pass",
    icon: Wand2,
    where: "Workspace, Transcript tab",
    body: [
      "Click Transcribe. The audio is turned into a time coded, speaker labeled transcript.",
      "Click Run Autopilot to chain the whole first pass in one shot: transcript cleanup, title options, show notes, chapters, a summary, quote cards, and suggested short clips.",
      "Review the transcript for names, brands, and acronyms. Fixing a name here fixes it everywhere downstream because show notes and clips are generated from the transcript.",
    ],
    tips: [
      "Autopilot is a draft, not a decision. Everything it writes is editable.",
    ],
  },
  {
    n: 3,
    title: "Edit by editing the words",
    icon: Scissors,
    where: "Workspace, Transcript tab",
    body: [
      "Delete a sentence in the transcript and the matching audio and video are removed from the episode. There is no waveform scrubbing required.",
      "Use Remove filler words to strip ums, uhs, and long dead air across the whole episode in one click.",
      "Highlight any passage and mark it as a clip to send it to the Clips list.",
      "Use the preview player at any time to hear the edit before you commit to a render.",
    ],
    tips: [
      "Cut the first 30 to 60 seconds of throat clearing. It is almost always the weakest part of the episode.",
    ],
  },
  {
    n: 4,
    title: "Polish the sound and the picture",
    icon: Sparkles,
    where: "Workspace, Export tab",
    body: [
      "Turn on Studio cleanup to apply noise reduction, EQ, compression, and loudness normalization to the voice.",
      "For video, choose your Picture size (1080p, 1440p, or 4K) and your Sharpening level. The render worker denoises, upscales, and sharpens the footage.",
      "Audio only exports render right in the browser and are fast. Video exports are queued to the render worker, so they take longer and finish in the background.",
    ],
    tips: [
      "Upscaling improves clarity, it does not invent detail. A 720p source will look better but will not become true 4K.",
    ],
  },
  {
    n: 5,
    title: "Render the episode and the clips",
    icon: Film,
    where: "Workspace, Export tab",
    body: [
      "Click Export episode to render the full cut. Click Export clips to render the vertical short form cuts for Reels, Shorts, and TikTok.",
      "Each job shows Queued, Rendering, then Ready with a progress percentage. You can leave the page and come back.",
      "When a job is Ready, download the file or send it straight to publishing.",
    ],
    tips: [
      "Render the full episode first. Once you approve it, render the clips so the clips match the final cut.",
    ],
  },
  {
    n: 6,
    title: "Publish to your feed",
    icon: Rss,
    where: "Workspace, Publish panel",
    body: [
      "Open the Publish panel, confirm the title, description, show notes, chapters, season and episode number, and the cover art.",
      "Choose Publish now or set a date and time. Thursdays at 7 PM Eastern is the standing slot for the show.",
      "Publishing writes the episode into the live RSS feed. Apple Podcasts, Spotify, and every other directory pull from that same feed, so you do not upload anywhere else.",
      "Check Shows and RSS to confirm the feed shows the new episode.",
    ],
    tips: [
      "Directories cache the feed. Apple and Spotify usually reflect a new episode within 15 to 60 minutes.",
    ],
  },
  {
    n: 7,
    title: "Distribute the clips and written assets",
    icon: Share2,
    where: "Content Studio and Social Composer",
    body: [
      "Download the rendered clips and quote cards, then schedule them in the Social Composer or the social calendar.",
      "Use the generated summary and pull quotes for the email newsletter and the episode blog post.",
      "Send the guest their clips and the episode link so they promote it to their own audience.",
    ],
    tips: [
      "Three clips per episode across a week outperforms one big launch day post.",
    ],
  },
  {
    n: 8,
    title: "Watch the numbers and repeat",
    icon: BarChart3,
    where: "Analytics",
    body: [
      "Analytics shows downloads, listener retention, and which clips drove traffic back to the episode.",
      "Look for where retention drops. That timestamp tells you what to cut harder next time.",
    ],
  },
];

export default function PodcastOSGuide() {
  return (
    <StudioShell>
      <Helmet>
        <title>PodcastOS Studio Guide | Upload to Publish</title>
        <meta
          name="description"
          content="Step by step guide to PodcastOS Studio: upload Zoom audio and video, transcribe, edit by text, clean up audio, enhance video, render, publish to RSS, and distribute clips."
        />
        <link rel="canonical" href="https://www.coachlyman.com/podcastos/guide" />
      </Helmet>

      <div className="mb-8">
        <Badge variant="secondary" className="mb-3">
          Studio guide
        </Badge>
        <h1 className="font-heading text-3xl font-bold sm:text-4xl">
          How to use PodcastOS Studio
        </h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Eight steps from raw Zoom files to a published episode with clips. Follow them in
          order the first few times, then skip around once the flow is second nature.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/podcastos/new">Start a new episode</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/podcastos">Back to episodes</Link>
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {STEPS.map(({ n, title, icon: Icon, where, body, tips }) => (
          <Card key={n} className="overflow-hidden">
            <CardHeader className="flex flex-row items-start gap-4 space-y-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-lg leading-snug">
                  Step {n}. {title}
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Where: {where}</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ol className="space-y-2 text-sm leading-relaxed">
                {body.map((line, i) => (
                  <li key={i} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{line}</span>
                  </li>
                ))}
              </ol>
              {tips && (
                <div className="rounded-md border bg-muted/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Tips
                  </p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {tips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-10 border-primary/30">
        <CardHeader className="flex flex-row items-center gap-3 space-y-0">
          <Mic className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Can I record the live podcast inside the app?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed">
          <p>
            Yes. Open <strong>Record</strong> in the studio nav. Pick your sources (microphone,
            camera, screen share), choose the mic and camera you want, then press Set up devices and
            Start recording. You can pause and resume, and the timer plus mic meter show you are
            live.
          </p>
          <p>
            Every source is captured as its own track, so the microphone file stays clean for the
            transcript while the camera and screen files carry the picture. When you stop, you can
            play each track back, then Save as episode. The tracks upload, a new episode is created,
            and autopilot can transcribe and draft show notes right away.
          </p>
          <p>
            One thing it does not do yet: remote guests joining a link with their own local
            recording. For interviews with a guest on the other end, keep using Riverside, then
            upload both files. That Riverside link is already attached to your podcast reminders, so
            guests get it 7 days, 3 days, the day of, and 1 hour before the taping.
          </p>

        </CardContent>
      </Card>

      <div className="mt-10">
        <h2 className="mb-4 font-heading text-2xl font-bold">Common questions</h2>
        <Accordion type="single" collapsible className="rounded-lg border px-4">
          <AccordionItem value="two-files">
            <AccordionTrigger>Zoom gave me two files. Do I upload both?</AccordionTrigger>
            <AccordionContent>
              Yes. Put the video in the Video box and the audio in the Audio box. The separate
              audio track is cleaner than the audio baked into the video, so the transcript and the
              studio cleanup both come out better.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="ums">
            <AccordionTrigger>Does it really remove the ums?</AccordionTrigger>
            <AccordionContent>
              Yes. Remove filler words strips ums, uhs, and long silences using the time codes from
              the transcript. Review the result before rendering, since a few intentional pauses are
              worth keeping.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="video-quality">
            <AccordionTrigger>How much better will the video look?</AccordionTrigger>
            <AccordionContent>
              The render worker denoises, upscales with a high quality filter, and sharpens. Soft
              webcam footage becomes noticeably crisper and cleaner. It cannot fix bad lighting or
              a badly framed shot, so fix those at the taping.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="render-time">
            <AccordionTrigger>Why is my video export taking so long?</AccordionTrigger>
            <AccordionContent>
              Video renders run on the external render worker, not in your browser. A one hour
              episode at 1080p typically takes a while depending on the machine. Audio only exports
              finish in minutes. You can close the tab and check back.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="distribution">
            <AccordionTrigger>Do I have to upload to Apple and Spotify separately?</AccordionTrigger>
            <AccordionContent>
              No. Publishing writes the episode to your RSS feed and the directories pull from that
              feed. You only upload once, here.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </StudioShell>
  );
}
