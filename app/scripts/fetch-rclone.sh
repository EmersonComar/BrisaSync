#!/usr/bin/env bash
# Baixa as cópias do rclone que vão embutidas nos pacotes.
#
# Os binários (~82 MB cada) não ficam no repositório: este script busca a versão
# fixada em `src-tauri/resources/` na hora do build. `tauri build` precisa do
# arquivo da plataforma alvo; o Flatpak monta o seu próprio
# (`flatpak/app.brisasync.BrisaSync.json`).
#
# Cada zip é conferido contra o SHA256 fixado abaixo (tirado do SHA256SUMS
# assinado em https://downloads.rclone.org/v<versão>/SHA256SUMS). Para outra
# versão, passe o hash em RCLONE_SHA256 — sem ele o script se recusa a seguir.
#
# Uso: scripts/fetch-rclone.sh [versão] [linux|windows|todos]
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
versao="${1:-1.76.1}"
alvo="${2:-todos}"
recursos="${BRISASYNC_RESOURCES:-$root/src-tauri/resources}"
mkdir -p "$recursos"

# SHA256 dos zips oficiais do rclone v1.76.1.
declare -A sha_fixado=(
  [1.76.1-linux-amd64]=76e009a1d5d9325eeec3f9e0f6140c48f7b06a8cc66cec4d8ce8f1024ffa6c31
  [1.76.1-windows-amd64]=dd427474e0cdb8bf1461c742340c893f153ec7bede92e5c1c80659248ec1dfa8
)

sha256_de() { sha256sum "$1" | cut -d' ' -f1; }

baixar() {
  local sistema="$1" destino="$2"
  local pasta="rclone-v$versao-$sistema-amd64"
  local esperado="${RCLONE_SHA256:-${sha_fixado[$versao-$sistema-amd64]:-}}"

  if [[ -z "$esperado" ]]; then
    echo "fetch-rclone: sem SHA256 conhecido para $pasta.zip; defina RCLONE_SHA256" >&2
    return 1
  fi

  if [[ -f "$destino" ]]; then
    echo "fetch-rclone: $destino já existe"
    return 0
  fi

  echo "fetch-rclone: baixando rclone v$versao para $sistema…"
  local tmp
  tmp="$(mktemp -d)"

  if ! curl -fsSL -o "$tmp/rclone.zip" "https://downloads.rclone.org/v$versao/$pasta.zip"; then
    rm -rf "$tmp"
    echo "fetch-rclone: não consegui baixar $pasta.zip" >&2
    return 1
  fi

  local obtido
  obtido="$(sha256_de "$tmp/rclone.zip")"
  if [[ "$obtido" != "$esperado" ]]; then
    rm -rf "$tmp"
    echo "fetch-rclone: SHA256 não confere para $pasta.zip" >&2
    echo "  esperado: $esperado" >&2
    echo "  obtido:   $obtido" >&2
    return 1
  fi

  unzip -q "$tmp/rclone.zip" -d "$tmp"
  if [[ "$sistema" == "windows" ]]; then
    cp "$tmp/$pasta/rclone.exe" "$destino"
  else
    cp "$tmp/$pasta/rclone" "$destino"
    chmod +x "$destino"
  fi
  rm -rf "$tmp"
}

case "$alvo" in
  linux) baixar linux "$recursos/rclone" ;;
  windows) baixar windows "$recursos/rclone.exe" ;;
  todos)
    baixar linux "$recursos/rclone"
    baixar windows "$recursos/rclone.exe"
    ;;
  *)
    echo "fetch-rclone: alvo desconhecido '$alvo' (use linux, windows ou todos)" >&2
    exit 1
    ;;
esac

ls -lh "$recursos" | sed 's/^/  /'
