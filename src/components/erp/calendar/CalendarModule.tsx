import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar as CalendarIcon, Clock, Video, Phone, MapPin, Plus, ChevronLeft, ChevronRight, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Appointment {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  type: "call" | "video" | "in-person";
  client: string;
  status: "confirmed" | "pending" | "cancelled";
  notes?: string;
}

const mockAppointments: Appointment[] = [
  { id: "a1", title: "Strategy Session", date: "2026-04-16", time: "09:00", duration: 60, type: "video", client: "James Wright", status: "confirmed", notes: "Q2 planning review" },
  { id: "a2", title: "Coaching Call", date: "2026-04-16", time: "11:00", duration: 45, type: "call", client: "Sarah Chen", status: "confirmed" },
  { id: "a3", title: "Onboarding Meeting", date: "2026-04-16", time: "14:00", duration: 30, type: "video", client: "Ana Rodriguez", status: "pending" },
  { id: "a4", title: "Sales Discovery", date: "2026-04-17", time: "10:00", duration: 30, type: "call", client: "Mike Thompson", status: "confirmed" },
  { id: "a5", title: "Quarterly Review", date: "2026-04-17", time: "13:00", duration: 90, type: "video", client: "Lisa Park", status: "confirmed" },
  { id: "a6", title: "Team Standup", date: "2026-04-18", time: "09:00", duration: 15, type: "video", client: "Internal", status: "confirmed" },
  { id: "a7", title: "Client Workshop", date: "2026-04-18", time: "14:00", duration: 120, type: "in-person", client: "DODD Group", status: "pending" },
  { id: "a8", title: "Podcast Interview", date: "2026-04-21", time: "11:00", duration: 60, type: "video", client: "Tech Bulletin", status: "confirmed" },
];

const typeIcon = (t: string) => {
  if (t === "video") return <Video className="w-3.5 h-3.5 text-sky-400" />;
  if (t === "call") return <Phone className="w-3.5 h-3.5 text-emerald-400" />;
  return <MapPin className="w-3.5 h-3.5 text-amber-400" />;
};

const CalendarModule = () => {
  const [tab, setTab] = useState("upcoming");
  const { toast } = useToast();

  const today = "2026-04-16";
  const todayAppts = mockAppointments.filter(a => a.date === today);
  const upcomingAppts = mockAppointments.filter(a => a.date >= today).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const pendingCount = mockAppointments.filter(a => a.status === "pending").length;

  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weekDates = ["14", "15", "16", "17", "18", "19", "20"];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <CalendarIcon className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Today's Meetings</p>
                <p className="text-2xl font-bold">{todayAppts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-sky-400" />
              <div>
                <p className="text-xs text-muted-foreground">Hours Booked Today</p>
                <p className="text-2xl font-bold">{(todayAppts.reduce((s, a) => s + a.duration, 0) / 60).toFixed(1)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-xs text-muted-foreground">Pending Confirmations</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <CalendarIcon className="w-5 h-5 text-emerald-400" />
              <div>
                <p className="text-xs text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">{mockAppointments.filter(a => a.date >= "2026-04-14" && a.date <= "2026-04-20").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mini week view */}
        <Card className="bg-card/60 border-border/40 lg:col-span-1">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">April 2026</CardTitle>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="w-6 h-6"><ChevronLeft className="w-3 h-3" /></Button>
                <Button variant="ghost" size="icon" className="w-6 h-6"><ChevronRight className="w-3 h-3" /></Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
              {daysOfWeek.map(d => <span key={d} className="text-muted-foreground font-medium py-1">{d}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {weekDates.map((d, i) => {
                const dateStr = `2026-04-${d}`;
                const hasAppt = mockAppointments.some(a => a.date === dateStr);
                const isToday = d === "16";
                return (
                  <button key={d} className={`py-2 rounded-md transition-colors relative ${isToday ? "bg-primary text-primary-foreground font-bold" : hasAppt ? "bg-muted/50 text-foreground" : "text-muted-foreground hover:bg-muted/30"}`}>
                    {d}
                    {hasAppt && !isToday && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-border/30">
              <p className="text-xs font-medium text-muted-foreground mb-3">Today's Schedule</p>
              <div className="space-y-2">
                {todayAppts.map(a => (
                  <div key={a.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/20">
                    {typeIcon(a.type)}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{a.title}</p>
                      <p className="text-[10px] text-muted-foreground">{a.time} · {a.duration}min · {a.client}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming list */}
        <Card className="bg-card/60 border-border/40 lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Upcoming Appointments</CardTitle>
              <Button size="sm" className="gap-1.5" onClick={() => toast({ title: "Booking form coming soon" })}>
                <Plus className="w-3.5 h-3.5" /> New Booking
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/30 text-muted-foreground text-xs">
                  <th className="text-left px-4 py-2 font-medium">Meeting</th>
                  <th className="text-left px-4 py-2 font-medium">Client</th>
                  <th className="text-left px-4 py-2 font-medium">Date & Time</th>
                  <th className="text-left px-4 py-2 font-medium">Type</th>
                  <th className="text-left px-4 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {upcomingAppts.map(a => (
                  <tr key={a.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-foreground text-xs">{a.title}</p>
                      {a.notes && <p className="text-[10px] text-muted-foreground">{a.notes}</p>}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{a.client}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">{a.date} at {a.time} ({a.duration}min)</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1">{typeIcon(a.type)}<span className="text-xs text-muted-foreground capitalize">{a.type}</span></div>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant="outline" className={
                        a.status === "confirmed" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]" :
                        a.status === "pending" ? "bg-amber-500/15 text-amber-400 border-amber-500/30 text-[10px]" :
                        "bg-red-500/15 text-red-400 border-red-500/30 text-[10px]"
                      }>{a.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CalendarModule;
