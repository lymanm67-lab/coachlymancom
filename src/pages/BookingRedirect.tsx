import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { BOOKING_URL } from "@/lib/bookingDestination";

export default function BookingRedirect() {
  useEffect(() => {
    window.location.replace(BOOKING_URL);
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
      <Button asChild>
        <a href={BOOKING_URL}>Meet with Lyman Montgomery</a>
      </Button>
    </main>
  );
}
