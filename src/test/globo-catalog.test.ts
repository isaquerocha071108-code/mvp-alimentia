import { describe, expect, it } from "vitest";
import { globoCatalogUrl, globoCategories, globoSearchUrl } from "@/lib/globo-catalog";

describe("official Globo recipe discovery without AI requests", () => {
  it("opens Globo's own search with the user's ingredients", () => {
    const url = new URL(globoSearchUrl(" arroz e feijão "));
    expect(url.origin).toBe("https://receitas.globo.com");
    expect(url.pathname).toBe("/busca/");
    expect(url.searchParams.get("q")).toBe("arroz e feijão");
  });
  it("opens the whole official catalog for an empty search", () => { expect(globoSearchUrl("  ")).toBe("https://receitas.globo.com/"); });
  it("encodes special characters as search text, not additional parameters", () => {
    const url = new URL(globoSearchUrl("pão & queijo?redirect=example.com"));
    expect(url.searchParams.get("q")).toBe("pão & queijo?redirect=example.com");
    expect(url.searchParams.has("redirect")).toBe(false);
  });
  it("keeps category navigation on the official source", () => {
    expect(globoCategories.length).toBe(16);
    expect(globoCategories.find(c => c.name === "Bolos")?.path).toBe("tipos-de-prato/bolos/");
    for (const category of globoCategories) expect(new URL(category.path, globoCatalogUrl).origin).toBe("https://receitas.globo.com");
  });
});