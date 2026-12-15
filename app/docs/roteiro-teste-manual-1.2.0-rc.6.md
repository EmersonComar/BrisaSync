# Roteiro de teste manual — BrisaSync 1.2.0-rc.6

Substitui o roteiro da rc.5 (`roteiro-teste-manual-1.2.0-rc.5.md`) para o que mudou na rc.6: os assistentes de conexão do Google Drive e do Dropbox, a tela Atividade e o atalho do AppImage. Os blocos da rc.5 que não falharam lá continuam valendo e não se repetem aqui; o bloco 8 pede só uma passada rápida de regressão. Cada teste diz o que fazer e o resultado esperado. Marque `[x]` quando passar e anote em **Obs.** o que fugir do esperado.

**Testador:** ______  **Data:** ______
**Sistema:** ☐ Windows ☐ Linux .deb ☐ Linux .rpm ☐ Arch .pkg.tar.zst ☐ AppImage ☐ Flatpak
**Ambiente (Linux):** ☐ KDE ☐ GNOME ☐ Wayland ☐ X11

## Preparação (uma vez)

- [ ] Em cada formato em que for testar a atualização (bloco 1), instalar **antes** a 1.2.0-rc.5 e deixar a pasta de teste sincronizada nela. Nos outros, instalar a 1.2.0-rc.6 direto da [página da versão](https://github.com/fabio-agreles/BrisaSync/releases/tag/v1.2.0-rc.6) ou do site (bloco 7).
- [ ] Usar **contas de teste**: duas contas Google (uma para o projeto pessoal e outra para conferir o bloqueio do 2.4) e, se houver, uma conta Dropbox. Pasta descartável: `~/BrisaTeste` ligada a `BrisaTeste` na nuvem.
- [ ] A rc.6 foi refeita em 15/12. Quem instalou um build anterior dela não recebe o novo pelo atualizador, porque o número da versão é o mesmo: reinstale pelo pacote.

---

## 1. Atualização da rc.5 para a rc.6

- [ ] **1.1 Windows, `.deb` e AppImage.** **Ajustes → Sobre → Verificar** e depois **Atualizar agora**.
  Esperado: aparece "A versão 1.2.0-rc.6 está disponível.", a atualização roda e o app reabre na 1.2.0-rc.6 (Ajustes → Sobre). As contas e as pastas continuam como estavam.
  Obs.:
- [ ] **1.2 Arch e rpm.** **Verificar**.
  Esperado: o comando para o terminal cita `brisasync-1.2.0rc6-1-x86_64.pkg.tar.zst` (Arch) ou `BrisaSync-1.2.0-0.rc.6.x86_64.rpm` (rpm), e rodá-lo deixa o app na rc.6.
  Obs.:
- [ ] **1.3 Flatpak.** **Verificar**.
  Esperado: só o botão **Baixar**, que abre a página da rc.6.
  Obs.:
- [ ] **1.4 Atividade antiga.** Abra a **Atividade** depois de atualizar.
  Esperado: os registros da rc.5 continuam lá e abrem normalmente.
  Obs.:

## 2. Conectar o Google Drive com o assistente (novo na rc.6)

Em **Ajustes → Contas → Conectar conta**, escolha **Google Drive**, dê um nome e clique em **Continuar**.

- [ ] **2.1 Escolha do tipo de projeto.**
  Esperado: abre **Conectar Google Drive** com três opções: **Conexão pessoal** (com o selo **Recomendado**), **Projeto compartilhado** e **Já tenho um cliente OAuth**. Dá para escolher pelo teclado (Tab e setas) e **Cancelar** fecha sem conectar.
  Obs.:
- [ ] **2.2 Conexão pessoal, do começo ao fim.** Escolha **Conexão pessoal** e siga o guia: criar o projeto pessoal, ativar a Google Drive API, baixar o JSON e importar.
  Esperado: cada botão **Abrir…** abre a página certa do Console do Google no navegador; o JSON importado é aceito; o navegador abre para autorizar e, ao aceitar, a conta aparece em **Ajustes → Contas** com o selo **cota própria**. Uma pasta ligada a essa conta sincroniza.
  Obs.:
- [ ] **2.3 Já tenho um cliente OAuth.** Use o mesmo projeto do 2.2 (ou outro do tipo **App para computador**): primeiro importando o JSON, depois numa segunda conexão colando o Client ID e o Client Secret.
  Esperado: as duas formas conectam a conta, com o selo **cota própria**.
  Obs.:
- [ ] **2.4 Conta diferente no projeto pessoal.** Com o projeto pessoal do 2.2, tente conectar a **segunda** conta Google.
  Esperado: a autorização é recusada com a explicação de que o modo pessoal só autoriza a conta que criou o projeto, e sugere um projeto separado ou o **Projeto compartilhado**. Nenhuma conta nova aparece.
  Obs.:
- [ ] **2.5 Arquivos errados.** Em **Importar credenciais**, tente: um arquivo que não é JSON; o JSON de uma conta de serviço (Service Account); o JSON de um cliente **Web application**.
  Esperado: cada um é recusado com uma mensagem própria (JSON inválido; conta de serviço não é compatível; precisa de um cliente **Desktop app**), sem abrir o navegador.
  Obs.:
- [ ] **2.6 Client ID errado colado.** Cole um Client ID que não termina em `.apps.googleusercontent.com`.
  Esperado: aviso de que o client_id do Google termina em `.apps.googleusercontent.com`, sem abrir o navegador.
  Obs.:
- [ ] **2.7 Projeto compartilhado.** Escolha **Projeto compartilhado** e percorra o guia até o fim (público **Externo** ou **Interno**, escopo, usuários de teste, cliente OAuth).
  Esperado: os passos e links batem com o Console do Google, e no fim a conta conecta com o JSON importado.
  Obs.:
- [ ] **2.8 Contas já conectadas.** Uma conta Google conectada antes da rc.6 continua sincronizando, sem pedir nova autorização. Passe o mouse sobre o selo dela em **Ajustes → Contas**.
  Esperado: o selo e a dica descrevem o projeto com que a conta foi autorizada. Uma conta do projeto antigo do rclone mostra **projeto antigo · reconectar**, e a dica fala em conectar de novo com um projeto seu.
  Obs.:
- [ ] **2.9 Idioma.** Repita o 2.1 com o app em inglês (**Ajustes → Geral → Idioma**).
  Esperado: o assistente aparece todo em inglês.
  Obs.:

## 3. Conectar o Dropbox com app próprio (novo na rc.6)

Em **Conectar conta**, escolha **Dropbox**.

- [ ] **3.1 Opções.**
  Esperado: aparecem **App do BrisaSync** (ou **Seu app de Ajustes**, se houver um salvo em Ajustes → Avançado), com o selo **Recomendado**, e **App próprio do Dropbox**. Com a primeira, o botão diz **Conectar**; com a segunda, **Continuar**.
  Obs.:
- [ ] **3.2 App do BrisaSync.** Conecte pela primeira opção.
  Esperado: conecta direto pelo navegador, como na rc.5.
  Obs.:
- [ ] **3.3 App próprio do Dropbox.** Escolha **App próprio do Dropbox** e siga o guia até colar o App key e o App secret.
  Esperado: a conta conecta e mostra o selo **app próprio** em **Ajustes → Contas**. **Voltar** no guia retorna à escolha sem perder o nome digitado.
  Obs.:
- [ ] **3.4 Valores errados.** No guia, cole o App key com espaço no meio, ou deixe o App secret vazio.
  Esperado: aviso para preencher o App key e o App secret sem espaços, sem abrir o navegador.
  Obs.:

## 4. Tela Atividade (novo na rc.6)

- [ ] **4.1 Mostrar mais.** Ponha 20 arquivos novos em `~/BrisaTeste` e sincronize. Abra o registro na **Atividade**.
  Esperado: o grupo **Enviados** mostra 8 nomes e o botão **+12 mostrar mais**. Cada clique revela mais 8 (**+4 mostrar mais**, depois nenhum botão). Clicar no botão **não fecha** o registro.
  Obs.:
- [ ] **4.2 Mais de 80 arquivos.** Ponha 100 arquivos novos e sincronize.
  Esperado: a contagem diz **100 enviados**, na Atividade e na **Visão geral**. Depois de revelar os 80 nomes guardados, aparece "e mais 20 não listados".
  Obs.:
- [ ] **4.3 Selecionar nomes.** Com um registro aberto, selecione e copie o nome de um arquivo com o mouse.
  Esperado: a seleção funciona e o registro continua aberto. Só clicar no cabeçalho (título, hora) abre e fecha.
  Obs.:
- [ ] **4.4 Teclado.** Use Tab até um registro, abra com Enter ou Espaço, e Tab até o **mostrar mais**.
  Esperado: os dois mostram o contorno de foco; Enter no **mostrar mais** revela mais nomes sem fechar o registro.
  Obs.:
- [ ] **4.5 Busca em inglês.** Com o app em inglês, busque `sync finished` na Atividade.
  Esperado: aparecem os registros de sincronização, inclusive os gravados quando o app estava em português.
  Obs.:
- [ ] **4.6 Filtros e busca.** Com um registro aberto e expandido, troque o filtro (**Tudo**, **Envios**…) ou digite na busca.
  Esperado: o registro fecha, e ao reabrir mostra de novo só os 8 primeiros nomes.
  Obs.:
- [ ] **4.7 Temas.** Repita o 4.1 nos temas claro e escuro.
  Esperado: botão, contorno de foco e "e mais N não listados" legíveis nos dois.
  Obs.:
- [ ] **4.8 Filtro por conta.** Com duas contas conectadas, abra o seletor ao lado da busca.
  Esperado: aparecem **Todas as contas** e o nome de cada conta. Em **Todas as contas**, cada registro mostra o nome da conta ao lado do título. Escolhendo uma conta, só ficam os registros das pastas dela (e o "Conta conectada" dela), e os números de **Envios**, **Downloads**, **Conflitos** e **Erros** passam a ser só dessa conta. Com uma conta só, o seletor não aparece.
  Obs.:
- [ ] **4.9 Envios e Downloads.** Depois do 4.1, clique em **Envios**; depois baixe um arquivo novo pela web e clique em **Downloads**.
  Esperado: **Envios** conta e mostra a sincronização dos 20 arquivos; **Downloads** mostra a que baixou o arquivo. Antes da rc.6 os dois ficavam em 0.
  Obs.:
- [ ] **4.10 Pausar no meio de um envio.** Ponha umas centenas de arquivos (ou alguns grandes) em `~/BrisaTeste` e, com a Visão geral mostrando "Sincronizando agora", clique em **Pausar tudo**. Espere uns segundos e clique em **Retomar**.
  Esperado: quando a rodada seguinte termina, a Atividade tem um registro "Sincronização concluída" com todos os arquivos enviados, inclusive os que já tinham subido antes da pausa. Nada some do histórico.
  Obs.:
- [ ] **4.11 Nomes dos arquivos.** Abra um registro de uma conta Google conectada com projeto próprio.
  Esperado: os nomes aparecem como `pasta/arquivo.txt`, sem `Conta{xxxx}:/` na frente.
  Obs.:

## 5. AppImage: ícone e atalho (novo na rc.6)

- [ ] **5.1 Atalho criado.** Numa sessão Wayland (KDE ou GNOME), sem o `.deb`, o `.rpm` ou o pacote do Arch instalados, abra o AppImage da rc.6.
  Esperado: a janela mostra o ícone do BrisaSync (não o "W" genérico) na barra de título, na barra de tarefas e no Alt+Tab, e o BrisaSync aparece no menu de aplicativos. Existe `~/.local/share/applications/BrisaSync.desktop` apontando para o AppImage.
  Obs.:
- [ ] **5.2 AppImage movido.** Feche o app, mova o AppImage para outra pasta e abra de novo por lá. Depois abra pelo menu de aplicativos.
  Esperado: o atalho do menu abre o AppImage no lugar novo.
  Obs.:
- [ ] **5.3 Com pacote instalado.** Numa máquina com o `.deb`, o `.rpm` ou o pacote do Arch instalado, abra o AppImage.
  Esperado: nenhum atalho novo em `~/.local/share/applications`; o do pacote continua no menu.
  Obs.:

## 6. Pacote `.deb` (sem mudança na rc.6)

- [ ] **6.1 Distro nova.** Num Ubuntu 24.04+, Mint 22 ou Debian 13, instale com `sudo apt install ./BrisaSync_1.2.0-rc.6_amd64.deb`.
  Esperado conhecido: o apt recusa por `libappindicator3-1`, como nas versões anteriores. Anote o sistema e a mensagem: é o ponto em aberto para a 1.2.0.
  Obs.:

## 7. Site

- [ ] **7.1 Links da rc.6.** Em [brisasync.com.br](https://brisasync.com.br/), seção de download, clique em **Baixar** em cada pacote e confira que o arquivo vem de `…/releases/download/v1.2.0-rc.6/`:
  - Windows: `BrisaSync_1.2.0-rc.6_x64-setup.exe`
  - `.deb`: `BrisaSync_1.2.0-rc.6_amd64.deb`
  - `.rpm`: `BrisaSync-1.2.0-0.rc.6.x86_64.rpm`
  - Arch: `brisasync-1.2.0rc6-1-x86_64.pkg.tar.zst` (e **Ver PKGBUILD** abre o PKGBUILD da rc.6)
  - Flatpak: `BrisaSync-v1.2.0-rc.6-x86_64.flatpak`
  - AppImage: `BrisaSync_1.2.0-rc.6_amd64.AppImage`

  Esperado: nenhum 404, e o comando copiado de cada pacote cita o mesmo arquivo. **Novidades da 1.2.0-rc.6** mostra os cartões do Google Drive, do Dropbox e da Atividade, e o histórico de versões começa pela rc.6. Se o site ainda mostrar a rc.5, a publicação do site está pendente.
  Obs.:
- [ ] **7.2 Guia do Google no site.** Abra [Como usar sua própria chave do Google](https://brisasync.com.br/guia-oauth.html) e siga o caminho da **Conexão pessoal** junto com o assistente do app (bloco 2).
  Esperado: os passos e os nomes dos botões batem com o assistente e com o Console do Google, os links abrem as páginas certas e a conta conecta. A Ajuda e o aviso do Google na página inicial dizem que o Drive usa um projeto próprio. Repita em inglês.
  Obs.:

## 8. Regressão rápida

- [ ] **8.1 Ida e volta.** Crie, edite e apague um arquivo no computador e outro na web.
  Esperado: tudo chega ao outro lado na próxima rodada.
  Obs.:
- [ ] **8.2 Trava de pasta vazia.** Esvazie `BrisaTeste` **na web** e sincronize.
  Esperado: a sincronização é **barrada** e nada é apagado no computador. Depois restaure o conteúdo na web.
  Obs.:
- [ ] **8.3 Ressincronizar só com confirmação** (bloco 11 da rc.5): repita o 11.1.
  Obs.:
- [ ] **8.4 Bandeja.** O ícone da bandeja aparece e o menu funciona, como na rc.5.
  Obs.:

---

## Fora do roteiro manual

Cobertos só pelos testes automáticos que passaram no CI:

- **Contagem além de 80 arquivos:** total por ação, linhas repetidas do log contadas uma vez e registros antigos sem a contagem (`monitor/texto.rs`, `src/__tests__/files.test.ts`).
- **Atividade:** "mostrar mais" fora do botão da linha, `aria-controls`, busca no texto traduzido, filtro por conta e contagens de Envios e Downloads (`src/__tests__/views.smoke.test.tsx`).
- **Rodada parada ou perdida:** soma da fila da rodada descartada à seguinte, limite de nomes e conclusão descartada uma vez só (`src-tauri/src/state.rs`); nomes sem o sufixo `{xxxx}` do remote (`monitor/texto.rs`).
- **Atalho do AppImage:** criação, atualização ao mover, atalho alheio intocado, pacote instalado e caminhos com caracteres especiais (`src-tauri/src/appimage.rs`).
- **Assistentes:** leitura e validação do JSON de credenciais do Google (`src/__tests__/drive-wizard.test.ts`) e envio do par do assistente na conexão (`src/__tests__/conectar-conta.test.tsx`).
- **Site:** nomes dos arquivos e versões do rpm e do Arch (`site/src/lib/release.test.ts`).

## Resultado

- Testes que falharam (número + resumo):
- Decisão: ☐ seguir para a 1.2.0 (depende ainda da decisão sobre a verificação do projeto OAuth do Google e do `.deb` nas distros novas) ☐ corrigir e soltar uma rc.7
