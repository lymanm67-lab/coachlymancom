import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Users, MessageSquare, CalendarDays, KanbanSquare,
  Plus, Send, CheckCircle2, Circle, Clock, AlertCircle,
  UserPlus, Video,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Task {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  assignee: string;
  priority: "low" | "medium" | "high";
  dueDate?: string;
}

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

const SAMPLE_TASKS: Task[] = [
  { id: "1", title: "Update compliance documentation", status: "in_progress", assignee: "Dr. Lyman", priority: "high", dueDate: "2026-04-20" },
  { id: "2", title: "Review Q2 affiliate payouts", status: "todo", assignee: "Team", priority: "medium", dueDate: "2026-04-25" },
  { id: "3", title: "Prepare webinar slides", status: "done", assignee: "Dr. Lyman", priority: "low" },
  { id: "4", title: "Client onboarding package update", status: "todo", assignee: "Team", priority: "high", dueDate: "2026-04-18" },
  { id: "5", title: "Blog post for Monday publish", status: "in_progress", assignee: "AI Content", priority: "medium" },
];

const SAMPLE_EVENTS = [
  { id: "1", title: "Strategy Call - New Client", time: "10:00 AM", date: "Today", type: "meeting" },
  { id: "2", title: "Content Review", time: "2:00 PM", date: "Today", type: "task" },
  { id: "3", title: "Affiliate Partner Meeting", time: "11:00 AM", date: "Tomorrow", type: "meeting" },
  { id: "4", title: "Webinar: Leadership Clarity", time: "3:00 PM", date: "Apr 18", type: "event" },
  { id: "5", title: "Monthly Revenue Review", time: "9:00 AM", date: "Apr 21", type: "meeting" },
];

const TeamModule = () => {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: "1", sender: "System", text: "Team workspace initialized. Start collaborating!", time: "9:00 AM" },
  ]);
  const [newMessage, setNewMessage] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), sender: "You", text: newMessage, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
    ]);
    setNewMessage("");
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    setTasks((prev) => [
      { id: Date.now().toString(), title: newTaskTitle, status: "todo", assignee: "Unassigned", priority: "medium" },
      ...prev,
    ]);
    setNewTaskTitle("");
    toast({ title: "Task Added", description: "New task has been created." });
  };

  const toggleTaskStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t
      )
    );
  };

  const priorityColor = (p: string) => {
    switch (p) {
      case "high": return "text-red-400 border-red-400/30";
      case "medium": return "text-amber-400 border-amber-400/30";
      default: return "text-green-400 border-green-400/30";
    }
  };

  const statusIcon = (s: string) => {
    switch (s) {
      case "done": return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      case "in_progress": return <Clock className="h-4 w-4 text-blue-400" />;
      default: return <Circle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Team Collaboration</h2>
          <p className="text-muted-foreground text-sm">Tasks, communication, and scheduling</p>
        </div>
        <Button size="sm" variant="outline">
          <UserPlus className="h-4 w-4 mr-1.5" />Invite Member
        </Button>
      </div>

      <Tabs defaultValue="tasks" className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="tasks"><KanbanSquare className="h-4 w-4 mr-1.5" />Tasks</TabsTrigger>
          <TabsTrigger value="chat"><MessageSquare className="h-4 w-4 mr-1.5" />Chat</TabsTrigger>
          <TabsTrigger value="calendar"><CalendarDays className="h-4 w-4 mr-1.5" />Calendar</TabsTrigger>
          <TabsTrigger value="team"><Users className="h-4 w-4 mr-1.5" />Team</TabsTrigger>
        </TabsList>

        {/* Tasks Board */}
        <TabsContent value="tasks">
          <div className="space-y-4">
            {/* Add Task */}
            <Card className="bg-card/50 border-border/50">
              <CardContent className="p-3 flex gap-2">
                <Input
                  placeholder="Add a new task..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
                />
                <Button onClick={handleAddTask} size="sm"><Plus className="h-4 w-4" /></Button>
              </CardContent>
            </Card>

            {/* Kanban-style columns */}
            <div className="grid md:grid-cols-3 gap-4">
              {(["todo", "in_progress", "done"] as const).map((status) => (
                <div key={status}>
                  <div className="flex items-center gap-2 mb-3 px-1">
                    {statusIcon(status)}
                    <span className="text-sm font-medium text-foreground capitalize">{status.replace("_", " ")}</span>
                    <Badge variant="secondary" className="ml-auto text-xs">{tasks.filter((t) => t.status === status).length}</Badge>
                  </div>
                  <div className="space-y-2">
                    {tasks.filter((t) => t.status === status).map((task) => (
                      <Card
                        key={task.id}
                        className="bg-card/50 border-border/50 cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => toggleTaskStatus(task.id)}
                      >
                        <CardContent className="p-3 space-y-2">
                          <div className="text-sm font-medium text-foreground">{task.title}</div>
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className={`text-xs ${priorityColor(task.priority)}`}>
                              {task.priority}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{task.assignee}</span>
                          </div>
                          {task.dueDate && (
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <CalendarDays className="h-3 w-3" />{task.dueDate}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Chat */}
        <TabsContent value="chat">
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Team Chat</CardTitle>
              <CardDescription>Real-time team communication</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-[300px] overflow-y-auto space-y-3 p-3 rounded-lg bg-muted/20 border border-border/30">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === "You" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-lg p-3 ${msg.sender === "You" ? "bg-primary/20 text-foreground" : "bg-muted/50 text-foreground"}`}>
                      <div className="text-xs text-muted-foreground mb-1">{msg.sender} · {msg.time}</div>
                      <div className="text-sm">{msg.text}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                />
                <Button onClick={handleSendMessage} size="sm"><Send className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calendar */}
        <TabsContent value="calendar">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Upcoming Schedule</CardTitle>
              <CardDescription>Meetings, events, and deadlines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {SAMPLE_EVENTS.map((event) => (
                  <div key={event.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                      event.type === "meeting" ? "bg-blue-500/20 text-blue-400" :
                      event.type === "event" ? "bg-purple-500/20 text-purple-400" :
                      "bg-amber-500/20 text-amber-400"
                    }`}>
                      {event.type === "meeting" ? <Video className="h-5 w-5" /> :
                       event.type === "event" ? <CalendarDays className="h-5 w-5" /> :
                       <CheckCircle2 className="h-5 w-5" />}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-foreground">{event.title}</div>
                      <div className="text-xs text-muted-foreground">{event.date} · {event.time}</div>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize">{event.type}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Members */}
        <TabsContent value="team">
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { name: "Dr. Lyman Montgomery", role: "Founder & CEO", status: "active", avatar: "LM" },
              { name: "Clair AI", role: "AI Concierge", status: "active", avatar: "🤖" },
              { name: "AI Content Engine", role: "Content Automation", status: "active", avatar: "📝" },
              { name: "Affiliate System", role: "Partner Management", status: "active", avatar: "🤝" },
            ].map((member) => (
              <Card key={member.name} className="bg-card/50 border-border/50">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-semibold">
                    {member.avatar}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-foreground">{member.name}</div>
                    <div className="text-xs text-muted-foreground">{member.role}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full bg-green-400" />
                    <span className="text-xs text-green-400 capitalize">{member.status}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TeamModule;
