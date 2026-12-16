import { describe, expect, it } from "vitest";
import { demoBackend } from "../lib/demo";

describe("demonstração: lixeira", () => {
  it("restaurar tira o item da lista e esvaziar zera", async () => {
    const antes = await demoBackend.listTrash();
    expect(antes.length).toBeGreaterThan(1);
    const destino = await demoBackend.restoreTrashItem(antes[0].id, "/tmp/destino");
    expect(destino.startsWith("/tmp/destino")).toBe(true);
    const depois = await demoBackend.listTrash();
    expect(depois.map((i) => i.id)).not.toContain(antes[0].id);
    expect(depois).toHaveLength(antes.length - 1);
    await demoBackend.emptyTrash();
    expect(await demoBackend.listTrash()).toEqual([]);
  });
});
