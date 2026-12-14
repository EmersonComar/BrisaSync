import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AddAccountModal } from "../components/AddAccountModal";

function abrir() {
  const onOpenSettings = vi.fn();
  render(
    <AddAccountModal
      onClose={() => {}}
      onConnect={async () => {}}
      onOpenSettings={onOpenSettings}
    />,
  );
  return onOpenSettings;
}

describe("AddAccountModal: aviso por provedor", () => {
  it("Dropbox oferece o app do BrisaSync (com o limite) ou um app próprio com guia", () => {
    const onConnect = vi.fn(async () => {});
    render(<AddAccountModal onClose={() => {}} onConnect={onConnect} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /Dropbox/ }));
    expect(screen.getByText(/500 contas/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Nome da conta"), { target: { value: "Dropbox casa" } });
    fireEvent.click(screen.getByRole("radio", { name: /App próprio do Dropbox/ }));
    fireEvent.click(screen.getByRole("button", { name: /Continuar/ }));
    expect(screen.getByText("Criar o app")).toBeInTheDocument();
    expect(onConnect).not.toHaveBeenCalled();
  });

  it("Google não mostra o aviso de teto: cada conta usa o próprio projeto", () => {
    abrir();
    expect(screen.queryByRole("button", { name: "Como contornar" })).toBeNull();
    expect(screen.getByText(/escolhe o projeto do Google/)).toBeTruthy();
  });

  it("nome da conta é obrigatório", () => {
    abrir();
    const continuar = screen.getByRole("button", { name: /Continuar/ });
    expect((continuar as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Nome da conta"), { target: { value: "Drive pessoal" } });
    expect((continuar as HTMLButtonElement).disabled).toBe(false);
  });

  it("app próprio do Dropbox manda App key e App secret só desta conta", async () => {
    const onConnect = vi.fn(async () => {});
    render(<AddAccountModal onClose={() => {}} onConnect={onConnect} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /Dropbox/ }));
    fireEvent.change(screen.getByLabelText("Nome da conta"), { target: { value: "Dropbox casa" } });
    fireEvent.click(screen.getByRole("radio", { name: /App próprio do Dropbox/ }));
    fireEvent.click(screen.getByRole("button", { name: /Continuar/ }));
    fireEvent.click(screen.getByRole("button", { name: /Já tenho um app/ }));
    const autorizar = screen.getByRole("button", { name: /Autorizar no navegador/ }) as HTMLButtonElement;
    expect(autorizar.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("App key"), { target: { value: " abc123 " } });
    fireEvent.change(screen.getByLabelText("App secret"), { target: { value: "xyz789" } });
    expect(autorizar.disabled).toBe(false);
    fireEvent.click(autorizar);
    await vi.waitFor(() =>
      expect(onConnect).toHaveBeenCalledWith("dropbox", "Dropbox casa", {
        clientId: "abc123",
        clientSecret: "xyz789",
      }),
    );
  });

  it("OneDrive e Nextcloud não mostram aviso de verificação", () => {
    abrir();
    for (const nome of [/OneDrive/, /Nextcloud/]) {
      fireEvent.click(screen.getByRole("button", { name: nome }));
      expect(screen.queryByRole("button", { name: "Como contornar" })).toBeNull();
    }
  });
});
