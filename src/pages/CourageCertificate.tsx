import { Helmet } from "react-helmet-async";
import { useRef } from "react";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useCourageProfile, useRRAUser } from "@/hooks/useRejectionAdvantage";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Award, Download, Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const MILESTONES = [
  { count: 10, title: "Courage Starter", color: "#a1a1aa" },
  { count: 25, title: "Fear Challenger", color: "#d97706" },
  { count: 50, title: "Resilience Builder", color: "#f59e0b" },
  { count: 100, title: "Bulletproof Leader", color: "#f97316" },
];

export default function CourageCertificate() {
  const { userId } = useRRAUser();
  const { profile } = useCourageProfile();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { data: displayName } = useQuery({
    queryKey: ["profile-name", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("display_name").eq("user_id", userId!).single();
      return data?.display_name ?? "Courage Builder";
    },
  });

  const totalRejections = profile?.challenge_rejections ?? 0;
  const earnedMilestones = MILESTONES.filter(m => totalRejections >= m.count);
  const highestMilestone = earnedMilestones[earnedMilestones.length - 1];

  const generateCertificate = () => {
    if (!canvasRef.current || !highestMilestone) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;
    canvas.width = 1200;
    canvas.height = 800;

    // Background
    const grad = ctx.createLinearGradient(0, 0, 1200, 800);
    grad.addColorStop(0, "#1a1625");
    grad.addColorStop(1, "#0f0d15");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 800);

    // Border
    ctx.strokeStyle = highestMilestone.color;
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, 1120, 720);
    ctx.strokeStyle = `${highestMilestone.color}44`;
    ctx.lineWidth = 1;
    ctx.strokeRect(50, 50, 1100, 700);

    // Title
    ctx.textAlign = "center";
    ctx.fillStyle = highestMilestone.color;
    ctx.font = "bold 18px sans-serif";
    ctx.letterSpacing = "6px";
    ctx.fillText("THE REJECTION ADVANTAGE™", 600, 120);

    // Certificate of
    ctx.fillStyle = "#ffffff60";
    ctx.font = "16px sans-serif";
    ctx.fillText("CERTIFICATE OF COURAGE", 600, 180);

    // Name
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 48px sans-serif";
    ctx.fillText(displayName || "Courage Builder", 600, 280);

    // Line
    ctx.strokeStyle = `${highestMilestone.color}66`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(300, 310);
    ctx.lineTo(900, 310);
    ctx.stroke();

    // Achievement
    ctx.fillStyle = highestMilestone.color;
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(highestMilestone.title.toUpperCase(), 600, 380);

    // Description
    ctx.fillStyle = "#ffffff80";
    ctx.font = "18px sans-serif";
    ctx.fillText(`Has demonstrated extraordinary courage by collecting`, 600, 440);
    ctx.fillText(`${totalRejections} rejection experiences and transforming fear into fuel.`, 600, 470);

    // Stats
    ctx.fillStyle = "#ffffff40";
    ctx.font = "14px sans-serif";
    ctx.fillText(`Courage Index: ${profile?.courage_index ?? 0}  |  Streak: ${profile?.current_streak ?? 0} days  |  Missions: ${profile?.total_missions_completed ?? 0}`, 600, 540);

    // Footer
    ctx.fillStyle = "#ffffff30";
    ctx.font = "12px sans-serif";
    ctx.fillText(`Awarded on ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`, 600, 620);
    ctx.fillText("Dr. Lyman Montgomery — The Rejection Advantage™", 600, 650);
    ctx.fillText("CoachLyman.com", 600, 680);

    // Download
    const link = document.createElement("a");
    link.download = `courage-certificate-${highestMilestone.title.toLowerCase().replace(/\s/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast.success("Certificate downloaded!");
  };

  if (!userId) {
    return (
      <RRALayout>
        <Helmet><title>Courage Certificate — The Rejection Advantage™</title></Helmet>
        <div className="text-center py-24">
          <Award className="w-16 h-16 text-amber-400/30 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-4">Courage Certificate</h1>
          <p className="text-white/40 mb-8">Sign in to earn and download your certificate.</p>
          <Link to="/login"><Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0"><LogIn className="w-4 h-4 mr-1" /> Sign In</Button></Link>
        </div>
      </RRALayout>
    );
  }

  return (
    <RRALayout>
      <Helmet><title>Courage Certificate — The Rejection Advantage™</title></Helmet>

      <div className="max-w-2xl mx-auto text-center">
        <Award className="w-12 h-12 text-amber-400 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-2">Courage Certificate</h1>
        <p className="text-white/40 text-sm mb-8">Earn certificates by hitting rejection milestones</p>

        <div className="space-y-4 mb-8">
          {MILESTONES.map(m => {
            const earned = totalRejections >= m.count;
            return (
              <div key={m.count} className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${earned ? "border-amber-500/20 bg-amber-500/5" : "border-white/5 bg-white/[0.01] opacity-50"}`}>
                <div className="flex items-center gap-3">
                  {earned ? <Award className="w-6 h-6" style={{ color: m.color }} /> : <Lock className="w-5 h-5 text-white/20" />}
                  <div className="text-left">
                    <p className="font-bold">{m.title}</p>
                    <p className="text-xs text-white/30">{m.count} rejections required · {totalRejections}/{m.count}</p>
                  </div>
                </div>
                {earned && (
                  <Button
                    onClick={() => {
                      // Set the milestone to generate
                      generateCertificate();
                    }}
                    size="sm"
                    variant="outline"
                    className="border-amber-500/20 text-amber-400 bg-transparent hover:bg-amber-500/10"
                  >
                    <Download className="w-4 h-4 mr-1" /> Download
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {!highestMilestone && (
          <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.02]">
            <p className="text-white/40 text-sm">Log your first 10 rejections to earn your first certificate!</p>
            <Link to="/rejection-advantage/journal" className="inline-block mt-3">
              <Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-sm">Start Logging Rejections</Button>
            </Link>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </RRALayout>
  );
}
