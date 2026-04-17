import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, RotateCcw, ChevronUp, ChevronDown, Type, Smartphone, CheckCircle2, XCircle } from "lucide-react";
import { useTeleprompterRemote } from "@/hooks/useTeleprompterRemote";

const TeleprompterRemote = () => {
  const [params] = useSearchParams();
  const { pairCode, connected, joinAsRemote, send, stop } = useTeleprompterRemote();
  const [code, setCode] = useState(params.get("code")?.toUpperCase() || "");
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [speed, setSpeed] = useState(5);
  const [fontSize, setFontSize] = useState(36);

  useEffect(() => {
    const auto = params.get("code");
    if (auto && !pairCode) handleJoin(auto.toUpperCase());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleJoin = async (c?: string) => {
    setError(null); setJoining(true);
    try { await joinAsRemote(c ?? code); }
    catch (e: any) { setError(e.message || "Could not connect"); }
    finally { setJoining(false); }
  };

  return (
    <>
      <Helmet><title>Teleprompter Remote | CoachLyman</title></Helmet>
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6">
        {!pairCode ? (
          <div className="w-full max-w-sm space-y-4">
            <div className="text-center space-y-2">
              <Smartphone className="w-10 h-10 mx-auto text-sky-400" />
              <h1 className="text-2xl font-bold">Teleprompter Remote</h1>
              <p className="text-white/60 text-sm">Enter the 6-character code shown on the teleprompter screen.</p>
            </div>
            <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABC123" maxLength={6}
              className="text-center text-2xl tracking-widest font-mono bg-white/10 border-white/20 h-14" />
            <Button onClick={() => handleJoin()} disabled={code.length < 4 || joining} className="w-full h-12 bg-sky-500 hover:bg-sky-600">
              {joining ? "Connecting…" : "Connect"}
            </Button>
            {error && <p className="text-red-300 text-sm text-center">{error}</p>}
          </div>
        ) : (
          <div className="w-full max-w-sm space-y-6">
            <div className="text-center">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${connected ? "bg-green-500/20 text-green-300" : "bg-white/10 text-white/60"}`}>
                {connected ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span className="font-mono">{pairCode}</span>
                <span>{connected ? "Connected" : "Waiting for host…"}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Button onClick={() => send({ type: "scroll", direction: "up" })} className="h-20 bg-white/10 hover:bg-white/20 col-span-1">
                <ChevronUp className="w-8 h-8" />
              </Button>
              <Button onClick={() => send({ type: "play" })} className="h-20 bg-accent hover:bg-accent/80 col-span-1">
                <Play className="w-8 h-8" />
              </Button>
              <Button onClick={() => send({ type: "pause" })} className="h-20 bg-white/10 hover:bg-white/20 col-span-1">
                <Pause className="w-8 h-8" />
              </Button>
              <Button onClick={() => send({ type: "scroll", direction: "down" })} className="h-20 bg-white/10 hover:bg-white/20 col-span-1">
                <ChevronDown className="w-8 h-8" />
              </Button>
              <Button onClick={() => send({ type: "reset" })} className="h-20 bg-white/10 hover:bg-white/20 col-span-2">
                <RotateCcw className="w-6 h-6 mr-2" /> Reset
              </Button>
            </div>

            <div className="space-y-3 bg-white/5 p-4 rounded-lg">
              <div>
                <label className="text-xs text-white/60 flex justify-between"><span>Speed</span><span>{speed}</span></label>
                <Slider value={[speed]} min={1} max={10} step={1}
                  onValueChange={([v]) => { setSpeed(v); send({ type: "speed", value: v }); }} />
              </div>
              <div>
                <label className="text-xs text-white/60 flex justify-between"><span><Type className="w-3 h-3 inline" /> Font</span><span>{fontSize}</span></label>
                <Slider value={[fontSize]} min={18} max={72} step={2}
                  onValueChange={([v]) => { setFontSize(v); send({ type: "fontSize", value: v }); }} />
              </div>
            </div>

            <Button variant="ghost" onClick={stop} className="w-full text-white/60">Disconnect</Button>
          </div>
        )}
      </div>
    </>
  );
};

export default TeleprompterRemote;
