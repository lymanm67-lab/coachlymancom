import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mic, MicOff, Smartphone, Copy, X, FolderPlus, Folder, Trash2, FileText, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ScriptFolder, ScriptItem } from "@/hooks/useTeleprompterLibrary";

interface FlowPanelProps {
  isListening: boolean;
  supported: boolean;
  matched: number;
  total: number;
  onToggle: () => void;
  error: string | null;
}

export const FlowModePanel = ({ isListening, supported, matched, total, onToggle, error }: FlowPanelProps) => (
  <div className="flex items-center gap-2 bg-white/5 rounded-md px-3 py-2 border border-white/10">
    <Button
      onClick={onToggle}
      size="sm"
      disabled={!supported}
      className={`text-xs ${isListening ? "bg-amber-500 hover:bg-amber-600 text-black" : "bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 border border-amber-400/40"}`}
      title={supported ? "Voice-driven scrolling" : "Use Chrome or Edge for Flow mode"}
    >
      {isListening ? <Mic className="w-3 h-3 mr-1 animate-pulse" /> : <MicOff className="w-3 h-3 mr-1" />}
      Flow {isListening ? "On" : "Off"}
    </Button>
    {isListening && total > 0 && (
      <span className="text-amber-300/80 text-[10px] font-mono">{matched}/{total}</span>
    )}
    {error && <span className="text-red-300 text-[10px]">{error}</span>}
  </div>
);

interface RemotePanelProps {
  pairCode: string | null;
  connected: boolean;
  role: "host" | "remote" | null;
  onStartHost: () => void;
  onStop: () => void;
}

