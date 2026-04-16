import { useState, useEffect } from "react";
import { Bell, X, AlertTriangle, Info, AlertCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string | null;
  severity: string;
  is_read: boolean;
  created_at: string;
}

const severityConfig: Record<string, { icon: React.ElementType; color: string }> = {
  critical: { icon: AlertCircle, color: "text-red-400" },
  warning: { icon: AlertTriangle, color: "text-amber-400" },
  info: { icon: Info, color: "text-blue-400" },
};

const NotificationCenter = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    loadNotifications();
    generateSmartAlerts();
  }, []);

  const loadNotifications = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("erp_notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    setNotifications((data as Notification[]) || []);
  };

  const generateSmartAlerts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Check overdue invoices
    const { data: overdue } = await supabase
      .from("invoices")
      .select("id, invoice_number")
      .eq("status", "overdue")
      .limit(5);

    if (overdue?.length) {
      for (const inv of overdue) {
        const { data: existing } = await supabase
          .from("erp_notifications")
          .select("id")
          .eq("user_id", user.id)
          .eq("type", "overdue_invoice")
          .eq("record_id", inv.id)
          .eq("is_read", false)
          .limit(1);
        if (!existing?.length) {
          await supabase.from("erp_notifications").insert({
            user_id: user.id,
            type: "overdue_invoice",
            title: `Invoice ${inv.invoice_number || "Unknown"} is overdue`,
            message: "Follow up with the client to collect payment.",
            severity: "warning",
            record_type: "invoice",
            record_id: inv.id,
          });
        }
      }
    }

    // Check stale clients (no contact in 30+ days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
    const { data: stale } = await supabase
      .from("clients")
      .select("id, full_name, last_contact_at")
      .lt("last_contact_at", thirtyDaysAgo)
      .limit(3);

    if (stale?.length) {
      for (const c of stale) {
        const { data: existing } = await supabase
          .from("erp_notifications")
          .select("id")
          .eq("user_id", user.id)
          .eq("type", "follow_up")
          .eq("record_id", c.id)
          .eq("is_read", false)
          .limit(1);
        if (!existing?.length) {
          await supabase.from("erp_notifications").insert({
            user_id: user.id,
            type: "follow_up",
            title: `Follow up with ${c.full_name}`,
            message: "No contact in over 30 days. Re-engage to maintain the relationship.",
            severity: "info",
            record_type: "client",
            record_id: c.id,
          });
        }
      }
    }

    await loadNotifications();
  };

  const markRead = async (id: string) => {
    await supabase.from("erp_notifications").update({ is_read: true } as any).eq("id", id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("erp_notifications").update({ is_read: true } as any).eq("user_id", user.id).eq("is_read", false);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  return (
    <div className="relative">
      <Button variant="outline" size="sm" className="relative gap-2 text-xs" onClick={() => setOpen(!open)}>
        <Bell className="w-3.5 h-3.5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
              <h3 className="text-sm font-semibold">Notifications</h3>
              <div className="flex gap-2">
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-[10px] text-primary hover:underline">Mark all read</button>
                )}
                <button onClick={() => setOpen(false)}><X className="w-3.5 h-3.5 text-muted-foreground" /></button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-xs text-muted-foreground p-6 text-center">No notifications yet</p>
              ) : (
                notifications.map(n => {
                  const config = severityConfig[n.severity] || severityConfig.info;
                  const Icon = config.icon;
                  return (
                    <div
                      key={n.id}
                      onClick={() => markRead(n.id)}
                      className={cn(
                        "flex gap-3 px-4 py-3 border-b border-border/20 cursor-pointer hover:bg-muted/30 transition-colors",
                        !n.is_read && "bg-primary/5"
                      )}
                    >
                      <Icon className={cn("w-4 h-4 shrink-0 mt-0.5", config.color)} />
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-xs font-medium", !n.is_read ? "text-foreground" : "text-muted-foreground")}>{n.title}</p>
                        {n.message && <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>}
                        <p className="text-[10px] text-muted-foreground/50 mt-1">
                          {new Date(n.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                        </p>
                      </div>
                      {!n.is_read && <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1" />}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationCenter;
