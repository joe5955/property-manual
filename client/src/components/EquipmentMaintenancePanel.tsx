import React, { useState } from "react";
import { Link } from "wouter";
import { History, Loader2, Plus, Save, Wrench, X } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { getMaintenanceEquipment, localToday } from "@shared/equipment";
import { getLoginUrl } from "@/const";

export interface MaintenanceHistoryEntry {
  id: number;
  sortDate: string;
  dateLabel: string;
  title: string;
  description: string | null;
  notes: string | null;
  sourceText: string | null;
  needsReview: boolean;
}

/** Presentation is separate so empty states, exact text and sorting can be tested. */
export function MaintenanceTimeline({ records, equipmentId }: { records: MaintenanceHistoryEntry[]; equipmentId: string }) {
  if (records.length === 0) {
    return <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">No maintenance recorded yet. This does not mean no maintenance has been performed.</p>;
  }
  const newestFirst = [...records].sort((a, b) => b.sortDate.localeCompare(a.sortDate) || b.id - a.id);
  return <ol className="space-y-4 border-l-2 border-primary/20 pl-4" aria-label="Recorded maintenance, newest first">
    {newestFirst.map((record) => <li key={record.id} className="space-y-2 break-words">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-primary">{record.dateLabel}</span>
        {record.needsReview && <Badge variant="outline">Needs owner review</Badge>}
      </div>
      <h5 className="font-medium">{record.title}</h5>
      {record.description && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{record.description}</p>}
      {record.notes && <p className="whitespace-pre-wrap text-xs text-muted-foreground">Notes: {record.notes}</p>}
      <Link href={`/work-history?equipment=${encodeURIComponent(equipmentId)}#work-record-${record.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
        <History className="h-3 w-3" aria-hidden="true" /> View / edit in Work History
      </Link>
    </li>)}
  </ol>;
}

export default function EquipmentMaintenancePanel({ equipmentId }: { equipmentId: string }) {
  const equipment = getMaintenanceEquipment(equipmentId);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { toast } = useToast();
  const utils = trpc.useUtils();
  const { data: records = [], isLoading, error, refetch } = trpc.equipmentMaintenance.list.useQuery({ equipmentId }, { enabled: Boolean(equipment), retry: false });
  const mutation = trpc.equipmentMaintenance.create.useMutation();
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState(localToday);
  const [workDone, setWorkDone] = useState("");
  const [notes, setNotes] = useState("");
  const [sourceKey, setSourceKey] = useState(() => `equipment-${crypto.randomUUID()}`);

  if (!equipment) return null;
  const reset = () => {
    setShowForm(false); setDate(localToday()); setWorkDone(""); setNotes("");
    setSourceKey(`equipment-${crypto.randomUUID()}`);
  };
  const save = async () => {
    const text = workDone.trim();
    if (!date || !text) {
      toast({ title: "Date and work done are required", variant: "destructive" }); return;
    }
    const firstLine = text.split("\n")[0];
    const title = firstLine.length > 255 ? `${firstLine.slice(0, 252)}...` : firstLine;
    try {
      await mutation.mutateAsync({ equipmentId, sortDate: date, title,
        description: text === title ? undefined : text, notes: notes.trim() || undefined, sourceKey });
      await Promise.all([utils.workRecords.list.invalidate(), utils.equipmentMaintenance.list.invalidate()]);
      toast({ title: "Maintenance recorded", description: `Saved once for ${equipment.title} and included in Work History.` });
      reset();
    } catch (err: unknown) {
      toast({ title: "Could not record maintenance", description: err instanceof Error ? err.message : "Please retry.", variant: "destructive" });
    }
  };

  return <section className="space-y-4 rounded-lg border border-primary/20 bg-primary/[0.025] p-4 sm:p-5" aria-label={`${equipment.title} maintenance history`}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h4 className="flex items-center gap-2 font-semibold"><Wrench className="h-4 w-4 text-primary" aria-hidden="true" /> Maintenance History</h4>
      {isAdmin && <Button size="sm" variant={showForm ? "outline" : "default"} disabled={mutation.isPending} onClick={() => showForm ? reset() : setShowForm(true)} className="gap-1.5">
        {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{showForm ? "Cancel" : "Add maintenance"}
      </Button>}
    </div>
    <p className="text-xs leading-5 text-muted-foreground">Tell Manus which machine, what was done, and when. Confirmed work appears here and in Work History as the same record—not two copies. Newest entries appear first.</p>
    {showForm && isAdmin && <div className="space-y-4 rounded-md border bg-background p-4">
      <div className="space-y-2">
        <label htmlFor={`${equipmentId}-service-date`} className="text-sm font-medium">Work date *</label>
        <Input id={`${equipmentId}-service-date`} type="date" value={date} disabled={mutation.isPending} onChange={(event) => setDate(event.target.value)} className="max-w-xs" />
      </div>
      <div className="space-y-2">
        <label htmlFor={`${equipmentId}-service-work`} className="text-sm font-medium">What was done? *</label>
        <Textarea id={`${equipmentId}-service-work`} value={workDone} maxLength={5000} disabled={mutation.isPending} onChange={(event) => setWorkDone(event.target.value)} placeholder="Describe actual maintenance or repairs performed." className="min-h-24" />
      </div>
      <div className="space-y-2">
        <label htmlFor={`${equipmentId}-service-notes`} className="text-sm font-medium">Additional notes (optional)</label>
        <Textarea id={`${equipmentId}-service-notes`} value={notes} maxLength={3000} disabled={mutation.isPending} onChange={(event) => setNotes(event.target.value)} placeholder="Parts, who did the work, actual time, or meter reading—only if known." />
      </div>
      <p className="text-xs text-muted-foreground">This records completed work. Put future jobs in Property Tasks instead.</p>
      <div className="flex justify-end"><Button onClick={save} disabled={mutation.isPending} className="gap-2">
        {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{mutation.isPending ? "Saving..." : "Save maintenance"}
      </Button></div>
    </div>}
    {isLoading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading maintenance...</p>
      : error ? <div className="space-y-2 rounded-md border border-destructive/30 p-3 text-sm" role="alert"><p>Maintenance history could not be loaded. No records have been changed.</p><Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button></div>
      : <MaintenanceTimeline records={records} equipmentId={equipmentId} />}
    {!isAdmin && <div className="space-y-2"><p className="text-xs text-muted-foreground">Website entry and editing require owner sign-in. You can also send the work details to Manus.</p>{!user && <Button size="sm" variant="outline" onClick={() => { window.location.href = getLoginUrl(); }}>Owner sign-in</Button>}</div>}
    <Link href={`/equipment-maintenance?equipment=${encodeURIComponent(equipmentId)}`} className="inline-block text-xs font-medium text-primary hover:underline">Open this equipment's maintenance page</Link>
  </section>;
}
