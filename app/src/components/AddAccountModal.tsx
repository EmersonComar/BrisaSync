import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { Modal } from "./Modal";
import { DriveSetupWizard } from "./DriveSetupWizard";
import { DropboxSetupWizard } from "./DropboxSetupWizard";
import { api, errorMessage } from "../lib/bridge";
import { useT } from "../lib/i18n";

export function AddAccountModal({
  onClose,
  onConnect,
  onOpenSettings,
}: {
  onClose: () => void;
  onConnect: (
    provider: string,
    name: string,
    extra?: { url?: string; user?: string; pass?: string; clientId?: string; clientSecret?: string },
  ) => Promise<void>;
  onOpenSettings: (
    secao: "settings-google-oauth" | "settings-dropbox-oauth",
  ) => void;
}) {
  const t = useT();
  const [provider, setProvider] = useState("drive");
  const [name, setName] = useState("");
  const [ncUrl, setNcUrl] = useState("");
  const [ncUser, setNcUser] = useState("");
  const [ncPass, setNcPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decorrido, setDecorrido] = useState(0);
  const [showDriveWizard, setShowDriveWizard] = useState(false);
  const [showDropboxWizard, setShowDropboxWizard] = useState(false);
  /** Dropbox: app padrão (o de Ajustes ou o do BrisaSync) ou um app próprio só desta conta. */
  const [appDropbox, setAppDropbox] = useState<"padrao" | "proprio">("padrao");
  /** De onde vem o app padrão do Dropbox, para nomear a opção certa. */
  const [fonteDropbox, setFonteDropbox] = useState<"usuario" | "brisasync" | "rclone">("brisasync");

  useEffect(() => {
    let vivo = true;
    void api
      .oauthInfo()
      .then((info) => {
        if (vivo) setFonteDropbox(info.dropboxFonte);
      })
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, []);

  // Mesmo prazo do backend (`login_comum::PRAZO_DO_NAVEGADOR`): dez minutos.
  const prazo = 600;

  // Contador da espera: sem ele a janela parecia travada quando o navegador
  // ficava parado. O `tick` também deixa claro que o app continua vivo.
  useEffect(() => {
    if (!busy) {
      setDecorrido(0);
      return;
    }
    const inicio = Date.now();
    const timer = setInterval(() => setDecorrido(Math.floor((Date.now() - inicio) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [busy]);

  const cancelar = () => {
    // Desiste de verdade: o laço local da autorização para na hora.
    void api.cancelAuthorization().catch(() => undefined);
    setBusy(false);
    onClose();
  };

  const submit = async () => {
    if (provider === "drive") {
      setShowDriveWizard(true);
      return;
    }
    if (provider === "dropbox" && appDropbox === "proprio") {
      setShowDropboxWizard(true);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onConnect(
        provider,
        name,
        provider === "nextcloud" ? { url: ncUrl, user: ncUser, pass: ncPass } : undefined,
      );
      onClose();
    } catch (cause) {
      setError(errorMessage(cause));
      setBusy(false);
    }
  };

  if (showDriveWizard) {
    return (
      <DriveSetupWizard
        name={name}
        onClose={() => {
          setShowDriveWizard(false);
          onClose();
        }}
        onConnect={onConnect}
      />
    );
  }

  if (showDropboxWizard) {
    return (
      <DropboxSetupWizard
        name={name}
        onVoltar={() => setShowDropboxWizard(false)}
        onClose={() => {
          setShowDropboxWizard(false);
          onClose();
        }}
        onConnect={onConnect}
      />
    );
  }

  /** O botão abre um assistente (Drive, app próprio do Dropbox) ou conecta direto. */
  const abreAssistente = provider === "drive" || (provider === "dropbox" && appDropbox === "proprio");

  return (
    <Modal
      title={t("Conectar conta")}
      onClose={busy ? () => undefined : onClose}
      footer={
        <>
          <button className="btn ghost" onClick={busy ? cancelar : onClose}>
            {t("Cancelar")}
          </button>
          <button className="btn primary" onClick={() => void submit()} disabled={busy || !name.trim()}>
            {busy ? (
              <Icon name="refresh" size={15} className="spin" />
            ) : abreAssistente ? null : (
              <Icon name="link" size={15} />
            )}
            {busy
              ? t("Aguardando autorização…")
              : abreAssistente
                ? t("Continuar")
                : t("Conectar")}
            {!busy && abreAssistente ? <Icon name="chevron-right" size={15} /> : null}
          </button>
        </>
      }
    >
      <div className="provider-picker">
        <button
          className={`provider-option ${provider === "drive" ? "selected" : ""}`}
          aria-pressed={provider === "drive"}
          onClick={() => setProvider("drive")}
          disabled={busy}
        >
          <span className="provider drive" style={{ width: 30, height: 30 }}>
            <Icon name="drive" size={16} />
          </span>
          Google Drive
        </button>
        <button
          className={`provider-option ${provider === "onedrive" ? "selected" : ""}`}
          aria-pressed={provider === "onedrive"}
          onClick={() => setProvider("onedrive")}
          disabled={busy}
        >
          <span className="provider onedrive" style={{ width: 30, height: 30 }}>
            <Icon name="onedrive" size={16} />
          </span>
          OneDrive
        </button>
        <button
          className={`provider-option ${provider === "dropbox" ? "selected" : ""}`}
          aria-pressed={provider === "dropbox"}
          onClick={() => setProvider("dropbox")}
          disabled={busy}
        >
          <span className="provider dropbox" style={{ width: 30, height: 30 }}>
            <Icon name="dropbox" size={16} />
          </span>
          Dropbox
        </button>
        <button
          className={`provider-option ${provider === "nextcloud" ? "selected" : ""}`}
          aria-pressed={provider === "nextcloud"}
          onClick={() => setProvider("nextcloud")}
          disabled={busy}
        >
          <span className="provider nextcloud" style={{ width: 30, height: 30 }}>
            <Icon name="nextcloud" size={16} />
          </span>
          Nextcloud
        </button>
      </div>

      <div className="field">
        <label htmlFor="account-name">{t("Nome da conta")}</label>
        <input
          id="account-name"
          className="input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t("Ex.: {exemplo}", {
            exemplo:
              provider === "drive"
                ? t("Drive pessoal")
                : provider === "onedrive"
                  ? t("OneDrive do trabalho")
                  : provider === "dropbox"
                    ? t("Dropbox pessoal")
                    : t("Nextcloud de casa"),
          })}
          disabled={busy}
        />
        <span className="hint">
          {t("É o nome que aparece no BrisaSync. Escolha um que diferencie esta conta das outras.")}
        </span>
      </div>

      {provider === "nextcloud" ? (
        <>
          <div className="field">
            <label htmlFor="nc-url">{t("Endereço do servidor")}</label>
            <input
              id="nc-url"
              className="input"
              value={ncUrl}
              onChange={(event) => setNcUrl(event.target.value)}
              placeholder="https://cloud.exemplo.com"
              disabled={busy}
            />
          </div>
          <div className="field">
            <label htmlFor="nc-user">{t("Usuário")}</label>
            <input
              id="nc-user"
              className="input"
              value={ncUser}
              onChange={(event) => setNcUser(event.target.value)}
              disabled={busy}
            />
          </div>
          <div className="field">
            <label htmlFor="nc-pass">{t("Senha de aplicativo")}</label>
            <input
              id="nc-pass"
              type="password"
              className="input"
              value={ncPass}
              onChange={(event) => setNcPass(event.target.value)}
              disabled={busy}
            />
            <span className="hint">
              {t("Gere uma senha de aplicativo em Segurança nas configurações da sua conta Nextcloud.")}
            </span>
          </div>
        </>
      ) : (
        <div className="banner info">
          <Icon name="shield" size={16} />
          {t("A autorização acontece no navegador. O BrisaSync nunca vê sua senha.")}
        </div>
      )}

      {/* No Drive cada conta usa um projeto OAuth próprio, escolhido no
          assistente (DriveSetupWizard): não há teto compartilhado a avisar. */}
      {provider === "drive" && !busy ? (
        <div className="banner info">
          <Icon name="info" size={16} />
          {t("No próximo passo você escolhe o projeto do Google que vai autorizar esta conta.")}
        </div>
      ) : null}

      {/* Dropbox: o app do BrisaSync (sem aprovação de produção, teto de 500
          contas) segue como padrão; o app próprio desta conta abre o guia
          (DropboxSetupWizard). Melhor oferecer antes do que depois do erro. */}
      {provider === "dropbox" && !busy ? (
        <div className="drive-modo-lista" role="radiogroup" aria-label={t("App do Dropbox")}>
          <button
            type="button"
            role="radio"
            aria-checked={appDropbox === "padrao"}
            className={`drive-modo-item ${appDropbox === "padrao" ? "selected" : ""}`}
            onClick={() => setAppDropbox("padrao")}
          >
            <span className="drive-modo-marca" aria-hidden="true" />
            <span className="drive-modo-texto">
              <span className="drive-modo-titulo">
                {fonteDropbox === "usuario" ? t("Seu app de Ajustes") : t("App do BrisaSync")}
                <span className="badge ok">{t("Recomendado")}</span>
              </span>
              <span className="drive-modo-desc">
                {fonteDropbox === "usuario"
                  ? t("Usa o app do Dropbox que você salvou em Ajustes → Avançado.")
                  : t(
                      "Conecta direto, sem configurar nada. O app do BrisaSync ainda aceita no máximo 500 contas no total, e o Dropbox pode recusar conexões novas antes disso.",
                    )}
              </span>
            </span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={appDropbox === "proprio"}
            className={`drive-modo-item ${appDropbox === "proprio" ? "selected" : ""}`}
            onClick={() => setAppDropbox("proprio")}
          >
            <span className="drive-modo-marca" aria-hidden="true" />
            <span className="drive-modo-texto">
              <span className="drive-modo-titulo">{t("App próprio do Dropbox")}</span>
              <span className="drive-modo-desc">
                {t(
                  "Crie um app seu no Dropbox, em uns 5 minutos, só para esta conta. A cota de requisições fica só sua e o limite do app do BrisaSync não se aplica.",
                )}
              </span>
            </span>
          </button>
        </div>
      ) : null}
      {provider === "dropbox" && !busy && fonteDropbox === "usuario" && appDropbox === "padrao" ? (
        <button
          type="button"
          className="link-btn drive-pular"
          onClick={() => onOpenSettings("settings-dropbox-oauth")}
        >
          {t("Ver o app em Ajustes → Avançado")}
        </button>
      ) : null}

      {error ? (
        <div className="banner danger">
          <Icon name="alert" size={16} />
          {error}
        </div>
      ) : null}

      {busy ? (
        <div className="banner info" style={{ alignItems: "flex-start" }}>
          <Icon name="refresh" size={16} className="spin" />
          <span>
            {t("Aguardando a autorização no navegador — {tempo} de {prazo}.", {
              tempo: `${String(Math.floor(decorrido / 60)).padStart(2, "0")}:${String(
                decorrido % 60,
              ).padStart(2, "0")}`,
              prazo: `${String(Math.floor(prazo / 60)).padStart(2, "0")}:${String(
                prazo % 60,
              ).padStart(2, "0")}`,
            })}
            <br />
            <span className="muted" style={{ fontSize: "var(--fs-sm)" }}>
              {t(
                "Esta caixa fecha sozinha ao concluir. Se o navegador não abriu, clique em Cancelar e tente de novo.",
              )}
            </span>
          </span>
        </div>
      ) : null}
    </Modal>
  );
}
