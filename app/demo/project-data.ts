export const documentKinds = {
  summary: "Zestawienie wymian",
  protocol: "Protokoły PDF",
  measurement: "Obmiar Excel",
  photoReport: "Raport ze zdjęciami",
  apartmentReport: "Raporty lokali",
  quickReport: "Raporty skrócone",
  photo: "Zdjęcia",
  video: "Nagrania",
} as const;

export type DocumentKind = keyof typeof documentKinds;

export type DemoApartment = {
  id: string;
  number: string;
  completed: boolean | null;
  installed: number;
  planned: number | null;
};

export type DemoLocation = {
  id: string;
  city: string;
  address: string;
  apartments: DemoApartment[];
};

export type DemoDocument = {
  file: string;
  kind: DocumentKind;
  locationId: string;
  apartmentId?: string;
};

export type DemoProject = {
  name: string;
  locations: DemoLocation[];
  documents: DemoDocument[];
};

export function fileUrl(document: DemoDocument) {
  return `../demo-data/files/${encodeURIComponent(document.file)}`;
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function label(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function apartment(value: unknown): value is DemoApartment {
  return record(value) && label(value.id) && label(value.number) &&
    (typeof value.completed === "boolean" || value.completed === null) && count(value.installed) &&
    (value.planned === null || (count(value.planned) && value.installed <= value.planned));
}

function location(value: unknown): value is DemoLocation {
  return record(value) && label(value.id) && label(value.city) && label(value.address) &&
    Array.isArray(value.apartments) && value.apartments.every(apartment) &&
    new Set(value.apartments.map(item => item.id)).size === value.apartments.length;
}

export function readDemoProject(value: unknown): DemoProject | null {
  if (value === null) return null;
  if (!record(value) || !label(value.name) ||
      !Array.isArray(value.locations) || !value.locations.every(location) ||
      !Array.isArray(value.documents)) {
    throw new Error("Invalid demo project");
  }

  const locations = new Map<string, DemoLocation>(value.locations.map(item => [item.id, item]));
  if (locations.size !== value.locations.length) throw new Error("Duplicate demo location");

  const files = new Set<string>();
  const documents: DemoDocument[] = [];
  for (const item of value.documents) {
    if (!record(item) || !label(item.file) ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]{0,149}$/.test(item.file) ||
        !label(item.kind) || !Object.hasOwn(documentKinds, item.kind) ||
        !label(item.locationId)) {
      throw new Error("Invalid demo document");
    }
    const owner = locations.get(item.locationId);
    if (!owner || files.has(item.file) ||
        (item.apartmentId !== undefined && !owner.apartments.some(row => row.id === item.apartmentId))) {
      throw new Error("Invalid demo document reference");
    }
    files.add(item.file);
    documents.push({
      file: item.file,
      kind: item.kind as DocumentKind,
      locationId: item.locationId,
      apartmentId: typeof item.apartmentId === "string" ? item.apartmentId : undefined,
    });
  }
  return { name: value.name, locations: value.locations, documents };
}
