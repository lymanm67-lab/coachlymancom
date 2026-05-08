import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";

const BookingManage = () => {
  const { token } = useParams<{ token: string }>();
  const [params] = useSearchParams();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [canceling, setCanceling] = useState(false);

  useEffect(() => {
    if (!token) return;
    (supabase.rpc as any)("get_booking_by_token", { _token: token }).then(({ data }: any) => {
      setBooking(Array.isArray(data) ? data[0] : data);
      setLoading(false);
    });
  }, [token]);

  useEffect(() => {
    if (params.get("paid")) toast.success("Payment received — booking confirmed.");
  }, [params]);

  const handleCancel = async () => {
    if (!confirm("Cancel this booking?")) return;
    setCanceling(true);
    const { error } = await supabase.functions.invoke("scheduling-cancel", { body: { token } });
    if (error) { toast.error("Cancel failed"); setCanceling(false); return; }
    toast.success("Booking canceled");
    setBooking({ ...booking, status: "canceled" });
    setCanceling(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;
  if (!booking) return <div className="min-h-screen flex items-center justify-center">Booking not found</div>;

  const start = new Date(booking.start_at);
  const tz = booking.guest_timezone || "UTC";

  return (
    <div className="min-h-screen bg-background py-16">
      <Helmet><title>Manage your booking</title></Helmet>
      <div className="max-w-lg mx-auto px-4">
        <Card className="p-8 text-center">
          {booking.status === "canceled" ? (
            <><XCircle className="w-16 h-16 text-destructive mx-auto mb-4" /><h1 className="text-2xl font-bold mb-2">Booking canceled</h1></>
          ) : (
            <><CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" /><h1 className="text-2xl font-bold mb-2">Your booking</h1></>
          )}
          <p className="text-muted-foreground mb-1">{booking.guest_name}</p>
          <p className="text-lg font-medium mt-4">{start.toLocaleDateString("en-US", { timeZone: tz, weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
          <p className="text-lg">{start.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" })} ({tz})</p>
          {booking.meet_url && <a href={booking.meet_url} className="block mt-4 text-primary underline">Join meeting</a>}
          {booking.status !== "canceled" && (
            <Button variant="destructive" onClick={handleCancel} disabled={canceling} className="mt-8">
              {canceling ? "Canceling…" : "Cancel booking"}
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
};

export default BookingManage;
