import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { distanceKm, searchInstitutionsInput, type InstitutionPlace, type InstitutionSearchResult } from "./institution-search";

export const searchInstitutions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => searchInstitutionsInput.parse(input))
  .handler(async ({ data, context }): Promise<InstitutionSearchResult> => {
    const key = process.env['GOOGLE_MAPS_API_KEY'];
    const lovableKey = process.env['LOVABLE_API_KEY'];
    const result: InstitutionSearchResult = { postalCode: data.postalCode, locality: "", places: [], error: null };
    if (!key || !lovableKey) return { ...result, error: "Conecte o Google Maps para buscar instituições próximas." };
    const headers = { Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': key };
    const base = "https://connector-gateway.lovable.dev/google_maps";
    const providerJson = async (response: Response) => {
      if (response.status === 403) {
        const body = await response.text();
        console.error(`Google Maps [403]: ${body}`);
        const detail = JSON.parse(body) as { error?: { details?: { reason?: string }[] } };
        const reason = detail.error?.details?.find(d => d.reason)?.reason;
        if (reason === "API_KEY_HTTP_REFERRER_BLOCKED") throw new Error("A chave de servidor do Google está restrita a sites. Ajuste essa chave para servidor no Google Cloud Console.");
        if (reason === "API_KEY_SERVICE_BLOCKED") throw new Error("Ative Geocoding API e Places API (New) nas permissões da chave de servidor no Google Cloud Console.");
        throw new Error("O Google negou a consulta (403). Verifique as permissões da conexão Google Maps.");
      }
      if (!response.ok) {
        console.error(`Google Maps [${response.status}]: ${await response.text()}`);
        throw new Error(response.status === 429 ? "Limite de consultas do Google atingido. Tente mais tarde." : `Não foi possível consultar o Google (${response.status}). Tente novamente mais tarde.`);
      }
      return response.json();
    };
    try {
      let lat: number | null = null;
      let lng: number | null = null;
      let locality = "";
      {
        const response = await fetch(`${base}/maps/api/geocode/json?components=${encodeURIComponent(`postal_code:${data.postalCode}|country:BR`)}&language=pt-BR`, { headers, signal: AbortSignal.timeout(15000) });
        const geo = await providerJson(response) as { status: string; error_message?: string; results?: { address_components: { long_name: string; short_name: string; types: string[] }[]; geometry: { location: { lat: number; lng: number } } }[] };
        const match = geo.results?.[0];
        if (geo.status !== "OK" || !match) {
          if (geo.status !== "ZERO_RESULTS") console.error(`Google Geocoding [${geo.status}]: ${geo.error_message ?? ""}`);
          throw new Error(geo.status === "ZERO_RESULTS" ? "CEP não encontrado. Confira os números e tente novamente." : `O Google não conseguiu localizar o CEP (${geo.status}). Verifique a conexão.`);
        }
        const country = match.address_components.find(c => c.types.includes("country"));
        const postal = match.address_components.find(c => c.types.includes("postal_code"));
        if (country?.short_name !== "BR" || postal?.long_name.replace(/\D/g, "") !== data.postalCode) throw new Error("O Google não localizou esse CEP com precisão. Confira o CEP informado.");
        lat = match.geometry.location.lat;
        lng = match.geometry.location.lng;
        const city = match.address_components.find(c => c.types.includes("administrative_area_level_2") || c.types.includes("locality"))?.long_name ?? "";
        const state = match.address_components.find(c => c.types.includes("administrative_area_level_1"))?.short_name ?? "";
        locality = [city, state].filter(Boolean).join(" · ");
        const { error: savedError } = await context.supabase.from("profiles").update({ postal_code: data.postalCode, updated_at: new Date().toISOString() }).eq("id", context.userId);
        if (savedError) throw new Error("Não foi possível salvar seu CEP. Tente novamente.");
      }
      if (lat === null || lng === null || !Number.isFinite(lat) || !Number.isFinite(lng)) throw new Error("Localização do CEP indisponível.");
      result.locality = locality;
      const response = await fetch(`${base}/places/v1/places:searchText`, {
        method: "POST", headers: { ...headers, "Content-Type": "application/json", "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.attributions" },
        body: JSON.stringify({ textQuery: `bancos de alimentos e ONGs que recebem doação de alimentos em ${locality}`, languageCode: "pt-BR", regionCode: "BR", pageSize: 20, locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: data.radiusKm * 1000 } } }),
        signal: AbortSignal.timeout(15000),
      });
      const payload = await providerJson(response) as { places?: { id?: string; displayName?: { text?: string }; formattedAddress?: string; location?: { latitude: number; longitude: number }; googleMapsUri?: string; attributions?: { provider?: string; providerUri?: string }[] }[] };
      const unique = new Map<string, InstitutionPlace>();
      for (const place of payload.places ?? []) {
        if (!place.id || !place.displayName?.text || !place.location) continue;
        const distance = distanceKm({ lat, lng }, { lat: place.location.latitude, lng: place.location.longitude });
        if (!Number.isFinite(distance) || distance > data.radiusKm) continue;
        unique.set(place.id, { id: place.id, name: place.displayName.text, address: place.formattedAddress ?? "", distance: Math.round(distance * 10) / 10, mapsUrl: place.googleMapsUri?.startsWith("https://") ? place.googleMapsUri : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.displayName.text)}&query_place_id=${encodeURIComponent(place.id)}`, attributions: (place.attributions ?? []).map(a => ({ name: a.provider ?? "", url: a.providerUri?.startsWith("https://") ? a.providerUri : "" })) });
      }
      return { ...result, places: [...unique.values()].sort((a, b) => a.distance - b.distance) };
    } catch (error) {
      return { ...result, error: error instanceof Error ? error.message : "Não foi possível buscar instituições agora." };
    }
  });