export const RemotePanel = ({ pairCode, connected, role, onStartHost, onStop }: RemotePanelProps) => {
  const { toast } = useToast();
  const remoteUrl = pairCode ? `${window.location.origin}/teleprompter/remote?code=${pairCode}` : "";

  return (
    <div className="flex items-center gap-2 bg-white/5 rounded-md px-3 py-2 border border-white/10">
      {!pairCode ? (
        <Button onClick={onStartHost} size="sm" className="bg-sky-400/20 hover:bg-sky-400/30 text-sky-300 border border-sky-400/40 text-xs">
          <Smartphone className="w-3 h-3 mr-1" /> Pair remote
        </Button>
      ) : (
        <>
          <span className="text-sky-300 text-xs font-mono tracking-widest font-semibold">{pairCode}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded ${connected ? "bg-green-500/20 text-green-300" : "bg-white/10 text-white/50"}`}>
            {connected ? "● paired" : "waiting…"}
          </span>
          <button
            onClick={() => { navigator.clipboard.writeText(remoteUrl); toast({ title: "Remote link copied" }); }}
            className="text-white/60 hover:text-white" title="Copy remote URL"
          >
            <Copy className="w-3 h-3" />
          </button>
          <button onClick={onStop} className="text-white/40 hover:text-red-300" title="Stop remote">
            <X className="w-3 h-3" />
          </button>
        </>
      )}
    </div>
  );
};

interface LibraryPanelProps {
  folders: ScriptFolder[];
  scripts: ScriptItem[];
  loading: boolean;
  authed: boolean | null;
  selectedScript: ScriptItem | null;
  onSelect: (s: ScriptItem) => void;
  onCreateFolder: (name: string) => Promise<void>;
  onDeleteFolder: (id: string) => Promise<void>;
  onSaveCurrent: (title: string, folderId: string | null) => Promise<void>;
  onDeleteScript: (id: string) => Promise<void>;
  onClose: () => void;
}

export const LibraryPanel = ({
  folders, scripts, loading, authed, selectedScript, onSelect,
  onCreateFolder, onDeleteFolder, onSaveCurrent, onDeleteScript, onClose,
}: LibraryPanelProps) => {
  const { toast } = useToast();
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [newFolder, setNewFolder] = useState("");
  const [saveTitle, setSaveTitle] = useState("");

  const visible = scripts.filter(s => activeFolder === null ? true : s.folder_id === activeFolder);

  const handleCreate = async () => {
    if (!newFolder.trim()) return;
    try { await onCreateFolder(newFolder.trim()); setNewFolder(""); toast({ title: "Folder created" }); }
    catch (e: any) { toast({ title: e.message || "Failed", variant: "destructive" }); }
  };

  const handleSave = async () => {
    if (!saveTitle.trim()) return;
    try {
      await onSaveCurrent(saveTitle.trim(), activeFolder);
      setSaveTitle("");
      toast({ title: "Script saved" });
    } catch (e: any) { toast({ title: e.message || "Failed", variant: "destructive" }); }
  };

  return (
    <div className="bg-white/5 rounded-lg p-3 space-y-3 border border-white/10">
      <div className="flex items-center justify-between">
        <h3 className="text-white/80 text-xs font-semibold flex items-center gap-1">
          <FileText className="w-3 h-3" /> Script library
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose} className="text-white/50 text-xs h-6 px-2">Close</Button>
      </div>

      {authed === false && (
        <p className="text-amber-300/80 text-[11px]">Sign in to sync scripts and folders to the cloud.</p>
      )}

      <div className="grid grid-cols-3 gap-3">
        {/* Folders rail */}
        <div className="space-y-1">
          <button
            onClick={() => setActiveFolder(null)}
            className={`w-full text-left text-xs px-2 py-1 rounded ${activeFolder === null ? "bg-white/15 text-white" : "text-white/60 hover:bg-white/10"}`}
          >
            All scripts <span className="text-white/30">({scripts.length})</span>
          </button>
          {folders.map(f => (
            <div key={f.id} className="flex items-center gap-1 group">
              <button
                onClick={() => setActiveFolder(f.id)}
                className={`flex-1 text-left text-xs px-2 py-1 rounded flex items-center gap-1 ${activeFolder === f.id ? "bg-white/15 text-white" : "text-white/60 hover:bg-white/10"}`}
              >
                <Folder className="w-3 h-3" style={{ color: f.color || undefined }} />
                <span className="truncate">{f.name}</span>
                <span className="text-white/30 ml-auto">{scripts.filter(s => s.folder_id === f.id).length}</span>
              </button>
              <button
                onClick={async () => { if (confirm(`Delete folder "${f.name}"? Scripts inside will be unfiled.`)) await onDeleteFolder(f.id); }}
                className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-300 p-1"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
          <div className="flex gap-1 pt-1">
            <Input
              value={newFolder} onChange={(e) => setNewFolder(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); }}
              placeholder="New folder…" className="h-7 text-xs bg-white/10 border-white/20 text-white"
            />
            <Button size="sm" onClick={handleCreate} className="h-7 px-2 bg-white/10 hover:bg-white/20 text-white" disabled={authed === false}>
              <FolderPlus className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Scripts list */}
        <div className="col-span-2 space-y-1 max-h-56 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-6"><Loader2 className="w-4 h-4 animate-spin text-white/50" /></div>
          ) : visible.length === 0 ? (
            <p className="text-white/40 text-xs text-center py-4">No scripts in this folder yet.</p>
          ) : (
            visible.map(s => (
              <div key={s.id} className={`flex items-center gap-2 rounded px-2 py-1.5 ${selectedScript?.id === s.id ? "bg-accent/15" : "bg-white/5 hover:bg-white/10"}`}>
                <button onClick={() => onSelect(s)} className="flex-1 text-left">
                  <p className="text-white text-xs truncate">{s.title}</p>
                  <p className="text-white/40 text-[10px]">{s.word_count || 0} words · {new Date(s.updated_at).toLocaleDateString()}</p>
                </button>
                <button onClick={async () => { if (confirm(`Delete "${s.title}"?`)) await onDeleteScript(s.id); }} className="text-white/30 hover:text-red-300 p-1">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))
          )}

          <div className="pt-2 border-t border-white/10 flex gap-1">
            <Input
              value={saveTitle} onChange={(e) => setSaveTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSave(); }}
              placeholder="Save current script as…" className="h-7 text-xs bg-white/10 border-white/20 text-white"
              disabled={authed === false}
            />
            <Button size="sm" onClick={handleSave} disabled={!saveTitle.trim() || authed === false}
              className="h-7 px-2 bg-accent/30 hover:bg-accent/50 text-white text-xs">Save</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
