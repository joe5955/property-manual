import { useEffect } from "react";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ChevronRight, FileText, MapPin, Home, Wrench, Shield, Droplet, Zap, Anchor, AlertTriangle } from "lucide-react";
import RequestQuoteButton from "@/components/RequestQuoteButton";
import { Streamdown } from "streamdown";
import manualData from "@/data/manual-data.json";
import NotFound from "@/pages/NotFound";
import EquipmentPhotoGallery, { type EquipmentPhoto } from "@/components/EquipmentPhotoGallery";
import EquipmentMaintenancePanel from "@/components/EquipmentMaintenancePanel";
import { getMaintenanceEquipment } from "@shared/equipment";

// Define types for the manual data structure
interface ManualItem {
  title: string;
  content: string;
}

interface ManualSubsection {
  id: string;
  title: string;
  content: string;
  intro?: string;
  items?: ManualItem[];
  images?: EquipmentPhoto[];
  gallery?: boolean;
  manualContent?: string;
}

interface ManualSection {
  id: string;
  title: string;
  content: string;
  intro?: string;
  subsections: ManualSubsection[];
}

export default function Section() {
  const [match, params] = useRoute("/section/:id");
  const sectionId = params?.id;

  // Honor direct links and search results, including same-section hash navigation.
  useEffect(() => {
    const scroll = () => {
      const rawId = window.location.hash.slice(1);
      let id = rawId;
      try { id = decodeURIComponent(rawId); } catch { /* Keep invalid hashes harmless. */ }
      const target = id ? document.getElementById(id) : null;
      if (target) target.scrollIntoView({ block: "start" });
      else window.scrollTo(0, 0);
    };
    let frame = window.requestAnimationFrame(scroll);
    const scheduleScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(scroll);
    };
    const events = ["hashchange", "popstate", "pushState", "replaceState"];
    events.forEach(event => window.addEventListener(event, scheduleScroll));
    return () => {
      window.cancelAnimationFrame(frame);
      events.forEach(event => window.removeEventListener(event, scheduleScroll));
    };
  }, [sectionId]);

  if (!match || !params) return <NotFound />;
  const section = manualData.sections.find(s => s.id === sectionId) as ManualSection | undefined;
  if (!section) return <NotFound />;

  // Helper to get icon for section
  const getSectionIcon = (id: string) => {
    if (id.includes("overview")) return <Home className="h-6 w-6" />;
    if (id.includes("map") || id.includes("location")) return <MapPin className="h-6 w-6" />;
    if (id.includes("legal") || id.includes("deed")) return <FileText className="h-6 w-6" />;
    if (id.includes("maintenance") || id.includes("repair") || id.includes("equipment")) return <Wrench className="h-6 w-6" />;
    if (id.includes("security") || id.includes("access")) return <Shield className="h-6 w-6" />;
    if (id.includes("water") || id.includes("plumbing")) return <Droplet className="h-6 w-6" />;
    if (id.includes("electric") || id.includes("power")) return <Zap className="h-6 w-6" />;
    if (id.includes("dock") || id.includes("marine")) return <Anchor className="h-6 w-6" />;
    return <FileText className="h-6 w-6" />;
  };

  return (
    <>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Breadcrumb & Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Dashboard</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-foreground">{section.title}</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              {getSectionIcon(section.id)}
            </div>
            <div>
              <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-foreground">{section.title}</h1>
              {(section as any).address ? (
                <p className="text-muted-foreground mt-1 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                  {(section as any).address}
                </p>
              ) : (
                <p className="text-muted-foreground mt-1">Property Manual Section</p>
              )}
            </div>
          </div>
        </div>

        <Separator />

        {section.id === "equipment-machinery" && (
          <div className="space-y-2 max-w-xl">
            <label htmlFor="equipment-jump" className="text-sm font-medium">Jump to equipment</label>
            <select id="equipment-jump" aria-label="Jump to equipment" defaultValue=""
              className="w-full rounded-md border border-input bg-background text-foreground p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onChange={(event) => { window.location.hash = event.target.value; }}>
              <option value="" disabled>Select an item ({section.subsections.length})</option>
              {section.subsections.map(sub => <option key={sub.id} value={sub.id}>{sub.title}</option>)}
            </select>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Content Area */}
          <div className="lg:col-span-4 space-y-8">
            {/* Intro Content */}
            {section.intro && (
              <Card className="border-none shadow-none bg-transparent">
                <CardContent className="p-0">
                  <article className="prose prose-stone dark:prose-invert max-w-none">
                    <Streamdown
                      components={{
                        img: ({ src, alt }) => (
                          <img src={src} alt={alt} className="rounded-lg max-w-[50%] h-auto" loading="lazy" />
                        ),
                      }}
                    >{section.intro}</Streamdown>
                  </article>
                </CardContent>
              </Card>
            )}

            {/* Subsections */}
            {section.subsections.map((subsection, idx) => {
              // Check if this is a critical alert section to add the quote button
              const isCriticalWaterHeater = subsection.title.toLowerCase().includes("critical") && 
                                          subsection.title.toLowerCase().includes("water heater");
              
              // Extract details based on section ID
              let quoteDetails = null;
              if (isCriticalWaterHeater) {
                if (section.id === "farm-house") {
                  quoteDetails = {
                    buildingName: "Farm House",
                    applianceName: "Water Heater",
                    modelNumber: "Bradford White MI50S6DS21",
                    serialNumber: "ZB2783563",
                    age: "25 years (Feb 2001)",
                    notes: "50 Gallon. CRITICAL FAILURE RISK."
                  };
                } else if (section.id === "lighthouse-point-beach-house") {
                  quoteDetails = {
                    buildingName: "Lighthouse Point Beach House",
                    applianceName: "Water Heater",
                    modelNumber: "Bradford White",
                    serialNumber: "Unknown",
                    age: "22 years (2004)",
                    notes: "CRITICAL FAILURE RISK. Exceeds 8-12 year lifespan."
                  };
                }
              }

              return (
                <Card key={subsection.id} id={subsection.id} className={`scroll-mt-24 overflow-hidden border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300 ${isCriticalWaterHeater ? 'border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-900/10' : ''}`}>
                  <CardHeader className={`bg-muted/30 border-b border-border/40 pb-4 ${isCriticalWaterHeater ? 'bg-red-100/50 dark:bg-red-900/20' : ''}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <CardTitle className={`font-serif text-xl ${isCriticalWaterHeater ? 'text-red-700 dark:text-red-400 flex items-center gap-2' : 'text-primary'}`}>
                        {isCriticalWaterHeater && <AlertTriangle className="h-5 w-5" />}
                        {subsection.title}
                      </CardTitle>
                      {isCriticalWaterHeater && quoteDetails && (
                        <RequestQuoteButton {...quoteDetails} />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                  {subsection.intro && (
                    <article className="prose prose-stone dark:prose-invert max-w-none text-sm">
                      <Streamdown
                        components={{
                          img: ({ src, alt }) => (
                            <img src={src} alt={alt} className="rounded-lg max-w-[50%] h-auto" loading="lazy" />
                          ),
                        }}
                      >{subsection.intro}</Streamdown>
                    </article>
                  )}
                  
                  {subsection.items && subsection.items.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      {subsection.items.map((item, itemIdx) => (
                        <div key={itemIdx} className="bg-background rounded-lg p-4 border border-border/60 hover:border-primary/30 transition-colors">
                          <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-secondary"></div>
                            {item.title}
                          </h4>
                          <div className="prose prose-sm dark:prose-invert max-w-none text-sm text-muted-foreground">
                            <Streamdown>{item.content}</Streamdown>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Render content if it exists (regardless of intro) */}
                  {(!subsection.items || subsection.items.length === 0) && subsection.content && (
                    <article className="prose prose-stone dark:prose-invert max-w-none text-sm">
                      <Streamdown
                        components={{
                          img: ({ src, alt }) => (
                            <img src={src} alt={alt} className="rounded-lg max-w-[50%] h-auto" loading="lazy" />
                          ),
                        }}
                      >{subsection.content}</Streamdown>
                    </article>
                  )}

                  {/* Render subsection images if they exist */}
                  {subsection.gallery && subsection.images && (
                    <EquipmentPhotoGallery title={subsection.title} photos={subsection.images} />
                  )}
                  {!subsection.gallery && (subsection as any).images && (subsection as any).images.length > 0 && (
                    <div className="mt-6 space-y-4">
                      <h4 className="font-medium text-foreground">{subsection.title} Photos</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(subsection as any).images.map((image: any, imgIdx: number) => (
                          <div key={imgIdx} className="space-y-2">
                            <img 
                              src={image.url} 
                              alt={image.caption || `${subsection.title} photo ${imgIdx + 1}`}
                              className="w-full h-auto rounded-lg border border-border shadow-sm hover:shadow-md transition-shadow"
                              loading="lazy"
                            />
                            {image.caption && (
                              <p className="text-sm text-muted-foreground text-center">{image.caption}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {subsection.manualContent && (
                    <article className="prose prose-sm prose-stone dark:prose-invert max-w-none text-sm rounded-md bg-primary/5 p-4 break-words">
                      <Streamdown>{subsection.manualContent}</Streamdown>
                    </article>
                  )}
                  {section.id === "equipment-machinery" && getMaintenanceEquipment(subsection.id) && (
                    <EquipmentMaintenancePanel equipmentId={subsection.id} />
                  )}
                </CardContent>
              </Card>
              );
            })}

            {/* Fallback if no subsections */}
            {section.subsections.length === 0 && section.content && (
              <Card>
                <CardContent className="p-6">
                  <article className="prose prose-stone dark:prose-invert max-w-none">
                    <Streamdown
                      components={{
                        img: ({ src, alt }) => (
                          <img src={src} alt={alt} className="rounded-lg max-w-[50%] h-auto" loading="lazy" />
                        ),
                      }}
                    >{section.content}</Streamdown>
                  </article>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar / Table of Contents */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="bg-muted/30 border-none shadow-none">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">On This Page</CardTitle>
                </CardHeader>
                <CardContent className="p-0 px-6 pb-6">
                  <nav className="flex flex-col space-y-1">
                    {section.subsections.map((sub, idx) => (
                      <a 
                        key={idx} 
                        href={`#${sub.id}`} 
                        className="text-sm text-muted-foreground hover:text-primary py-1.5 border-l-2 border-transparent hover:border-primary pl-3 transition-all duration-200"
                      >
                        {sub.title}
                      </a>
                    ))}
                    {section.subsections.length === 0 && (
                      <span className="text-sm text-muted-foreground italic pl-3">No subsections</span>
                    )}
                  </nav>
                </CardContent>
              </Card>

              <Card className="bg-primary/5 border-primary/10">
                <CardContent className="p-4">
                  <h4 className="font-serif font-bold text-primary mb-2">Need Updates?</h4>
                  <p className="text-xs text-muted-foreground mb-3">
                    Information in this manual should be verified periodically. Last updated: {(manualData.metadata as any).updated || "Feb 2026"}
                  </p>
                  <Button variant="outline" size="sm" className="w-full text-xs h-8">
                    Request Update
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
