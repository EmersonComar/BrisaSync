import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { api } from "../lib/bridge";
import { Trash } from "../views/Trash";

describe("Trash: esvaziar a lixeira", () => {
  afterEach(() => vi.restoreAllMocks());

  it("erro ao esvaziar mantém a lista e recarrega", async () => {
    const mensagem = "não foi possível esvaziar a lixeira: permissão negada";
    const item = { id: "t1", name: "velho.txt", relativePath: "x", size: 1, deletedAt: Date.now() };
    const lista = vi.spyOn(api, "listTrash").mockResolvedValue([item] as never);
    vi.spyOn(api, "emptyTrash").mockRejectedValue(new Error(mensagem));
    const notify = vi.fn();
    render(<Trash notify={notify} onCountChange={vi.fn()} />);

    fireEvent.click(await screen.findByRole("button", { name: "Esvaziar lixeira" }));
    const antes = lista.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Esvaziar" }));

    await waitFor(() => expect(notify).toHaveBeenCalledWith(mensagem, "error"));
    await waitFor(() => expect(lista.mock.calls.length).toBeGreaterThan(antes));
    expect(screen.getByText("velho.txt")).toBeInTheDocument();
    expect(notify).not.toHaveBeenCalledWith("Lixeira esvaziada.", "ok");
  });
});

describe("Trash: botão Restaurar", () => {
  afterEach(() => vi.restoreAllMocks());

  it("cada botão diz qual arquivo restaura e fica desligado enquanto restaura", async () => {
    const a = { id: "t1", name: "a.txt", relativePath: "x", size: 1, deletedAt: Date.now() };
    const b = { id: "t2", name: "b.txt", relativePath: "y", size: 1, deletedAt: Date.now() };
    vi.spyOn(api, "listTrash").mockResolvedValue([a, b] as never);
    let liberar: (v: string) => void = () => undefined;
    const restaurar = vi
      .spyOn(api, "restoreTrashItem")
      .mockImplementation(() => new Promise<string>((r) => (liberar = r)));
    render(<Trash notify={vi.fn()} onCountChange={vi.fn()} />);
    const botaoA = await screen.findByRole("button", { name: "Restaurar a.txt" });
    expect(screen.getByRole("button", { name: "Restaurar b.txt" })).toBeEnabled();
    fireEvent.click(botaoA);
    await waitFor(() => expect(botaoA).toBeDisabled());
    fireEvent.click(botaoA);
    expect(restaurar).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Restaurar b.txt" })).toBeEnabled();
    liberar("/tmp/demonstracao/a.txt");
    await waitFor(() => expect(botaoA).toBeEnabled());
  });
});
