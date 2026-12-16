import { describe, it, expect } from "vitest";
import { parseGoogleCredentialsJson } from "../components/DriveSetupWizard";

const VALID_INSTALLED = JSON.stringify({
  installed: {
    client_id: "123-abc.apps.googleusercontent.com",
    client_secret: "GOCSPX-secret",
    project_id: "my-project",
    auth_uri: "https://accounts.google.com/o/oauth2/auth",
    token_uri: "https://oauth2.googleapis.com/token",
  },
});

const VALID_FLAT = JSON.stringify({
  client_id: "456-def.apps.googleusercontent.com",
  client_secret: "GOCSPX-other",
});

describe("parseGoogleCredentialsJson", () => {
  it("extrai credenciais de um JSON com wrapper installed", () => {
    const result = parseGoogleCredentialsJson(VALID_INSTALLED);
    expect(result.clientId).toBe("123-abc.apps.googleusercontent.com");
    expect(result.clientSecret).toBe("GOCSPX-secret");
    expect(result.projectId).toBe("my-project");
  });

  it("extrai credenciais de um JSON sem wrapper (formato plano)", () => {
    const result = parseGoogleCredentialsJson(VALID_FLAT);
    expect(result.clientId).toBe("456-def.apps.googleusercontent.com");
    expect(result.clientSecret).toBe("GOCSPX-other");
  });

  it("rejeita JSON inválido", () => {
    expect(() => parseGoogleCredentialsJson("não é json")).toThrow("JSON válido");
  });

  it("rejeita service account", () => {
    const sa = JSON.stringify({ type: "service_account", project_id: "x" });
    expect(() => parseGoogleCredentialsJson(sa)).toThrow("Service Account");
  });

  it("rejeita web application sem installed", () => {
    const web = JSON.stringify({
      web: { client_id: "x.apps.googleusercontent.com", client_secret: "s" },
    });
    expect(() => parseGoogleCredentialsJson(web)).toThrow("Web application");
  });

  it("rejeita client_id sem o sufixo correto", () => {
    const bad = JSON.stringify({ client_id: "not-google-id", client_secret: "s" });
    expect(() => parseGoogleCredentialsJson(bad)).toThrow(".apps.googleusercontent.com");
  });

  it("rejeita quando falta client_id", () => {
    const noId = JSON.stringify({ client_secret: "s" });
    expect(() => parseGoogleCredentialsJson(noId)).toThrow("client_id");
  });

  it("rejeita quando falta client_secret", () => {
    const noSecret = JSON.stringify({ client_id: "123.apps.googleusercontent.com" });
    expect(() => parseGoogleCredentialsJson(noSecret)).toThrow("client_secret");
  });

  it("remove espaços em branco dos valores", () => {
    const padded = JSON.stringify({
      installed: {
        client_id: "  123-abc.apps.googleusercontent.com  ",
        client_secret: "  GOCSPX-secret  ",
        project_id: "  my-project  ",
      },
    });
    const result = parseGoogleCredentialsJson(padded);
    expect(result.clientId).toBe("123-abc.apps.googleusercontent.com");
    expect(result.clientSecret).toBe("GOCSPX-secret");
    expect(result.projectId).toBe("my-project");
  });
});

describe("parseGoogleCredentialsJson: mensagens traduzidas", () => {
  it("toda mensagem de erro tem tradução em inglês no dicionário", async () => {
    const { traduzir } = await import("../lib/i18n");
    const entradas = [
      "não é json",
      "42",
      JSON.stringify({ type: "service_account" }),
      JSON.stringify({ web: { client_id: "x" } }),
      JSON.stringify({ installed: { client_secret: "s" } }),
      JSON.stringify({ installed: { client_id: "x.apps.googleusercontent.com" } }),
      JSON.stringify({ installed: { client_id: "errado", client_secret: "s" } }),
    ];
    const mensagens = entradas.map((entrada) => {
      try {
        parseGoogleCredentialsJson(entrada);
        return "";
      } catch (e) {
        return (e as Error).message;
      }
    });
    expect(new Set(mensagens).size).toBe(7);
    for (const msg of mensagens) expect(traduzir("en", msg)).not.toBe(msg);
  });
});
