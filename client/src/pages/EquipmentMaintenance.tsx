import { Link, useLocation, useSearch } from "wouter";
import { Wrench } from "lucide-react";
import EquipmentMaintenancePanel from "@/components/EquipmentMaintenancePanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { maintenanceEquipment, getMaintenanceEquipment } from "@shared/equipment";

export default function EquipmentMaintenance() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const requestedId = new URLSearchParams(search).get("equipment");
  const selected = getMaintenanceEquipment(requestedId) ?? maintenanceEquipment[0];
  return <div className="space-y-6">
    <header className="max-w-3xl space-y-3">
      <h1 className="flex items-center gap-3 font-serif text-3xl font-bold text-primary"><Wrench className="h-7 w-7" /> Equipment Maintenance</h1>
      <p className="text-muted-foreground">A dated service history for the larger machines and attachments. Select the equipment to see its recorded work.</p>
      <div className="rounded-lg border bg-primary/5 p-4 text-sm leading-6">
        <p><strong>Phone workflow:</strong> use the microphone in Manus and say the machine name, what you did, and the date. Manus records your confirmed details; you do not have to fill in the website form.</p>
        <p className="mt-2 text-muted-foreground">If you say “today,” use your local property date. If the machine is unclear, we will identify it first. This is not an automatic Fieldy connection or a background listener.</p>
      </div>
    </header>
    <div className="max-w-xl space-y-2">
      <label htmlFor="maintenance-equipment" className="text-sm font-medium">Equipment</label>
      <select id="maintenance-equipment" value={selected.id} onChange={(event) => navigate(`/equipment-maintenance?equipment=${encodeURIComponent(event.target.value)}`)} className="w-full rounded-md border border-input bg-background p-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {maintenanceEquipment.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
      {requestedId && !getMaintenanceEquipment(requestedId) && <p role="alert" className="text-xs text-muted-foreground">That equipment reference is not recognized. Please choose the correct machine.</p>}
    </div>
    <Card>
      <CardHeader><CardTitle className="font-serif text-xl text-primary">{selected.title}</CardTitle><Link href={selected.href} className="text-sm text-primary hover:underline">View equipment photos, identification and manuals</Link></CardHeader>
      <CardContent className="space-y-4">
        {selected.id === "tractor-identification-pending" && <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">Provisional tractor entry: make, model and exact unit are not yet confirmed. If there is more than one tractor, identify the correct one before adding work.</p>}
        <EquipmentMaintenancePanel key={selected.id} equipmentId={selected.id} />
      </CardContent>
    </Card>
    <p className="text-sm text-muted-foreground">Each entry is also included in <Link href="/work-history" className="text-primary hover:underline">Work History</Link>. Planned jobs remain in <Link href="/tasks" className="text-primary hover:underline">Property Tasks</Link> until completed. No past service has been invented or automatically assigned.</p>
  </div>;
}
