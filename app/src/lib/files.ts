import { t } from "./i18n";
import type { FileChange } from "./types";

/** Contagem, por ação, das mudanças que passaram do limite da lista. */
export type Omitidos = Partial<Record<FileChange["action"], number>>;

/// Cada ação tem rótulo no singular e no plural; a ordem é a de leitura na tela.
export const ACOES: { action: FileChange["action"]; um: string; varios: string }[] = [
  { action: "sent", um: "enviado", varios: "enviados" },
  { action: "received", um: "baixado", varios: "baixados" },
  { action: "deletedRemote", um: "apagado na nuvem", varios: "apagados na nuvem" },
  { action: "deletedLocal", um: "apagado aqui", varios: "apagados aqui" },
];

export type ResumoAcao = { action: FileChange["action"]; um: string; varios: string; quantos: number };

/// Só as ações que aconteceram, com a contagem real (listados + omitidos).
export function resumo(files: FileChange[], omitidos: Omitidos = {}): ResumoAcao[] {
  return ACOES.map((acao) => {
    const quantos =
      files.filter((file) => file.action === acao.action).length + (omitidos[acao.action] ?? 0);
    return { ...acao, quantos };
  }).filter((item) => item.quantos > 0);
}

/// Os arquivos separados por ação, na ordem de `ACOES`. `total` conta também os
/// que não têm nome guardado (`omitidos`).
export function grupos(files: FileChange[], omitidos: Omitidos = {}) {
  return ACOES.map((acao) => {
    const itens = files.filter((file) => file.action === acao.action);
    const semNome = omitidos[acao.action] ?? 0;
    return { ...acao, itens, semNome, total: itens.length + semNome };
  }).filter((grupo) => grupo.total > 0);
}

/// `2 enviados · 1 baixado` — para onde não cabe a lista de etiquetas.
export function resumoTexto(files: FileChange[], omitidos: Omitidos = {}): string {
  return resumo(files, omitidos)
    .map((item) => `${item.quantos} ${t(item.quantos === 1 ? item.um : item.varios)}`)
    .join(" · ");
}
