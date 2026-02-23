import React, { useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import {
  Upload,
  FileText,
  X,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";

interface AddProtocolModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/csv",
  "application/json",
];
const ACCEPTED_EXT = ".pdf,.docx,.csv,.json";

export function AddProtocolModal({ open, onOpenChange }: AddProtocolModalProps) {
  const [tab, setTab] = useState("upload");

  // Upload state
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);

  // Manual form state
  const [form, setForm] = useState({
    name: "",
    version: "",
    department: "",
    effectiveDate: "",
    triggerConditions: "",
    escalationPath: "",
    notes: "",
  });
  const [steps, setSteps] = useState([{ rule: "" }]);

  const resetState = () => {
    setFile(null);
    setUploadProgress(0);
    setForm({ name: "", version: "", department: "", effectiveDate: "", triggerConditions: "", escalationPath: "", notes: "" });
    setSteps([{ rule: "" }]);
    setTab("upload");
  };

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setUploadProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 30 + 10;
      if (p >= 100) {
        p = 100;
        clearInterval(iv);
      }
      setUploadProgress(Math.min(p, 100));
    }, 300);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleSave = () => {
    toast({ title: "Protocol saved", description: "Logic build triggered successfully." });
    resetState();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetState(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Add Protocol</DialogTitle>
          <DialogDescription>Upload a document or enter protocol details manually.</DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab} className="mt-2">
          <TabsList className="w-full">
            <TabsTrigger value="upload" className="flex-1 gap-1.5">
              <Upload className="h-3.5 w-3.5" /> Upload Protocol
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex-1 gap-1.5">
              <FileText className="h-3.5 w-3.5" /> Enter Manually
            </TabsTrigger>
          </TabsList>

          {/* ---- UPLOAD TAB ---- */}
          <TabsContent value="upload" className="space-y-4 pt-4">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              className={`border-2 border-dashed rounded-lg p-10 text-center transition-colors ${
                dragOver ? "border-primary bg-primary/5" : "border-border bg-muted/30"
              }`}
            >
              <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">
                Drag & drop your file here
              </p>
              <p className="text-xs text-muted-foreground mb-3">
                PDF, DOCX, CSV, JSON
              </p>
              <label>
                <input
                  type="file"
                  accept={ACCEPTED_EXT}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
                <Button variant="outline" size="sm" asChild>
                  <span>Browse Files</span>
                </Button>
              </label>
            </div>

            {file && (
              <div className="border rounded-lg p-4 space-y-3 bg-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 text-primary" />
                    <span className="font-medium truncate max-w-[300px]">{file.name}</span>
                    <span className="text-muted-foreground text-xs">
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setFile(null); setUploadProgress(0); }}>
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <Progress value={uploadProgress} className="h-2" />
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  {uploadProgress >= 100 ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[hsl(var(--state-qualified))]" />
                      <span className="text-[hsl(var(--state-qualified))] font-medium">Upload complete</span>
                    </>
                  ) : (
                    <span>Uploading… {Math.round(uploadProgress)}%</span>
                  )}
                </div>
              </div>
            )}

            <Button className="w-full" disabled={!file || uploadProgress < 100} onClick={handleSave}>
              Save &amp; Build Logic
            </Button>
          </TabsContent>

          {/* ---- MANUAL TAB ---- */}
          <TabsContent value="manual" className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="proto-name" className="text-xs">Protocol Name</Label>
                <Input id="proto-name" placeholder="e.g. Screening V2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proto-version" className="text-xs">Version</Label>
                <Input id="proto-version" placeholder="e.g. 1.0" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proto-dept" className="text-xs">Department</Label>
                <Input id="proto-dept" placeholder="e.g. Clinical Ops" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proto-date" className="text-xs">Effective Date</Label>
                <Input id="proto-date" type="date" value={form.effectiveDate} onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })} />
              </div>
            </div>

            {/* Dynamic steps */}
            <div className="space-y-2">
              <Label className="text-xs">Steps / Rules</Label>
              {steps.map((step, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    placeholder={`Step ${i + 1}`}
                    value={step.rule}
                    onChange={(e) => {
                      const next = [...steps];
                      next[i] = { rule: e.target.value };
                      setSteps(next);
                    }}
                    className="flex-1"
                  />
                  {steps.length > 1 && (
                    <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" onClick={() => setSteps(steps.filter((_, j) => j !== i))}>
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" className="gap-1" onClick={() => setSteps([...steps, { rule: "" }])}>
                <Plus className="h-3 w-3" /> Add Step
              </Button>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proto-trigger" className="text-xs">Trigger Conditions</Label>
              <Textarea id="proto-trigger" placeholder="Describe when this protocol activates…" rows={2} value={form.triggerConditions} onChange={(e) => setForm({ ...form, triggerConditions: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="proto-escalation" className="text-xs">Escalation Path</Label>
              <Input id="proto-escalation" placeholder="e.g. PI → Sponsor CRA" value={form.escalationPath} onChange={(e) => setForm({ ...form, escalationPath: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="proto-notes" className="text-xs">Notes</Label>
              <Textarea id="proto-notes" placeholder="Additional notes…" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>

            <Button className="w-full" disabled={!form.name} onClick={handleSave}>
              Save &amp; Build Logic
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
