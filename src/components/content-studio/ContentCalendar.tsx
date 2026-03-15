import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, ChevronLeft, ChevronRight, Star, Clock, CheckCircle, FileText, Send } from "lucide-react";

interface ContentCalendarProps {
  posts: any[];
  onPublish?: (postId: string) => void;
  onSchedule?: (postId: string, date: string) => void;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const BEST_DAYS_BY_MARKET: Record<string, { days: number[]; times: string[]; label: string }> = {
  "B2B / Professional Services": { days: [2, 3, 4], times: ["7:00 AM", "10:00 AM", "2:00 PM"], label: "Tue–Thu" },
  "Coaching / Personal Development": { days: [1, 3, 5], times: ["6:00 AM", "9:00 AM", "7:00 PM"], label: "Mon, Wed, Fri" },
  "Faith / Community": { days: [0, 3, 5], times: ["6:00 AM", "12:00 PM", "8:00 PM"], label: "Sun, Wed, Fri" },
  "E-commerce / Consumer": { days: [2, 4, 6], times: ["10:00 AM", "1:00 PM", "8:00 PM"], label: "Tue, Thu, Sat" },
  "SaaS / Technology": { days: [1, 2, 3], times: ["8:00 AM", "11:00 AM", "3:00 PM"], label: "Mon–Wed" },
};

const STATUS_STYLES: Record<string, { color: string; icon: typeof CheckCircle; label: string }> = {
  draft: { color: "bg-amber-500/15 border-amber-500/30 text-amber-700", icon: FileText, label: "Draft" },
  review: { color: "bg-blue-500/15 border-blue-500/30 text-blue-700", icon: Clock, label: "In Review" },
  scheduled: { color: "bg-purple-500/15 border-purple-500/30 text-purple-700", icon: CalendarDays, label: "Scheduled" },
  published: { color: "bg-green-500/15 border-green-500/30 text-green-700", icon: CheckCircle, label: "Published" },
};

export function ContentCalendar({ posts, onPublish, onSchedule }: ContentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [targetMarket, setTargetMarket] = useState("Coaching / Personal Development");
  const [draggedPost, setDraggedPost] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const bestDays = BEST_DAYS_BY_MARKET[targetMarket];

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: { date: number; isCurrentMonth: boolean; dayOfWeek: number; dateStr: string }[] = [];

    // Previous month padding
    const prevDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevDays - i;
      days.push({ date: d, isCurrentMonth: false, dayOfWeek: (firstDay - i - 1) % 7, dateStr: "" });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dow = new Date(year, month, d).getDay();
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      days.push({ date: d, isCurrentMonth: true, dayOfWeek: dow, dateStr });
    }

