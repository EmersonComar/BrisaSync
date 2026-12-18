# Roteiro de teste manual — BrisaSync 1.2.0-rc.8

A rc.8 traz as correções de uma revisão completa antes da versão estável. O ponto principal é a instalação no Linux: o `.deb` da rc.7 pedia a `libappindicator3-1`, que não existe no Debian 12 e 13 nem no Ubuntu 24.04, e agora o `.deb` e o `.rpm` usam a Ayatana. Este roteiro cobre o que mudou. Os blocos da rc.7 (`roteiro-teste-manual-1.2.0-rc.7.md`), da rc.6 e da rc.5 que já passaram continuam valendo e não se repetem aqui. Cada teste diz o que fazer e o resultado esperado. Marque `[x]` quando passar e anote em **Obs.** o que fugir do esperado.

**Testador:** ______  **Data:** ______
**Sistema:** ☐ Windows ☐ Linux .deb ☐ Linux .rpm ☐ Arch .pkg.tar.zst ☐ AppImage ☐ Flatpak
**Ambiente (Linux):** ☐ KDE ☐ GNOME ☐ Wayland ☐ X11

## Preparação (uma vez)

- [ ] Em cada formato em que for testar a atualização (bloco 2), deixar instalada a 1.2.0-rc.7, com a pasta de teste sincronizada nela. Nos outros, instalar a 1.2.0-rc.8 direto da [página da versão](https://github.com/fabio-agreles/BrisaSync/releases/tag/v1.2.0-rc.8).
- [ ] Para o bloco 1, ter máquinas virtuais (ou contêineres com interface) **limpas**, sem nenhuma versão do BrisaSync: Debian 12 ou 13, Ubuntu 24.04 e Fedora.
- [ ] Usar **contas de teste**: Google Drive, OneDrive, Dropbox e Nextcloud. Pasta descartável: `~/BrisaTeste` ligada a `BrisaTeste` na nuvem.

---

## 1. Instalação no Linux (motivo principal da rc.8)

- [ ] **1.1 Dependências do .deb.** Antes de instalar, rode `dpkg -I BrisaSync_1.2.0-rc.8_amd64.deb | grep Depends`.
  Esperado: aparece `libayatana-appindicator3-1` e **não** aparece `libappindicator3-1`; nenhum pacote se repete na linha.
  Obs.:
- [ ] **1.2 apt no Debian 12/13.** Numa máquina limpa: `sudo apt install ./BrisaSync_1.2.0-rc.8_amd64.deb`.
  Esperado: instala sem erro de dependência; o app abre e o ícone aparece na bandeja.
  Obs.:
- [ ] **1.3 apt no Ubuntu 24.04.** O mesmo do 1.2.
  Esperado: instala sem erro de dependência; o app abre e o ícone aparece na bandeja (no GNOME, com a extensão AppIndicator ativa, que o Ubuntu já traz).
  Obs.:
- [ ] **1.4 dnf no Fedora.** `sudo dnf install ./BrisaSync-1.2.0-0.rc.8.x86_64.rpm`.
  Esperado: instala sem erro de dependência; o app abre e o ícone aparece na bandeja.
  Obs.:
- [ ] **1.5 AppImage.** Rode o AppImage num KDE e num GNOME.
  Esperado: o ícone da bandeja aparece e o menu funciona.
  Obs.:
- [ ] **1.6 AppImage com `%` no caminho.** Copie o AppImage para uma pasta com `%` no nome (ex.: `~/Apps 100%/`), abra uma vez e depois abra o BrisaSync pelo menu de aplicativos.
  Esperado: o atalho do menu abre o app.
  Obs.:

## 2. Atualização da rc.7 para a rc.8

- [ ] **2.1 Windows, `.deb` e AppImage.** **Ajustes → Sobre → Verificar** e depois **Atualizar agora**.
  Esperado: aparece "A versão 1.2.0-rc.8 está disponível.", a atualização roda e o app reabre na 1.2.0-rc.8.
  Obs.:
- [ ] **2.2 Arch e rpm.** **Verificar**.
  Esperado: o comando para o terminal cita `brisasync-1.2.0rc8-1-x86_64.pkg.tar.zst` (Arch) ou `BrisaSync-1.2.0-0.rc.8.x86_64.rpm` (rpm), e rodá-lo deixa o app na rc.8.
  Obs.:
- [ ] **2.3 Flatpak.** **Verificar**.
  Esperado: só o botão **Baixar**, que abre a página da rc.8.
  Obs.:
- [ ] **2.4 Contas e pastas depois da atualização.** Sem mexer em nada, espere a próxima rodada de cada pasta.
  Esperado: nenhuma conta pede nova autorização; as pastas sincronizam sem pedir **Ressincronizar**; a Atividade antiga continua lá.
  Obs.:
- [ ] **2.5 Windows: endereço do site.** Depois de instalar, abra **Painel de Controle → Programas e Recursos** (ou **Configurações → Aplicativos**) e veja o link de suporte do BrisaSync.
  Esperado: aponta para `brisasync.com.br`.
  Obs.:

## 3. Sincronização

- [ ] **3.1 Todos os arquivos mudaram.** Numa pasta com uns 10 arquivos, com o app fechado, edite o conteúdo de todos os arquivos no computador (ex.: `for f in ~/BrisaTeste/*; do echo x >> "$f"; done`). Abra o app e sincronize.
  Esperado: a pasta para e abre o aviso **Confirmar as alterações?**, com **Cancelar**, **Ressincronizar** e **Confirmar alterações**; nada sobe antes da escolha. Se o motor não barrar (depende de sobrar algum arquivo igual), anote em Obs.
  Obs.:
- [ ] **3.2 Confirmar alterações.** No aviso do 3.1, clique em **Confirmar alterações**.
  Esperado: as edições sobem para a nuvem e a pasta volta ao normal.
  Obs.:
- [ ] **3.3 Ressincronizar.** Repita o 3.1 e escolha **Ressincronizar**.
  Esperado: em cada arquivo fica a versão mais nova; a outra vai para a lixeira.
  Obs.:
- [ ] **3.4 Motivo do erro na Atividade.** Desligue a rede no meio de uma rodada com arquivos subindo e religue depois de uns segundos.
  Esperado: a Atividade mostra um motivo compreensível (não só "bisync aborted"), e a pasta tenta de novo sozinha sem pedir **Ressincronizar**.
  Obs.:
- [ ] **3.5 Barra de progresso.** Sincronize duas vezes seguidas uma pasta com um arquivo de uns 100 MB novo a cada vez.
  Esperado: na segunda vez a barra começa do zero, sem somar os bytes da primeira.
  Obs.:
- [ ] **3.6 Pasta com `{ }` no nome (Google Drive).** Crie no Drive a pasta `Fotos {2020}`, ligue-a a uma pasta local e sincronize. Feche o app à força (`kill -9`) no meio de uma rodada e abra de novo.
  Esperado: a pasta volta a sincronizar sozinha em até uns minutos, sem ficar presa em "trava de uma sincronização anterior".
  Obs.:
- [ ] **3.7 Nome com " - " na Atividade.** Crie `Relatório - final.txt` na pasta e sincronize.
  Esperado: a Atividade mostra o nome inteiro.
  Obs.:

## 4. Aba Arquivos

- [ ] **4.1 Tamanho da pasta.** Abra uma subpasta e peça o tamanho dela.
  Esperado: mostra o tamanho só daquela pasta, não o da conta inteira (compare com a web).
  Obs.:
- [ ] **4.2 Sair durante um envio.** Comece a enviar um arquivo grande e escolha **Sair** no menu da bandeja.
  Esperado: o app pergunta antes de sair, dizendo que há uma transferência em andamento.
  Obs.:

## 5. Contas

- [ ] **5.1 Cancelar no início.** Em **Conectar conta**, clique em **Cancelar** logo depois de escolher o provedor, antes de o navegador abrir.
  Esperado: a conexão é cancelada; nenhuma aba de autorização fica pendurada e nenhuma conta aparece.
  Obs.:
- [ ] **5.2 Remover conta.** Remova uma conta de teste.
  Esperado: a conta e a cota dela somem da tela.
  Obs.:
- [ ] **5.3 Nextcloud sem total.** Numa conta Nextcloud sem cota definida, veja a cota em **Ajustes → Contas**.
  Esperado: mostra o espaço usado, e não "lendo…" para sempre.
  Obs.:
- [ ] **5.4 Credenciais do Google erradas.** No assistente do Google, importe um JSON inválido (um arquivo de texto qualquer) com o app em português e depois em inglês.
  Esperado: a mensagem de erro aparece no idioma do app.
  Obs.:

## 6. Interface

- [ ] **6.1 Conflitos atualiza sozinha.** Deixe a tela **Conflitos** aberta e crie um conflito (pause, edite o mesmo arquivo dos dois lados, retome).
  Esperado: o conflito aparece na tela quando a rodada termina, sem sair e voltar.
  Obs.:
- [ ] **6.2 Inglês completo.** Com o app em inglês, provoque um erro de conta (ex.: remova o acesso do app na web do provedor) e sincronize.
  Esperado: as mensagens aparecem só em inglês.
  Obs.:
- [ ] **6.3 Edições seguidas.** Na edição de uma pasta, mude duas opções em sequência rápida (ex.: intervalo e regras de ignorar) e salve.
  Esperado: as duas mudanças ficam gravadas.
  Obs.:

## 7. Regressão rápida

- [ ] **7.1 Ida e volta em cada provedor.** Crie, edite e apague um arquivo no computador e outro na web. ☐ Drive ☐ OneDrive ☐ Dropbox ☐ Nextcloud
  Esperado: tudo chega ao outro lado na próxima rodada.
  Obs.:
- [ ] **7.2 Muitas exclusões.** Apague mais da metade dos arquivos de uma pasta no computador.
  Esperado: continua pedindo confirmação de exclusões, como na rc.7.
  Obs.:
- [ ] **7.3 Iniciar com o sistema.** Ligue e desligue **Iniciar com o sistema** em **Ajustes**, e reinicie a sessão com a opção ligada.
  Esperado: a opção grava e o app abre sozinho no login.
  Obs.:

---

## Fora do roteiro manual

Cobertos só pelos testes automáticos, rodados com o rclone 1.76.1 antes da rc.8:

- **Rust (422 testes, 0 falhas):** inclui os testes de ponta a ponta de `src-tauri/src/commands/teste_bisync.rs`, que sobem o rclone de verdade: nome da sessão do bisync igual ao do rclone (inclusive com `{…}`), pasta das travas com `RCLONE_CACHE_DIR` definido, estatísticas descartadas ao fim da rodada, tamanho da pasta na aba Arquivos.
- **Interface (272 testes)**, tipos, traduções e testes do site.
- **Revisão independente** do conjunto de correções.
- **Build e conferência de dependências** do `.deb`/`.rpm`: ficam para o CI da tag, que também confere se a tag bate com a versão do app.

## Resultado

- Testes que falharam (número + resumo):
- Decisão: ☐ seguir para a 1.2.0 (depende ainda da decisão sobre a verificação do projeto OAuth do Google) ☐ corrigir e soltar uma rc.9
