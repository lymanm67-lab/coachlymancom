import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Camera, Upload, Loader2, ScanLine } from "lucide-react";

interface CardData {
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  notes: string;
}

const empty: CardData = { name: "", title: "", company: "", email: "", phone: "", website: "", address: "", notes: "" };

interface Props {
  onSaved?: () => void;
  autoOpen?: boolean;
}

export const BusinessCardScanner = ({ onSaved, autoOpen }: Props) => {
  const [open, setOpen] = useState(!!autoOpen);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [card, setCard] = useState<CardData>(empty);
  const [reviewing, setReviewing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setCard(empty);
    setPreview(null);
    setReviewing(false);
    setScanning(false);
  };

  const handleFile = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image too large (max 10MB)");
      return;
    }
    setScanning(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      const base64 = dataUrl.split(",")[1];
      try {
        const { data, error } = await supabase.functions.invoke("parse-business-card", {
          body: { imageBase64: base64, mimeType: file.type },
        });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        setCard({ ...empty, ...(data.card || {}) });
        setReviewing(true);
        toast.success("Card scanned. Review and save.");
      } catch (e: any) {
        toast.error(e.message || "Failed to scan card");
      } finally {
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!card.name.trim() || !card.email.trim()) {
      toast.error("Name and email are required");
      return;
    }
    setSaving(true);
    try {
      const noteParts = [card.title, card.website, card.notes].filter(Boolean).join(" • ");
      const { error } = await supabase.from("clients").insert({
        name: card.name.trim(),
        email: card.email.trim(),
        company: card.company.trim() || null,
        phone: card.phone.trim() || null,
        address: card.address.trim() || null,
        notes: noteParts || null,
      });
      if (error) throw error;
      toast.success("Client added to CRM");
      setOpen(false);
      reset();
      onSaved?.();
    } catch (e: any) {
      toast.error(e.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <ScanLine className="h-4 w-4 mr-2" />
        Scan Card
      </Button>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Scan Business Card</DialogTitle>
          </DialogHeader>

          {!reviewing && (
            <div className="space-y-4">
              {preview && (
                <img src={preview} alt="Card preview" className="w-full rounded-md border" />
              )}
              {scanning && (
                <div className="flex items-center justify-center py-8 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Reading card with AI...
                </div>
              )}
              {!scanning && (
                <div className="grid grid-cols-2 gap-3">
                  <Button onClick={() => cameraRef.current?.click()} className="h-24 flex-col">
                    <Camera className="h-6 w-6 mb-1" />
                    Take Photo
                  </Button>
                  <Button variant="outline" onClick={() => fileRef.current?.click()} className="h-24 flex-col">
                    <Upload className="h-6 w-6 mb-1" />
                    Upload Image
                  </Button>
                </div>
              )}
              <input
                ref={cameraRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
          )}

          {reviewing && (
            <div className="space-y-3">
              {preview && <img src={preview} alt="Card" className="w-full rounded-md border max-h-40 object-contain" />}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Name *</Label>
                  <Input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
                </div>
                <div>
                  <Label>Title</Label>
                  <Input value={card.title} onChange={(e) => setCard({ ...card, title: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <Label>Company</Label>
                  <Input value={card.company} onChange={(e) => setCard({ ...card, company: e.target.value })} />
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input value={card.email} onChange={(e) => setCard({ ...card, email: e.target.value })} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={card.phone} onChange={(e) => setCard({ ...card, phone: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <Label>Website</Label>
                  <Input value={card.website} onChange={(e) => setCard({ ...card, website: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <Label>Address</Label>
                  <Input value={card.address} onChange={(e) => setCard({ ...card, address: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <Label>Notes</Label>
                  <Textarea value={card.notes} onChange={(e) => setCard({ ...card, notes: e.target.value })} rows={2} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={reset}>Scan Another</Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Save to CRM
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
