export const globoCatalogUrl = "https://receitas.globo.com/";

export function globoSearchUrl(query: string) {
  const text = query.trim().slice(0, 200);
  return text ? `${globoCatalogUrl}busca/?q=${encodeURIComponent(text)}` : globoCatalogUrl;
}

// Public category links checked on Receitas Globo's homepage; no recipe text is imported.
export const globoCategories = [
  { name: "Bolos", path: "tipos-de-prato/bolos/" },
  { name: "Doces e sobremesas", path: "tipos-de-prato/doces-e-sobremesas/" },
  { name: "Saladas", path: "tipos-de-prato/saladas/" },
  { name: "Carnes", path: "tipos-de-prato/carnes/" },
  { name: "Frango e outras aves", path: "tipos-de-prato/aves/" },
  { name: "Peixes e frutos do mar", path: "tipos-de-prato/peixes-e-frutos-do-mar/" },
  { name: "Petiscos", path: "tipos-de-prato/lanches/petiscos/" },
  { name: "Drinks e bebidas", path: "tipos-de-prato/drinks-e-bebidas/" },
  { name: "Air fryer", path: "tudo-sobre/air-fryer/" },
  { name: "Micro-ondas", path: "tudo-sobre/micro-ondas/" },
  { name: "Comidas saudáveis", path: "dietas/saudavel/" },
  { name: "Ana Maria Braga", path: "ana-maria-braga/" },
  { name: "Receitas da TV", path: "receitas-da-tv/" },
  { name: "Chef de Alto Nível", path: "receitas-da-tv/chef-de-alto-nivel/" },
  { name: "Me Dá a Receita?", path: "series-originais/me-da-a-receita/" },
  { name: "Dicas e técnicas", path: "blog/dicas-e-tecnicas/" },
];