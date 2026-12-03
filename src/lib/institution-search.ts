import { z } from "zod";

export const searchInstitutionsInput = z.object({
  postalCode: z.string().transform(v => v.replace(/[\s-]/g, "")).pipe(z.string().regex(/^\d{8}$/, "Informe um CEP válido com 8 dígitos.")),
  radiusKm: z.union([z.literal(5), z.literal(10), z.literal(25), z.literal(50)]),
});

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export type InstitutionPlace = { id: string; name: string; address: string; distance: number; mapsUrl: string; attributions: { name: string; url: string }[] };
export type InstitutionSearchResult = { postalCode: string; locality: string; places: InstitutionPlace[]; error: string | null };