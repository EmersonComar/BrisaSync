#!/usr/bin/env python3
"""Decide se a release de uma tag com sufixo (-rc.N, -beta.N) sai como pré-release.

Regra: tag sem "-" nunca é pré-release (sai como rascunho e é publicada à mão).
Tag com "-": olha as releases publicadas (não rascunho), não pré-release e
diferentes da tag atual, e pega a mais recente por data de publicação. Se a tag
dela não tem "-", já existe uma estável: a release atual sai como pré-release,
para não virar a "latest" (o atualizador do app lê
/releases/latest/download/latest.json). Se a mais recente também tem sufixo
(ciclo de rc/beta antes da primeira estável da linha), nada muda: a rc vira a
"latest" e atualiza as rc anteriores.

Uso: canal_release.py TAG < releases.json
releases.json: o JSON de `gh api repos/OWNER/REPO/releases` (uma lista), várias
listas seguidas (saída de `gh api --paginate`) ou um objeto por linha.
Imprime `prerelease=true` ou `prerelease=false` (formato do $GITHUB_OUTPUT) e
explica a decisão no stderr.
"""

import json
import sys


def ler_releases(texto):
    dec = json.JSONDecoder()
    releases, i = [], 0
    while True:
        while i < len(texto) and texto[i].isspace():
            i += 1
        if i >= len(texto):
            # Falha fechada: sem lista de releases, não dá para decidir.
            if not releases:
                sys.exit("canal_release: a API não devolveu nenhuma release")
            return releases
        valor, i = dec.raw_decode(texto, i)
        if not isinstance(valor, list):
            sys.exit(f"canal_release: resposta inesperada da API: {str(valor)[:200]}")
        releases.extend(valor)


def decidir(tag, releases):
    if "-" not in tag:
        return False, f"{tag} não tem sufixo: segue o fluxo da versão estável"
    candidatas = [
        r for r in releases
        if not r.get("draft") and not r.get("prerelease")
        and r.get("published_at") and r.get("tag_name") != tag
    ]
    if not candidatas:
        return False, "nenhuma outra release publicada: a tag vira a latest"
    ultima = max(candidatas, key=lambda r: r["published_at"])
    if "-" in ultima["tag_name"]:
        return False, (f"a release normal mais recente é {ultima['tag_name']}, "
                       "também com sufixo: a tag vira a latest")
    return True, (f"já existe estável ({ultima['tag_name']}): "
                  "a tag sai como pré-release e não vira a latest")


def main():
    if len(sys.argv) != 2:
        sys.exit("uso: canal_release.py TAG < releases.json")
    pre, motivo = decidir(sys.argv[1], ler_releases(sys.stdin.read()))
    print(motivo, file=sys.stderr)
    print(f"prerelease={'true' if pre else 'false'}")


if __name__ == "__main__":
    main()
