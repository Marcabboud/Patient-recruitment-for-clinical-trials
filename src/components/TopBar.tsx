import { useState } from "react";
import { useAppState, UserRole } from "@/context/AppContext";
import { FlaskConical, Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AddProtocolModal } from "@/components/AddProtocolModal";
import { UserActivityDropdown } from "@/components/UserActivityDropdown";

const roleLabels: Record<UserRole, string> = {
  site: "Site / CRC",
  cro: "CRO",
  sponsor: "Sponsor",
};

export function TopBar() {
  const { currentStudy, studies, setCurrentStudy, currentRole, setCurrentRole } = useAppState();
  const [protocolOpen, setProtocolOpen] = useState(false);

  return (
    <>
      <header className="h-14 bg-topbar text-topbar-foreground flex items-center px-6 shrink-0">
        <div className="flex items-center gap-2 mr-4">
          <FlaskConical className="h-5 w-5 opacity-80" />
          <span className="font-semibold text-sm tracking-wide">TrialFlow</span>
        </div>

        {/* Role switcher */}
        <Select value={currentRole} onValueChange={(v) => setCurrentRole(v as UserRole)}>
          <SelectTrigger className="w-[130px] bg-topbar border-topbar-foreground/20 text-topbar-foreground hover:bg-topbar-foreground/10 focus:ring-topbar-foreground/30 text-xs h-8 mr-4">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            {(Object.keys(roleLabels) as UserRole[]).map((role) => (
              <SelectItem key={role} value={role} className="text-sm">
                {roleLabels[role]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Study selector — only for Site role */}
        {currentRole === "site" && (
          <div className="flex-1 flex justify-center items-center gap-3">
            <Select value={currentStudy.id} onValueChange={setCurrentStudy}>
              <SelectTrigger className="w-[360px] bg-topbar border-topbar-foreground/20 text-topbar-foreground hover:bg-topbar-foreground/10 focus:ring-topbar-foreground/30 text-sm h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {studies.map((study) => (
                  <SelectItem key={study.id} value={study.id} className="text-sm">
                    <div className="flex flex-col">
                      <span>{study.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {study.protocol} · {study.sponsor}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 border-topbar-foreground/20 bg-topbar text-topbar-foreground hover:bg-topbar-foreground/10 text-xs font-medium"
              onClick={() => setProtocolOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Protocol
            </Button>
          </div>
        )}

        {/* CRO/Sponsor: just fill space */}
        {currentRole !== "site" && <div className="flex-1" />}

        <div className="flex items-center gap-4 text-sm">
          {currentRole === "site" && (
            <span className="text-topbar-foreground/60 text-xs">
              {currentStudy.status}
            </span>
          )}
          <UserActivityDropdown />
        </div>
      </header>

      <AddProtocolModal open={protocolOpen} onOpenChange={setProtocolOpen} />
    </>
  );
}
