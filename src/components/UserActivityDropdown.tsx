import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Search,
  Download,
  ChevronDown,
  Clock,
  User,
  Users,
} from "lucide-react";

interface LogEntry {
  id: string;
  user: string;
  action: string;
  object: string;
  timestamp: string;
  status: "success" | "pending" | "flagged";
  detail: string;
}

const MY_LOGS: LogEntry[] = [
  { id: "1", user: "You", action: "Added protocol", object: "Screening V3", timestamp: "2026-02-23 09:14", status: "success", detail: "Uploaded screening-v3.pdf and triggered logic build." },
  { id: "2", user: "You", action: "Moved participant", object: "Jane Doe → Engaged", timestamp: "2026-02-23 08:42", status: "success", detail: "Participant moved from Qualified to Engaged stage. Outreach email queued." },
  { id: "3", user: "You", action: "Edited field", object: "Study CARDIO-001 status", timestamp: "2026-02-22 17:30", status: "success", detail: "Changed status from 'Active' to 'Enrolling'." },
  { id: "4", user: "You", action: "Sent questionnaire", object: "Pre-screen Q1 to John S.", timestamp: "2026-02-22 14:15", status: "pending", detail: "Questionnaire sent via email. Awaiting response." },
];

const TEAM_LOGS: LogEntry[] = [
  { id: "t1", user: "Dr. Smith", action: "Triggered workflow", object: "Consent stage", timestamp: "2026-02-23 10:05", status: "success", detail: "Batch-triggered consent workflow for 12 participants." },
  { id: "t2", user: "Nurse B.", action: "Flagged participant", object: "ID-4521", timestamp: "2026-02-23 09:50", status: "flagged", detail: "Participant flagged for missing lab results. Escalated to PI." },
  { id: "t3", user: "CRA Johnson", action: "Exported data", object: "CARDIO-001 audit", timestamp: "2026-02-22 16:00", status: "success", detail: "Full audit trail exported as CSV for sponsor review." },
  { id: "t4", user: "You", action: "Added protocol", object: "Screening V3", timestamp: "2026-02-23 09:14", status: "success", detail: "Uploaded screening-v3.pdf and triggered logic build." },
];

const statusColor: Record<string, string> = {
  success: "bg-[hsl(var(--state-qualified-bg))] text-[hsl(var(--state-qualified))] border-[hsl(var(--state-qualified))]/20",
  pending: "bg-[hsl(var(--state-engaged-bg))] text-[hsl(var(--state-engaged))] border-[hsl(var(--state-engaged))]/20",
  flagged: "bg-[hsl(var(--state-disqualified-bg))] text-[hsl(var(--state-disqualified))] border-[hsl(var(--state-disqualified))]/20",
};

function LogList({ logs, search, dateFilter }: { logs: LogEntry[]; search: string; dateFilter: string }) {
  const filtered = logs.filter((l) => {
    const matchSearch = !search || `${l.action} ${l.object} ${l.user}`.toLowerCase().includes(search.toLowerCase());
    const matchDate = !dateFilter || l.timestamp.startsWith(dateFilter);
    return matchSearch && matchDate;
  });

  if (filtered.length === 0) {
    return <p className="text-xs text-muted-foreground py-6 text-center">No matching entries.</p>;
  }

  return (
    <div className="space-y-1">
      {filtered.map((log) => (
        <Collapsible key={log.id}>
          <CollapsibleTrigger className="w-full text-left px-3 py-2 rounded-md hover:bg-muted/60 transition-colors group">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">
                  {log.user !== "You" && <span className="text-muted-foreground">{log.user} · </span>}
                  {log.action}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">{log.object}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 ${statusColor[log.status]}`}>
                  {log.status}
                </Badge>
                <ChevronDown className="h-3 w-3 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
              <Clock className="h-2.5 w-2.5" /> {log.timestamp}
            </p>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="px-3 pb-2 pt-1 ml-2 border-l-2 border-border">
              <p className="text-xs text-muted-foreground leading-relaxed">{log.detail}</p>
            </div>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}

export function UserActivityDropdown() {
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const handleExport = () => {
    const rows = TEAM_LOGS.map((l) => `${l.timestamp},${l.user},${l.action},${l.object},${l.status}`);
    const csv = "Timestamp,User,Action,Object,Status\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "activity-log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="h-8 w-8 rounded-full bg-topbar-foreground/15 flex items-center justify-center text-xs font-medium text-topbar-foreground hover:bg-topbar-foreground/25 transition-colors focus:outline-none focus:ring-2 focus:ring-ring/30">
          CR
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[400px] p-0 bg-popover border-border shadow-xl">
        {/* Search & filter bar */}
        <div className="p-3 border-b border-border space-y-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search activity…"
              className="h-8 pl-8 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Input
            type="date"
            className="h-8 text-xs"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>

        <Tabs defaultValue="my" className="w-full">
          <TabsList className="w-full rounded-none border-b border-border bg-transparent h-9">
            <TabsTrigger value="my" className="flex-1 gap-1 text-xs rounded-none data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              <User className="h-3 w-3" /> My Activity
            </TabsTrigger>
            <TabsTrigger value="team" className="flex-1 gap-1 text-xs rounded-none data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              <Users className="h-3 w-3" /> Team Activity
            </TabsTrigger>
          </TabsList>
          <div className="max-h-[350px] overflow-y-auto p-1">
            <TabsContent value="my" className="mt-0">
              <LogList logs={MY_LOGS} search={search} dateFilter={dateFilter} />
            </TabsContent>
            <TabsContent value="team" className="mt-0">
              <LogList logs={TEAM_LOGS} search={search} dateFilter={dateFilter} />
            </TabsContent>
          </div>
        </Tabs>

        <div className="p-2 border-t border-border">
          <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs h-8" onClick={handleExport}>
            <Download className="h-3 w-3" /> Export to CSV
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
