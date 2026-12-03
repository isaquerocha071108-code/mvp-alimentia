import { useState, type ButtonHTMLAttributes } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, HandHeart, Landmark, Loader2, MapPin, Search } from "lucide-react";
import { searchInstitutions } from "@/lib/institutions.functions";
import { searchInstitutionsInput } from "@/lib/institution-search";
import type { ProfileRow } from "@/lib/alimentia-data";

function Button({ className = "btn-secondary", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`btn ${className}`} {...props} />;
}

export function InstitutionFinder({ profile, onDonate }: { profile: ProfileRow; onDonate: (name: string) => void }) {
  const [postalCode, setPostalCode] = useState(profile.postal_code);
  const [radiusKm, setRadiusKm] = useState<5 | 10 | 25 | 50>(25);
  const [submitted, setSubmitted] = useState<{ postalCode: string; radiusKm: 5 | 10 | 25 | 50 } | null>(null);
  const [validation, setValidation] = useState("");
  const call = useServerFn(searchInstitutions);
  const qc = useQueryClient();
  const search = useQuery({
    queryKey: ["google-institutions", profile.id, submitted?.postalCode, submitted?.radiusKm],
    queryFn: async () => {
      if (!submitted) return null;
      const result = await call({ data: submitted });
      void qc.invalidateQueries({ queryKey: ["profile"] });
      if (result.error) throw new Error(result.error);
      return result;
    },
    enabled: submitted !== null, staleTime: 5 * 60000, gcTime: 5 * 60000,
    retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false, refetchOnMount: false,
  });
  return <section className="institution-finder">
    <div className="finder-heading"><MapPin size={22} /><div><h2>Instituições perto de você</h2><p>{profile.account_type === "business" ? "CEP do estabelecimento" : "CEP da sua residência"}</p></div></div>
    <form className="finder-form" onSubmit={e => {
      e.preventDefault();
      const parsed = searchInstitutionsInput.safeParse({ postalCode, radiusKm });
      if (!parsed.success) { setValidation("Informe um CEP válido com 8 dígitos."); return; }
      setValidation("");
      if (submitted?.postalCode === parsed.data.postalCode && submitted.radiusKm === parsed.data.radiusKm) {
        if (search.isError || search.isStale) void search.refetch();
      } else setSubmitted(parsed.data);
    }}>
      <label>CEP<input aria-label="CEP para buscar instituições" inputMode="numeric" autoComplete="postal-code" value={postalCode} maxLength={9} placeholder="00000-000" onChange={e => { const digits = e.target.value.replace(/\D/g, "").slice(0, 8); setPostalCode(digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits); }} /></label>
      <label>Distância aproximada<select aria-label="Distância da busca" value={radiusKm} onChange={e => { const value = Number(e.target.value); if (value === 5 || value === 10 || value === 25 || value === 50) setRadiusKm(value); }}>{[5, 10, 25, 50].map(km => <option key={km} value={km}>Até {km} km</option>)}</select></label>
      <Button type="submit" className="btn-primary" disabled={search.isFetching}>{search.isFetching ? <Loader2 size={18} className="spin" /> : <Search size={18} />}{search.isFetching ? "Buscando..." : "Buscar no Google"}</Button>
    </form>
    {validation && <p role="alert" className="finder-error">{validation}</p>}
    {search.isError && <p role="alert" className="finder-error">{search.error.message}</p>}
    {search.isFetching && <div role="status" className="finder-loading"><Loader2 className="spin" size={20} /> Localizando organizações na região...</div>}
    {search.data && !search.isFetching && <>
      <div className="finder-results-heading"><strong>{search.data.locality} · {search.data.places.length} resultados</strong><span>Fonte: Google Maps · distâncias em linha reta a partir do CEP</span></div>
      <p className="finder-disclaimer">Confirme diretamente com a instituição se ela recebe alimentos e quais condições exige. Resultados do Google não representam parceria ou habilitação sanitária e fiscal.</p>
      <div className="institution-grid">{search.data.places.map(place => <article className="panel institution-card google-institution" key={place.id}>
        <div className="institution-top"><span className="ngo-logo"><Landmark size={23} /></span><span className="verified">Google Maps</span></div>
        <h3>{place.name}</h3><p><MapPin size={15} />{place.address}</p><strong>{place.distance.toLocaleString("pt-BR")} km aproximadamente</strong>
        <div className="institution-actions"><a className="btn btn-secondary" target="_blank" rel="noopener noreferrer" href={place.mapsUrl}><ExternalLink size={16} /> Ver no Google</a><Button className="btn-primary" onClick={() => onDonate(place.name)}><HandHeart size={16} /> Usar em doação</Button></div>
        {place.attributions.map((a, i) => <small key={i}>{a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer">{a.name}</a> : a.name}</small>)}
      </article>)}</div>
      {!search.data.places.length && <div className="empty-state"><Landmark size={28} /><strong>Nenhuma instituição encontrada nesta busca</strong><span>Consulte um raio maior ou cadastre uma organização que você conhece.</span></div>}
    </>}
  </section>;
}