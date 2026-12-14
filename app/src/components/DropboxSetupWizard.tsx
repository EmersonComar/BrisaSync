import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { Modal } from "./Modal";
import { Copiavel, EtapasGuia, LinkExterno } from "./GuiaOAuth";
import { api, errorMessage } from "../lib/bridge";
import { useT } from "../lib/i18n";

/** Endereço de retorno fixo do login do Dropbox (`login_dropbox::RETORNO`). */
const RETORNO = "http://localhost:53682/";
const RETORNO_RESERVA = "http://127.0.0.1:53682/";

/** Permissões que a sincronização precisa (as mesmas do guia do site). */
const PERMISSOES = [
  "account_info.read",
  "files.metadata.read",
  "files.metadata.write",
  "files.content.read",
  "files.content.write",
  "sharing.read",
  "sharing.write",
];

/** App key e App secret só valem inteiros e sem espaço no meio (mesma regra de `login_dropbox::par_valido`). */
export function parDropboxValido(chave: string, segredo: string) {
  const ok = (valor: string) => valor.trim() !== "" && !/\s/.test(valor.trim());
  return ok(chave) && ok(segredo);
}

/**
 * Guia do app próprio do Dropbox, para uma conta só. O app do BrisaSync continua
 * sendo o caminho padrão (escolhido em AddAccountModal); este guia é para quem
 * quer a cota só sua ou esbarrou no limite de contas do app do BrisaSync.
 */