    // Next month padding
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      days.push({ date: d, isCurrentMonth: false, dayOfWeek: 0, dateStr: "" });
    }

    return days;
  }, [year, month]);

  const postsByDate = useMemo(() => {
    const map: Record<string, any[]> = {};
    posts.forEach(p => {
      const dateKey = p.scheduled_for
        ? new Date(p.scheduled_for).toISOString().split("T")[0]
        : p.published_at
        ? new Date(p.published_at).toISOString().split("T")[0]
        : p.created_at
        ? new Date(p.created_at).toISOString().split("T")[0]
        : null;
      if (dateKey) {
        if (!map[dateKey]) map[dateKey] = [];
        map[dateKey].push(p);
      }
    });
    return map;
  }, [posts]);

  const unscheduledDrafts = posts.filter(p => p.status === "draft" && !p.scheduled_for);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const today = new Date();
  const isToday = (dateStr: string) => dateStr === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const handleDrop = (dateStr: string) => {
    if (draggedPost && onSchedule) {
      onSchedule(draggedPost, dateStr);
      setDraggedPost(null);
    } else {
      setDraggedPost(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts = { draft: 0, review: 0, scheduled: 0, published: 0 };
    posts.forEach(p => {
      const status = p.scheduled_for && p.status === "draft" ? "scheduled" : p.status;
      if (status in counts) counts[status as keyof typeof counts]++;
    });
    return counts;
  }, [posts]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="w-5 h-5 text-primary" /> Content Calendar
            </CardTitle>
            <CardDescription>Plan and schedule your editorial pipeline with optimal posting days</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={targetMarket} onValueChange={setTargetMarket}>
              <SelectTrigger className="h-8 text-xs w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.keys(BEST_DAYS_BY_MARKET).map(m => (
                  <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Best days indicator */}
        <div className="p-3 rounded-lg border border-primary/20 bg-primary/5">
          <div className="flex items-center gap-2 text-xs">
            <Star className="w-4 h-4 text-primary" />
            <span className="font-medium">Best Days to Post for {targetMarket}:</span>
            <Badge variant="outline" className="text-xs">{bestDays.label}</Badge>
            <span className="text-muted-foreground">· Peak times: {bestDays.times.join(", ")}</span>
          </div>
        </div>

        {/* Status summary */}
        <div className="flex items-center gap-3 flex-wrap">
          {Object.entries(statusCounts).map(([status, count]) => {
            const style = STATUS_STYLES[status];
            if (!style) return null;
            return (
              <Badge key={status} variant="outline" className={`text-xs gap-1 ${style.color}`}>
                <style.icon className="w-3 h-3" /> {count} {style.label}
              </Badge>
            );
          })}
        </div>

        {/* Calendar navigation */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={prevMonth}><ChevronLeft className="w-4 h-4" /></Button>
          <span className="font-semibold text-sm">
            {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
          <Button variant="ghost" size="sm" onClick={nextMonth}><ChevronRight className="w-4 h-4" /></Button>
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
          {/* Day headers */}
          {DAYS.map(d => (
            <div key={d} className="p-2 text-center text-[10px] font-medium text-muted-foreground bg-muted/50">
              {d}
            </div>
          ))}

          {/* Calendar cells */}
          {calendarDays.map((day, i) => {
            const dayPosts = day.dateStr ? postsByDate[day.dateStr] || [] : [];
            const isBestDay = day.isCurrentMonth && bestDays.days.includes(day.dayOfWeek);
            const todayHighlight = day.dateStr && isToday(day.dateStr);

            return (
              <div
                key={i}
                className={`min-h-[80px] p-1 bg-background relative transition-colors ${
                  !day.isCurrentMonth ? "opacity-30" : ""
                } ${isBestDay ? "bg-primary/5" : ""} ${todayHighlight ? "ring-2 ring-primary ring-inset" : ""}`}
                onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add("bg-primary/10"); }}
                onDragLeave={e => { e.currentTarget.classList.remove("bg-primary/10"); }}
                onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove("bg-primary/10"); if (day.dateStr) handleDrop(day.dateStr); }}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-medium ${todayHighlight ? "text-primary font-bold" : "text-muted-foreground"}`}>
                    {day.date}
                  </span>
                  {isBestDay && <Star className="w-2.5 h-2.5 text-primary fill-primary" />}
                </div>
                <div className="mt-0.5 space-y-0.5">
                  {dayPosts.slice(0, 2).map((post: any) => {
                    const status = post.scheduled_for && post.status === "draft" ? "scheduled" : post.status;
                    const style = STATUS_STYLES[status] || STATUS_STYLES.draft;
                    return (
                      <div
                        key={post.id}
                        className={`text-[9px] px-1 py-0.5 rounded border truncate cursor-move ${style.color}`}
                        draggable
                        onDragStart={() => setDraggedPost(post.id)}
                        title={post.title}
                      >
                        {post.title?.substring(0, 20)}
                      </div>
                    );
                  })}
                  {dayPosts.length > 2 && (
                    <span className="text-[8px] text-muted-foreground">+{dayPosts.length - 2} more</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Unscheduled drafts */}
        {unscheduledDrafts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              📝 Unscheduled Drafts — Drag to Calendar
            </p>
            <div className="flex gap-2 flex-wrap">
              {unscheduledDrafts.slice(0, 8).map(post => (
                <div
                  key={post.id}
                  className="text-[10px] px-2 py-1.5 rounded border bg-amber-500/10 border-amber-500/30 text-amber-700 cursor-move"
                  draggable
                  onDragStart={() => setDraggedPost(post.id)}
                >
                  {post.title?.substring(0, 30)}...
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
