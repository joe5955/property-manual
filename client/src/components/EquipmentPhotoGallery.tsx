import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface EquipmentPhoto {
  url: string;
  caption: string;
  width?: number;
  height?: number;
}

export default function EquipmentPhotoGallery({ title, photos }: { title: string; photos: EquipmentPhoto[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const photo = selected === null ? undefined : photos[selected];
  const changePhoto = (offset: number) => {
    if (selected !== null) setSelected((selected + offset + photos.length) % photos.length);
  };

  if (photos.length === 0) return null;

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Tap a photo to enlarge it. All images retain their full frame.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {photos.map((image, index) => (
          <figure key={image.url} className="space-y-2">
            <button
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Enlarge ${image.caption}`}
              className="group relative block w-full rounded-lg border border-border bg-muted/20 p-2 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img src={image.url} alt={image.caption} width={image.width} height={image.height}
                loading="lazy" className="h-60 w-full object-contain rounded-md" />
              <Maximize2 aria-hidden="true" className="absolute right-3 bottom-3 h-4 w-4 text-primary" />
            </button>
            <figcaption className="text-xs text-muted-foreground leading-relaxed">{image.caption}</figcaption>
          </figure>
        ))}
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-4xl max-h-[92dvh] overflow-y-auto p-4 sm:p-6"
          onKeyDown={(event) => {
            if (photos.length < 2) return;
            if (event.key === "ArrowLeft") { event.preventDefault(); changePhoto(-1); }
            if (event.key === "ArrowRight") { event.preventDefault(); changePhoto(1); }
          }}>
          <DialogHeader className="pr-7">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{photo?.caption}</DialogDescription>
          </DialogHeader>
          {photo && <img src={photo.url} alt={photo.caption} className="w-full max-h-[60dvh] object-contain rounded-md" />}
          <div className="flex items-center justify-between gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => changePhoto(-1)} disabled={photos.length < 2} aria-label="Previous equipment photo">
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <span className="text-xs text-muted-foreground">{selected === null ? 0 : selected + 1} / {photos.length}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => changePhoto(1)} disabled={photos.length < 2} aria-label="Next equipment photo">
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
