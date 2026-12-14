import { useState } from "react";
import { Icon } from "./Icons";
import { api, errorMessage } from "../lib/bridge";
import { useT } from "../lib/i18n";

/**
 * Link para fora do app. `<a target="_blank">` não abre nada na janela do Tauri,
 * então o clique passa por `api.openUrl` (navegador do sistema). O visual
 * (sublinhado + ícone) deixa claro que é link sem precisar do mouse em cima.
 */
export function LinkExterno({ href, children }: { href: string; children: React.ReactNode }) {
  const [erro, setErro] = useState<string | null>(null);
  return (
    <>
      <a
        href={href}
        className="link-externo"
        onClick={(evento) => {
          evento.preventDefault();
          setErro(null);
          void api.openUrl(href).catch((causa) => setErro(errorMessage(causa)));
        }}
      >
        {children}
        <Icon name="external" size={13} />
      </a>
      {erro && <span className="drive-erro-link">{erro}</span>}
    </>
  );
}

/** Texto que a pessoa precisa colar no Console, com botão de copiar. */
export function Copiavel({ texto }: { texto: string }) {
  const t = useT();
  const [copiado, setCopiado] = useState(false);
  return (
    <span className="drive-copiavel">
      <code>{texto}</code>
      <button
        type="button"
        className="btn ghost sm"
        onClick={() => {
          void navigator.clipboard
            ?.writeText(texto)
            .then(() => {
              setCopiado(true);
              setTimeout(() => setCopiado(false), 1600);
            })
            .catch(() => undefined);
        }}
      >
        <Icon name={copiado ? "check" : "copy"} size={13} />
        {copiado ? t("Copiado") : t("Copiar")}
      </button>
    </span>
  );
}

/** Bolinhas numeradas no topo de um guia; dá para clicar e pular de etapa. */
export function EtapasGuia({
  titulos,
  atual,
  onIr,
  podeIr = () => true,
}: {
  titulos: string[];
  atual: number;
  onIr: (indice: number) => void;
  /** Etapas ainda não liberadas ficam visíveis, mas sem clique. */
  podeIr?: (indice: number) => boolean;
}) {
  const t = useT();
  return (
    <ol className="drive-etapas" aria-label={t("Etapas do guia")}>
      {titulos.map((titulo, i) => (
        <li
          key={`${i}-${titulo}`}
          className={i === atual ? "atual" : i < atual ? "feita" : ""}
          aria-current={i === atual ? "step" : undefined}
        >
          <button
            type="button"
            onClick={() => onIr(i)}
            title={titulo}
            aria-label={titulo}
            disabled={!podeIr(i)}
          >
            {i < atual ? <Icon name="check" size={12} /> : i + 1}
          </button>
        </li>
      ))}
    </ol>
  );
}
