import { afterEach, describe, expect, it } from "vitest";
import { errorMessage } from "../lib/bridge";
import { definirIdioma } from "../lib/i18n";

describe("errorMessage", () => {
  afterEach(() => definirIdioma("pt"));

  it("o texto genérico segue o idioma escolhido", () => {
    definirIdioma("pt");
    expect(errorMessage(null)).toBe("Algo deu errado.");
    definirIdioma("en");
    expect(errorMessage(null)).toBe("Something went wrong.");
  });
});