export function DropboxSetupWizard({
  name,
  onVoltar,
  onClose,
  onConnect,
}: {
  name: string;
  /** Volta para a escolha de provedor e de app. */
  onVoltar: () => void;
  onClose: () => void;
  onConnect: (
    provider: string,
    name: string,
    extra: { clientId: string; clientSecret: string },
  ) => Promise<void>;
}) {
  const t = useT();
  const [etapa, setEtapa] = useState(0);
  const [appKey, setAppKey] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [decorrido, setDecorrido] = useState(0);
  const prazo = 600;

  useEffect(() => {
    if (!busy) {
      setDecorrido(0);
      return;
    }
    const inicio = Date.now();
    const timer = setInterval(() => setDecorrido(Math.floor((Date.now() - inicio) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [busy]);

  const valido = parDropboxValido(appKey, appSecret);

  const autorizar = async () => {
    setErro(null);
    setBusy(true);
    try {
      await onConnect("dropbox", name, { clientId: appKey.trim(), clientSecret: appSecret.trim() });
      onClose();
    } catch (causa) {
      setErro(errorMessage(causa));
      setBusy(false);
    }
  };

  const cancelar = () => {
    void api.cancelAuthorization().catch(() => undefined);
    setBusy(false);
  };

  const etapas: { titulo: string; conteudo: React.ReactNode }[] = [
    {
      titulo: t("Criar o app"),
      conteudo: (
        <ol className="drive-passos">
          <li>
            {t("Entre no Dropbox com a conta que você quer sincronizar e abra:")}{" "}
            <LinkExterno href="https://www.dropbox.com/developers/apps/create">
              {t("Criar app no Dropbox")}
            </LinkExterno>
          </li>
          <li>{t("Em Choose an API, selecione Scoped access.")}</li>
          <li>
            {t(
              "Em Choose the type of access, escolha Full Dropbox para sincronizar qualquer pasta. App folder limita o app a uma pasta só, em Apps.",
            )}
          </li>
          <li>{t("Dê um nome único (ex.: BrisaSync de Ana) e clique em Create app.")}</li>
        </ol>
      ),
    },
    {
      titulo: t("Marcar as permissões"),
      conteudo: (
        <>
          <p>{t("Na aba Permissions do app, marque estas permissões e clique em Submit:")}</p>
          <ul className="drive-permissoes">
            {PERMISSOES.map((p) => (
              <li key={p}>
                <code>{p}</code>
              </li>
            ))}
          </ul>
          <p className="muted drive-nota">
            {t(
              "Se mudar as permissões depois, o Dropbox pede uma autorização nova: remova a conta no BrisaSync e conecte de novo.",
            )}
          </p>
        </>
      ),
    },
    {
      titulo: t("Registrar o endereço de retorno"),
      conteudo: (
        <ol className="drive-passos">
          <li>
            {t("Na aba Settings, em OAuth 2 → Redirect URIs, cole este endereço e clique em Add:")}
            <Copiavel texto={RETORNO} />
          </li>
          <li>
            {t("Adicione também o endereço de reserva:")}
            <Copiavel texto={RETORNO_RESERVA} />
          </li>
          <li className="muted">
            {t("O Dropbox compara letra por letra: a porta 53682 e a barra no final precisam estar iguais.")}
          </li>
        </ol>
      ),
    },
    {
      titulo: t("Copiar o App key e o App secret"),
      conteudo: (
        <>
          <p>
            {t(
              "Ainda na aba Settings, copie o App key e o App secret (clique em Show para ver o secret) e cole aqui:",
            )}
          </p>
          <div className="field">
            <label htmlFor="dbx-app-key">App key</label>
            <input
              id="dbx-app-key"
              className="input"
              value={appKey}
              onChange={(e) => setAppKey(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              disabled={busy}
            />
          </div>
          <div className="field">
            <label htmlFor="dbx-app-secret">App secret</label>
            <input
              id="dbx-app-secret"
              className="input"
              type="password"
              value={appSecret}
              onChange={(e) => setAppSecret(e.target.value)}
              autoComplete="off"
              disabled={busy}
            />
            <span className="hint">
              {t("O App secret fica salvo só neste computador e vale só para esta conta.")}
            </span>
          </div>
        </>
      ),
    },
  ];
  const ultima = etapas.length - 1;
  const atual = Math.min(etapa, ultima);

  return (
    <Modal
      title={t("App próprio do Dropbox")}
      onClose={busy ? () => undefined : onClose}
      footer={
        busy ? (
          <button className="btn ghost" onClick={cancelar}>
            {t("Cancelar")}
          </button>
        ) : (
          <>
            <button className="btn ghost" onClick={() => (atual === 0 ? onVoltar() : setEtapa(atual - 1))}>
              {t("Voltar")}
            </button>
            {atual < ultima ? (
              <button className="btn primary" onClick={() => setEtapa(atual + 1)}>
                {t("Próximo")}
                <Icon name="chevron-right" size={15} />
              </button>
            ) : (
              <button className="btn primary" onClick={() => void autorizar()} disabled={!valido}>
                <Icon name="link" size={15} />
                {t("Autorizar no navegador")}
              </button>
            )}
          </>
        )
      }
    >
      <EtapasGuia titulos={etapas.map((e) => e.titulo)} atual={atual} onIr={(i) => !busy && setEtapa(i)} />
      <h3 className="drive-etapa-titulo">{etapas[atual].titulo}</h3>
      <div className="drive-etapa">{etapas[atual].conteudo}</div>
      {atual < ultima && (
        <button type="button" className="link-btn drive-pular" onClick={() => setEtapa(ultima)}>
          {t("Já tenho um app: colar o App key e o App secret")}
        </button>
      )}

      {busy && (
        <div className="banner info" style={{ alignItems: "flex-start" }}>
          <Icon name="refresh" size={16} className="spin" />
          <span>
            {t("Aguardando a autorização no navegador — {tempo} de {prazo}.", {
              tempo: `${String(Math.floor(decorrido / 60)).padStart(2, "0")}:${String(decorrido % 60).padStart(2, "0")}`,
              prazo: `${String(Math.floor(prazo / 60)).padStart(2, "0")}:${String(prazo % 60).padStart(2, "0")}`,
            })}
          </span>
        </div>
      )}

      {erro && (
        <div className="banner danger" style={{ alignItems: "flex-start" }}>
          <Icon name="alert" size={16} />
          <span>{erro}</span>
        </div>
      )}
    </Modal>
  );
}
