# Roteiro de teste manual — BrisaSync 1.2.0-rc.7

A rc.7 muda só o motor de sincronização: o rclone embutido passa da 1.75.2 para a 1.76.1. Nenhuma tela nem código do app mudou. Este roteiro confere que tudo o que a rc.6 já fazia continua igual com o motor novo, e testa o motivo da troca: o OneDrive for Business e o SharePoint depois de 01/04/2027. Os blocos da rc.6 (`roteiro-teste-manual-1.2.0-rc.6.md`) que já passaram não se repetem aqui. Cada teste diz o que fazer e o resultado esperado. Marque `[x]` quando passar e anote em **Obs.** o que fugir do esperado.

**Testador:** ______  **Data:** ______
**Sistema:** ☐ Windows ☐ Linux .deb ☐ Linux .rpm ☐ Arch .pkg.tar.zst ☐ AppImage ☐ Flatpak
**Ambiente (Linux):** ☐ KDE ☐ GNOME ☐ Wayland ☐ X11

## Preparação (uma vez)

- [ ] Em cada formato em que for testar a atualização (bloco 1), deixar instalada a 1.2.0-rc.6, com a pasta de teste sincronizada nela. Nos outros, instalar a 1.2.0-rc.7 direto da [página da versão](https://github.com/fabio-agreles/BrisaSync/releases/tag/v1.2.0-rc.7).
- [ ] Usar **contas de teste**: Google Drive, OneDrive pessoal, **OneDrive for Business ou SharePoint** (obrigatória para o bloco 2), Dropbox e Nextcloud. Pasta descartável: `~/BrisaTeste` ligada a `BrisaTeste` na nuvem, uma por conta.
- [ ] Ter à mão um arquivo grande (2 GB ou mais) e uns 20 arquivos pequenos para os blocos de exclusão e de arquivo grande.

---

## 1. Atualização da rc.6 para a rc.7

- [ ] **1.1 Windows, `.deb` e AppImage.** **Ajustes → Sobre → Verificar** e depois **Atualizar agora**.
  Esperado: aparece "A versão 1.2.0-rc.7 está disponível.", a atualização roda e o app reabre na 1.2.0-rc.7 (Ajustes → Sobre). No Windows, o instalador troca o `rclone.exe` sem erro de arquivo em uso.
  Obs.:
- [ ] **1.2 Arch e rpm.** **Verificar**.
  Esperado: o comando para o terminal cita `brisasync-1.2.0rc7-1-x86_64.pkg.tar.zst` (Arch) ou `BrisaSync-1.2.0-0.rc.7.x86_64.rpm` (rpm), e rodá-lo deixa o app na rc.7.
  Obs.:
- [ ] **1.3 Flatpak.** **Verificar**.
  Esperado: só o botão **Baixar**, que abre a página da rc.7. Depois de instalar, o app abre normalmente.
  Obs.:
- [ ] **1.4 Versão do motor.** Em cada formato, abra **Ajustes → Contas → Motor de sincronização**.
  Esperado: `v1.76.1` (no Flatpak também, sem o sufixo `-DEV`).
  Obs.:
- [ ] **1.5 Contas e pastas depois da atualização.** Sem mexer em nada, espere a próxima rodada de cada pasta que já existia.
  Esperado: nenhuma conta pede nova autorização; as pastas sincronizam sem pedir **Ressincronizar** e sem trazer de volta arquivos apagados; a Atividade antiga continua lá.
  Obs.:

## 2. OneDrive for Business / SharePoint (motivo da rc.7, obrigatório)

Use uma conta **Business ou SharePoint** conectada pelo BrisaSync (de preferência uma conectada antes da rc.7 e outra conectada já na rc.7).

- [ ] **2.1 Ida e volta.** Crie, edite e apague arquivos pequenos no computador e na web.
  Esperado: tudo chega ao outro lado na próxima rodada, sem erro de autorização.
  Obs.:
- [ ] **2.2 Arquivo grande, subida.** Coloque um arquivo de 2 GB ou mais na pasta.
  Esperado: sobe inteiro (confira o tamanho na web). Nenhum erro como "SharePoint refused to authenticate".
  Obs.:
- [ ] **2.3 Arquivo grande, descida.** Ponha um arquivo de 2 GB ou mais na web e espere a rodada.
  Esperado: desce inteiro e abre normalmente.
  Obs.:
- [ ] **2.4 Aba Arquivos.** Na aba **Arquivos**, envie e baixe um arquivo grande dessa conta.
  Esperado: as duas operações terminam sem erro.
  Obs.:
- [ ] **2.5 Registro de erros.** Se qualquer item acima falhar, anote a mensagem exata da Atividade (ela decide se a correção é no app ou no registro do BrisaSync na Microsoft).
  Obs.:

## 3. Sincronização em cada provedor

Faça em **Google Drive**, **OneDrive pessoal**, **Dropbox** e **Nextcloud** (marque o provedor ao lado de cada teste).

- [ ] **3.1 Ida e volta.** Crie, edite e apague um arquivo no computador e outro na web. ☐ Drive ☐ OneDrive ☐ Dropbox ☐ Nextcloud
  Esperado: tudo chega ao outro lado na próxima rodada.
  Obs.:
- [ ] **3.2 Rodada sem mudanças.** Sincronize de novo sem mexer em nada. ☐ Drive ☐ OneDrive ☐ Dropbox ☐ Nextcloud
  Esperado: a verificação automática não gera registro de mudança na Atividade.
  Obs.:
- [ ] **3.3 Arquivo grande no Nextcloud.** Suba e baixe um arquivo de 2 GB ou mais pela pasta sincronizada.
  Esperado: os dois sentidos terminam com o tamanho certo (o envio em pedaços do Nextcloud mudou na 1.76).
  Obs.:
- [ ] **3.4 Conectar conta nova.** Conecte uma conta nova de cada provedor (Google pelo assistente da rc.6). ☐ Drive ☐ OneDrive ☐ Dropbox ☐ Nextcloud
  Esperado: a conta aparece em **Ajustes → Contas** e uma pasta ligada a ela sincroniza.
  Obs.:

## 4. Conflitos

- [ ] **4.1 Conflito simples.** Com uma rodada parada (**Pausar**), edite o mesmo arquivo no computador e na web, depois retome.
  Esperado: o arquivo aparece na tela **Conflitos** com as duas versões; nenhuma das duas some.
  Obs.:
- [ ] **4.2 Resolver.** Resolva o conflito do 4.1 escolhendo a versão da nuvem e, num segundo conflito, a deste computador.
  Esperado: fica só a versão escolhida dos dois lados; a outra vai para a lixeira; a rodada seguinte não recria o conflito.
  Obs.:

## 5. Exclusões em lote e lixeiras

- [ ] **5.1 Muitas exclusões.** Numa pasta com uns 20 arquivos, apague mais da metade no computador.
  Esperado: a sincronização para e pede confirmação ("mais da metade"); nada é apagado na nuvem antes de confirmar.
  Obs.:
- [ ] **5.2 Confirmar.** Confirme as exclusões do 5.1.
  Esperado: os arquivos somem da nuvem e aparecem na lixeira da nuvem do BrisaSync e na **Lixeira** do app.
  Obs.:
- [ ] **5.3 Trava de pasta vazia.** Esvazie `BrisaTeste` **na web** e sincronize.
  Esperado: a sincronização é **barrada** e nada é apagado no computador. Depois restaure o conteúdo na web.
  Obs.:

## 6. Regras de ignorar

- [ ] **6.1 Padrão com `[!…]` (mudou na 1.76).** Em **Ajustes → Sincronização → Regras de ignorar**, adicione `[!a]*.tmp`. Crie `a1.tmp` e `b1.tmp` na pasta.
  Esperado: `b1.tmp` é ignorado e `a1.tmp` sobe (na rc.6 era o contrário). Remova a regra depois.
  Obs.:
- [ ] **6.2 Muitas regras.** Em **Regras de ignorar**, cadastre 64 regras ou mais (por exemplo, `teste01.tmp` a `teste64.tmp` e `*.bak`), crie alguns desses arquivos e outros comuns, e sincronize.
  Esperado: os arquivos das regras ficam de fora e os outros sincronizam, como antes (a 1.76 passou a indexar as regras a partir de 64).
  Obs.:

## 7. Aba Arquivos

- [ ] **7.1 Navegar, enviar, baixar e tamanho.** Em cada provedor, abra pastas, envie um arquivo, baixe outro e peça o tamanho de uma pasta.
  Esperado: tudo funciona como na rc.6.
  Obs.:
- [ ] **7.2 Renomear trocando só maiúsculas e minúsculas.** No OneDrive (de preferência no Windows), renomeie `teste.txt` para `Teste.txt`.
  Esperado: o arquivo continua existindo com o nome novo (a 1.76 corrige um caso em que esse rename apagava o arquivo).
  Obs.:

## 8. Pausa, proxy e limite de banda

- [ ] **8.1 Pausa e retomada.** Pause no meio de uma rodada com arquivos subindo e retome.
  Esperado: a rodada é retomada sem pedir **Ressincronizar**.
  Obs.:
- [ ] **8.2 Proxy.** Ligue um proxy em **Ajustes → Sincronização**, sincronize, depois desligue.
  Esperado: sincroniza com e sem o proxy.
  Obs.:
- [ ] **8.3 Limite de banda.** Defina subida e descida (por exemplo `1M`) e suba um arquivo de uns 50 MB.
  Esperado: a velocidade fica perto do limite. Ao limpar os campos, volta ao normal.
  Obs.:

## 9. Regressão rápida

- [ ] **9.1 Bandeja.** O ícone da bandeja aparece e o menu funciona, como na rc.6.
  Obs.:
- [ ] **9.2 Atividade.** Os registros das rodadas dos blocos acima aparecem com os nomes dos arquivos e o filtro por conta funciona.
  Obs.:

---

## Fora do roteiro manual

Cobertos só pelos testes automáticos, rodados com o rclone 1.76.1 antes da rc.7:

- **Rust (400 testes, 0 falhas):** inclui os 15 testes de ponta a ponta de `src-tauri/src/commands/teste_bisync.rs`, que sobem o rclone de verdade e rodam `sync/bisync` com os mesmos parâmetros do app (conflitos, trava de exclusões, lixeiras, retomada).
- **Interface (258 testes)**, traduções e build.
- **Compatibilidade do motor** (conferido fora do app): saída do bisync idêntica entre 1.75.2 e 1.76.1 no mesmo cenário; listas criadas pela 1.75.2 aceitas pela 1.76.1 sem ressincronizar (e o contrário); textos que o app lê no log do rclone sem mudança.
- **Flatpak:** o rclone compila sem rede com o `rclone-v1.76.1-vendor.tar.gz` oficial; o build completo do Flatpak fica para o CI da tag.

## Resultado

- Testes que falharam (número + resumo):
- Decisão: ☐ seguir para a 1.2.0 (depende ainda da decisão sobre a verificação do projeto OAuth do Google) ☐ corrigir e soltar uma rc.8
