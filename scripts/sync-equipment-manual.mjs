#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inventoryPath = path.join(root, 'client/src/data/equipment-inventory.json');
const manualPath = path.join(root, 'client/src/data/manual-data.json');
const inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
const manual = JSON.parse(fs.readFileSync(manualPath, 'utf8'));
const photoCount = inventory.items.reduce((count, item) => count + item.photos.length, 0);
const identities = new Set();
const hashes = new Set();

const section = {
  id: inventory.sectionId,
  title: inventory.title,
  content: '',
  intro: `**${inventory.items.length} equipment entries · ${photoCount} photographs.** The 14 photographed entries retain the November 20 and December 1, 2026 batches. A provisional tractor entry was added December 5; its exact identity and photos are still needed. Tap a photo to enlarge it; matching manual links and their limitations are directly below the photos.\n\n**Details still to record:** exact storage locations, serial numbers, purchase dates, working condition and service history. Backgrounds in photos have not been used to assign locations or map pins. The roller/aerator and auger identifications remain tentative.\n\n**Maintenance records:** the larger equipment and attachments now have a Maintenance History panel below their manual references. Tell Manus which machine, what was done and when; confirmed work is recorded once and appears both here and in [Work History](/work-history). You can also use the [Equipment Maintenance page](/equipment-maintenance). There are no fabricated past service records, and no service intervals or replacement dates have been assigned without verified model information and service history. Future work belongs in the owner's Property Tasks until completed. The wood-splitter manual remains a priority once its identification plates are available.`,
  subsections: inventory.items.map(item => {
    if (identities.has(item.id)) throw new Error('Duplicate equipment id: ' + item.id);
    identities.add(item.id);
    const images = item.photos.map(photo => {
      if (!photo.url?.startsWith('/manus-storage/')) throw new Error('Photo not uploaded: ' + photo.sourceFilename);
      if (hashes.has(photo.sourceSha256)) throw new Error('Duplicate source photo: ' + photo.sourceFilename);
      hashes.add(photo.sourceSha256);
      return { url: photo.url, caption: photo.caption, category: 'equipment', width: photo.width, height: photo.height };
    });
    const content = [`**Identification:** ${item.status}`, item.evidence, ...item.details,
      `**Next details to record:** ${item.pending}`].join('\n\n');
    const references = (item.manuals ?? []).map(reference =>
      `**${reference.kind === 'request' ? 'Manufacturer manual request' : reference.kind === 'engine' ? 'Engine manual only' : reference.kind === 'parts' ? 'Parts manual' : "Owner / operator manual"}:** [${reference.title}](${reference.url})\n\n${reference.note}`
    );
    return {
      id: item.id, title: item.title, content, gallery: true, images,
      manualContent: [item.manualNote, ...references].join('\n\n'),
    };
  }),
};
const existingIndex = manual.sections.findIndex(candidate => candidate.id === section.id);
if (existingIndex < 0) manual.sections.push(section);
else manual.sections[existingIndex] = section;
manual.metadata.updated = 'December 5, 2026';
fs.writeFileSync(manualPath, JSON.stringify(manual, null, 2) + '\n');
console.log(`Synced ${inventory.items.length} equipment entries and ${photoCount} unique photos; existing sections preserved.`);
