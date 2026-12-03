import { useState } from "react";
import { ArrowUpRight, BookOpen, ExternalLink, Search } from "lucide-react";
import { globoCatalogUrl, globoCategories, globoSearchUrl } from "@/lib/globo-catalog";

export function GloboCatalog() {
  const [query, setQuery] = useState("");
  return <section className="globo-catalog">
    <div className="globo-catalog-heading"><div><p className="eyebrow">CATÁLOGO OFICIAL</p><h1>Receitas Globo</h1><p>Receitas, ingredientes e preparos na fonte original.</p></div><a className="btn btn-secondary" href={globoCatalogUrl} target="_blank" rel="noopener noreferrer"><BookOpen size={18} /> Todo o catálogo <ExternalLink size={16} /></a></div>
    <form className="globo-search" action={`${globoCatalogUrl}busca/`} method="get" target="_blank" rel="noopener noreferrer" onSubmit={e => { e.preventDefault(); window.open(globoSearchUrl(query), "_blank", "noopener,noreferrer"); }}>
      <label className="search-box"><Search size={20} /><input name="q" aria-label="Buscar no catálogo Receitas Globo" maxLength={200} value={query} onChange={e => setQuery(e.target.value)} placeholder="Qual receita ou ingrediente você procura?" /></label>
      <button type="submit" className="btn btn-primary"><Search size={17} /> Buscar na Globo <ArrowUpRight size={17} /></button>
    </form>
    <div className="globo-category-heading"><h2>Categorias</h2><span><ExternalLink size={14} /> Abrem no site Receitas Globo</span></div>
    <div className="globo-categories">{globoCategories.map(category => <a key={category.path} href={`${globoCatalogUrl}${category.path}`} target="_blank" rel="noopener noreferrer"><span>{category.name}</span><ArrowUpRight size={18} /></a>)}</div>
  </section>;
}