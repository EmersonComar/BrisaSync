/**
 * Histórico de versões do site, curto e nos dois idiomas. O detalhe fica no
 * CHANGELOG.md e nas Releases do GitHub.
 *
 * Durante o ciclo de RC, as candidatas aparecem dentro da versão "em teste",
 * a mais nova em cima (um teste garante que a primeira é a `VERSION` do site).
 * Quando a versão estável sair: troque `EM_TESTE` por uma entrada em `ESTAVEIS`
 * com o resumo do ciclo inteiro, e as RCs saem do site.
 */
export type Linha = { pt: string; en: string };
export type Versao = { versao: string; data: string; texto: Linha };

export const EM_TESTE: { versao: string; candidatas: Versao[] } | null = null;

export const ESTAVEIS: Versao[] = [
  {
    versao: "1.2.1",
    data: "2026-12-20",
    texto: {
      pt: "Lixeira na nuvem: veja quanto a pasta .brisasync-lixeira ocupa em cada conta e esvazie quando quiser; no Google Drive e no OneDrive o espaço volta para a cota.",
      en: "Cloud trash: see how much the .brisasync-lixeira folder takes in each account and empty it whenever you like; on Google Drive and OneDrive the space goes back to your quota.",
    },
  },
  {
    versao: "1.2.0",
    data: "2026-12-19",
    texto: {
      pt: "Sincronização mais segura contra perda de arquivos, assistentes para conectar o Google Drive e o Dropbox com um projeto próprio, motor rclone 1.76.1, Atividade mais completa e pacotes .deb e .rpm que instalam no Debian, no Ubuntu e no Fedora.",
      en: "Safer syncing against file loss, wizards to connect Google Drive and Dropbox with your own project, the rclone 1.76.1 engine, a more complete Activity screen and .deb and .rpm packages that install on Debian, Ubuntu and Fedora.",
    },
  },
  {
    versao: "1.0.0",
    data: "2026-11-20",
    texto: {
      pt: "Dropbox e Nextcloud, sincronização seletiva de subpastas, detecção rápida de mudanças na nuvem e atualização pelo próprio app.",
      en: "Dropbox and Nextcloud, selective sync of subfolders, fast cloud change detection and updates from within the app.",
    },
  },
];

/** "2026-12-08" -> "08/12/2026" (pt) ou "Dec 8, 2026" (en), sem fuso. */
export function formatarData(iso: string, lang: "pt" | "en"): string {
  const [a, m, d] = iso.split("-").map(Number);
  if (lang === "pt") return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${a}`;
  const meses = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${meses[m - 1]} ${d}, ${a}`;
}
