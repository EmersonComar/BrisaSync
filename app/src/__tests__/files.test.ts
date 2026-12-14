import { describe, expect, it } from "vitest";
import { grupos, resumo, resumoTexto } from "../lib/files";
import type { FileChange } from "../lib/types";

describe("files helpers", () => {
  const sample: FileChange[] = [
    { name: "a.txt", action: "sent" },
    { name: "b.txt", action: "sent" },
    { name: "c.txt", action: "received" },
  ];

  it("summarizes counts by action", () => {
    const r = resumo(sample);
    expect(r.find((item) => item.action === "sent")?.quantos).toBe(2);
    expect(r.find((item) => item.action === "received")?.quantos).toBe(1);
  });

  it("groups files by action", () => {
    const g = grupos(sample);
    expect(g.length).toBe(2);
    expect(g[0].itens.length).toBe(2);
  });

  it("counts changes beyond the stored list", () => {
    const omitidos = { sent: 20, deletedLocal: 3 };
    expect(resumoTexto(sample, omitidos)).toBe("22 enviados · 1 baixado · 3 apagados aqui");
    const g = grupos(sample, omitidos);
    expect(g.map((grupo) => [grupo.action, grupo.itens.length, grupo.semNome, grupo.total])).toEqual([
      ["sent", 2, 20, 22],
      ["received", 1, 0, 1],
      ["deletedLocal", 0, 3, 3],
    ]);
  });
});
