import { defineDict } from "@/i18n";
import { B, C, Ext } from "@/components/docs/blocks";

const link = "text-[hsl(var(--primary))] underline underline-offset-4";

const URL_PESSOAL = "https://console.cloud.google.com/auth/overview/personal";
const URL_CRIAR = "https://console.cloud.google.com/projectcreate";
const URL_DRIVE_API = "https://console.cloud.google.com/apis/library/drive.googleapis.com";
const URL_AUTH = "https://console.cloud.google.com/auth/overview";
const URL_ESCOPOS = "https://console.cloud.google.com/auth/scopes";
const URL_PUBLICO = "https://console.cloud.google.com/auth/audience";
const URL_CLIENTES = "https://console.cloud.google.com/auth/clients/create";
/** Escopo que o BrisaSync pede ao Google (o mesmo de `login_google.rs`). */
const ESCOPO = "https://www.googleapis.com/auth/drive";

/** Texts of the "own Google key" guide. Desde a 1.2.0-rc.6 toda conta do Google Drive usa um projeto próprio, escolhido no assistente de conexão do app. */
export const guiaOauthDict = defineDict(
  {
    meta_title: "Como usar sua própria chave do Google — BrisaSync",
    meta_desc: "Passo a passo para criar o projeto do Google que conecta a sua conta do Google Drive ao BrisaSync: conexão pessoal, projeto compartilhado ou um cliente OAuth que você já tem.",
    eyebrow: "Chave Google",
    title_a: "Como usar sua ",
    title_i: "própria chave",
    title_b: " do Google",
    lead: "Desde a versão 1.2.0-rc.6, cada conta do Google Drive se conecta ao BrisaSync por um projeto do Google que é seu, com a própria cota de requisições. O aplicativo guia o caminho na hora de conectar a conta; esta página traz os mesmos passos para você consultar com calma.",

    toc_1: "1. Escolher o tipo de projeto",
    toc_2: "2. Conexão pessoal",
    toc_3: "3. Projeto compartilhado",
    toc_4: "4. Cliente OAuth e JSON",
    toc_5: "5. Importar no BrisaSync",
    toc_faq: "Problemas comuns",

    needs_title: "Você vai precisar de",
    needs_body: (
      <>
        uma conta Google e alguns minutos: uns 2 na conexão pessoal, uns 10 no projeto compartilhado. É gratuito. No final, você importa no BrisaSync um arquivo JSON com o <C>client_id</C> e o <C>client_secret</C> do projeto. Esse arquivo fica só no aplicativo de desktop, nunca neste site.
      </>
    ),

    /* step 1 */
    s1_title: "Conecte a conta e escolha o tipo de projeto",
    s1_p: (
      <>
        No BrisaSync, vá em <B>Ajustes → Contas → Conectar conta</B>, escolha <B>Google Drive</B>, dê um nome à conta e clique em <B>Continuar</B>. O assistente oferece três caminhos:
      </>
    ),
    s1_l1: (
      <>
        <B>Conexão pessoal</B> (recomendada): um projeto só seu, criado em poucos cliques. Autoriza apenas a conta Google que o criou. Siga o{" "}
        <a href="#passo-2" className={link}>passo 2</a>.
      </>
    ),
    s1_l2: (
      <>
        <B>Projeto compartilhado</B>: um projeto para várias contas, como família, equipe ou Google Workspace. Siga os{" "}
        <a href="#passo-3" className={link}>passos 3 e 4</a>.
      </>
    ),
    s1_l3: (
      <>
        <B>Já tenho um cliente OAuth</B>: para usar um projeto que já está configurado. Vá direto ao{" "}
        <a href="#passo-5" className={link}>passo 5</a>.
      </>
    ),
    s1_mock: "Conectar Google Drive",
    s1_m_pessoal: "Conexão pessoal · Recomendado",
    s1_m_compartilhado: "Projeto compartilhado",
    s1_m_cliente: "Já tenho um cliente OAuth",
    s1_m_btn: "Continuar",

    /* step 2 */
    s2_title: "Conexão pessoal: crie o projeto e baixe o JSON",
    s2_p: "Use a mesma conta Google que você vai sincronizar.",
    s2_l1: (
      <>
        Abra o <Ext href={URL_PESSOAL}>Console do Google</Ext>. O botão <B>Abrir Console do Google</B> do assistente leva ao mesmo endereço.
      </>
    ),
    s2_l2: (
      <>
        Selecione <i>Create a new project</i>, escolha <i>Desktop app</i>, dê um nome ao cliente OAuth (por exemplo, <C>BrisaSync</C>) e clique em <i>Continue</i>.
      </>
    ),
    s2_l3: (
      <>
        Antes de fechar, clique em <i>Download JSON</i>. É esse o arquivo que o BrisaSync importa no{" "}
        <a href="#passo-5" className={link}>passo 5</a>.
      </>
    ),
    s2_tip_title: "Uma conta por projeto pessoal",
    s2_tip_body: "O projeto pessoal só autoriza a conta que o criou. Para conectar outra conta Google, repita este passo entrando no Console com ela, ou use um projeto compartilhado.",

    /* step 3 */
    s3_title: "Projeto compartilhado: configure no Google Cloud",
    s3_p: "Entre no Console do Google com a conta que vai administrar o projeto. Ela não precisa ser uma das contas sincronizadas.",
    s3_l1: (
      <>
        <Ext href={URL_CRIAR}>Crie o projeto</Ext>: dê um nome, como <C>BrisaSync</C>, clique em <B>Criar</B> (<i>Create</i>) e confira no seletor do topo da página que o projeto novo está selecionado.
      </>
    ),
    s3_l2: (
      <>
        Abra a <Ext href={URL_DRIVE_API}>Google Drive API</Ext> e clique em <B>Ativar</B> (<i>Enable</i>). Se aparecer <B>Gerenciar</B> (<i>Manage</i>), ela já está ativa.
      </>
    ),
    s3_l3: (
      <>
        Abra o <Ext href={URL_AUTH}>Google Auth Platform</Ext> e clique em <B>Começar</B> (<i>Get started</i>). Preencha o nome do app e o e-mail de suporte. Em <B>Público</B> (<i>Audience</i>), escolha <B>Externo</B> (<i>External</i>) para contas Gmail comuns ou de organizações diferentes, ou <B>Interno</B> (<i>Internal</i>) se todas as contas forem do mesmo Google Workspace que é dono do projeto.
      </>
    ),
    s3_l4: (
      <>
        Em <Ext href={URL_ESCOPOS}>Acesso a dados</Ext> (<i>Data Access</i>), clique em <B>Adicionar ou remover escopos</B> (<i>Add or remove scopes</i>), cole <C>{ESCOPO}</C>, clique em <B>Atualizar</B> (<i>Update</i>) e depois em <B>Salvar</B> (<i>Save</i>).
      </>
    ),
    s3_l5: (
      <>
        Se escolheu <B>Externo</B>: em <Ext href={URL_PUBLICO}>Público</Ext> (<i>Audience</i>), adicione em <B>Usuários de teste</B> (<i>Test users</i>) o e-mail de cada conta Google que vai conectar.
      </>
    ),
    s3_mock: "Google Auth Platform",
    s3_m_ext: "Externo",
    s3_m_ext_d: "Contas Gmail e de outras organizações",
    s3_m_int: "Interno",
    s3_m_int_d: "Só o seu Google Workspace",
    s3_m_test: "Usuários de teste",
    s3_m_test_v: "voce@gmail.com  + Adicionar",
    s3_warn_title: "Projeto Externo: o limite de 7 dias",
    s3_warn_body: (
      <>
        Um projeto <B>Externo</B> começa em modo de teste (<i>Testing</i>): o Google encerra a autorização a cada 7 dias e o BrisaSync pede para autorizar de novo. Para evitar isso, clique em <B>Publicar app</B> (<i>Publish app</i>) na página <B>Público</B>. O app publicado sem verificação mostra o aviso de app não verificado e aceita até 100 contas. Projetos <B>Internos</B> não têm esse limite nem passam pela verificação do Google.
      </>
    ),

    /* step 4 */
    s4_title: "Projeto compartilhado: crie o cliente OAuth e baixe o JSON",
    s4_p: "Ainda no Console, gere as credenciais que o BrisaSync vai usar:",
    s4_l1: (
      <>
        Abra <Ext href={URL_CLIENTES}>Criar cliente OAuth</Ext>.
      </>
    ),
    s4_l2: (
      <>
        Em <B>Tipo de aplicativo</B> (<i>Application type</i>), escolha <B>App para computador</B> (<i>Desktop app</i>).
      </>
    ),
    s4_l3: (
      <>
        Dê um nome, como <C>BrisaSync</C>, e clique em <B>Criar</B>.
      </>
    ),
    s4_l4: (
      <>
        Na janela que abrir, clique em <B>Baixar JSON</B> (<i>Download JSON</i>) e guarde o arquivo: as outras contas deste projeto usam o mesmo arquivo.
      </>
    ),
    s4_mock: "Cliente OAuth criado",
    s4_m_type: "Tipo de aplicativo",
    s4_m_type_v: "App para computador",
    s4_m_btn: "Baixar JSON",
    s4_example: "Os valores acima são apenas exemplos ilustrativos.",

    /* step 5 */
    s5_title: "Importe o JSON no BrisaSync e autorize a conta",
    s5_p: "De volta ao assistente de conexão:",
    s5_l1: (
      <>
        Clique em <B>Importar arquivo JSON</B> e escolha o arquivo baixado. Aparece o selo <B>Importado</B>. Se preferir, abra <B>Prefiro colar o Client ID e o Client Secret</B> e cole os dois valores.
      </>
    ),
    s5_l2: (
      <>
        Clique em <B>Continuar</B>. O navegador abre na página do Google.
      </>
    ),
    s5_l3: "Escolha a conta Google que você quer sincronizar e permita o acesso.",
    s5_l4: (
      <>
        Para conectar outra conta depois: na conexão pessoal, repita os passos 2 e 5 com ela; no projeto compartilhado, escolha <B>Já tenho um cliente OAuth</B> e importe o mesmo JSON.
      </>
    ),
    s5_mock: "Conectar Google Drive — importar credenciais",
    s5_m_file: "Credenciais OAuth (arquivo JSON)",
    s5_m_file_v: "client_secret.json · Importado",
    s5_m_btn: "Continuar",
    ok_title: "Como saber que deu certo",
    ok_body: (
      <>
        A conta aparece em <B>Ajustes → Contas</B> com o selo <B>cota própria</B>, e as pastas dela já podem ser sincronizadas.
      </>
    ),

    /* FAQ */
    faq1_q: "O Google diz que não verificou o aplicativo",
    faq1_a: (
      <>
        É normal num projeto seu que não passou pela verificação do Google. Na tela de aviso, clique em <B>Avançado</B> e depois em <B>Acessar</B> o nome do seu aplicativo.
      </>
    ),
    faq2_q_pre: "Erro 403: ",
    faq2_a: (
      <>
        No projeto compartilhado com público Externo, a conta que você está conectando precisa estar em <B>Usuários de teste</B>. Volte ao{" "}
        <a href="#passo-3" className={link}>
          passo 3
        </a>{" "}
        e adicione o e-mail dela. Se você só escolheu a conta errada, tente de novo e selecione a conta certa.
      </>
    ),
    faq3_q: "Preciso autorizar a conta toda semana",
    faq3_a: (
      <>
        Projetos Externos em modo de teste encerram a autorização a cada 7 dias. Publique o app, como no aviso do{" "}
        <a href="#passo-3" className={link}>
          passo 3
        </a>
        .
      </>
    ),
    faq4_q: "“Esta conta Google não pode usar este projeto”",
    faq4_a: (
      <>
        O projeto da conexão pessoal só autoriza a conta que o criou. Para conectar outra conta, crie um projeto pessoal com ela (
        <a href="#passo-2" className={link}>passo 2</a>) ou use um projeto compartilhado (
        <a href="#passo-3" className={link}>passos 3 e 4</a>).
      </>
    ),
    faq5_q: "O BrisaSync recusou o arquivo JSON",
    faq5_a: (
      <>
        O arquivo precisa ser de um cliente OAuth do tipo <B>App para computador</B>. Arquivos de cliente da Web ou de conta de serviço não funcionam: crie um cliente para computador e baixe o JSON dele. Ao colar os valores, confira que o <C>client_id</C> termina em <C>.apps.googleusercontent.com</C>.
      </>
    ),
    faq6_q: "A API do Google Drive não está habilitada",
    faq6_a: (
      <>
        Ative a Google Drive API no mesmo projeto, como no{" "}
        <a href="#passo-3" className={link}>
          passo 3
        </a>
        , e tente conectar de novo.
      </>
    ),

    next_kicker: "Usa o Dropbox também?",
    next_title: "Veja como usar o seu próprio app do Dropbox",
  },
  {
    meta_title: "How to use your own Google key — BrisaSync",
    meta_desc: "Step by step: create the Google project that connects your Google Drive account to BrisaSync, with a personal connection, a shared project or an OAuth client you already have.",
    eyebrow: "Google key",
    title_a: "How to use ",
    title_i: "your own Google key",
    title_b: "",
    lead: "Since version 1.2.0-rc.6, every Google Drive account connects to BrisaSync through a Google project of your own, with its own request quota. The app walks you through it when you connect the account; this page has the same steps so you can read them at your own pace.",

    toc_1: "1. Choose the project type",
    toc_2: "2. Personal connection",
    toc_3: "3. Shared project",
    toc_4: "4. OAuth client and JSON",
    toc_5: "5. Import into BrisaSync",
    toc_faq: "Common problems",

    needs_title: "You will need",
    needs_body: (
      <>
        a Google account and a few minutes: about 2 for a personal connection, about 10 for a shared project. It is free. At the end, you import into BrisaSync a JSON file with the project's <C>client_id</C> and <C>client_secret</C>. That file stays only in the desktop app, never on this site.
      </>
    ),

    s1_title: "Connect the account and choose the project type",
    s1_p: (
      <>
        In BrisaSync, go to <B>Settings → Accounts → Connect account</B>, choose <B>Google Drive</B>, name the account and click <B>Continue</B>. The wizard offers three paths:
      </>
    ),
    s1_l1: (
      <>
        <B>Personal connection</B> (recommended): a project that is only yours, created in a few clicks. It only authorizes the Google account that created it. Follow{" "}
        <a href="#passo-2" className={link}>step 2</a>.
      </>
    ),
    s1_l2: (
      <>
        <B>Shared project</B>: one project for several accounts, such as family, team or Google Workspace. Follow{" "}
        <a href="#passo-3" className={link}>steps 3 and 4</a>.
      </>
    ),
    s1_l3: (
      <>
        <B>I already have an OAuth client</B>: to use a project that is already set up. Go straight to{" "}
        <a href="#passo-5" className={link}>step 5</a>.
      </>
    ),
    s1_mock: "Connect Google Drive",
    s1_m_pessoal: "Personal connection · Recommended",
    s1_m_compartilhado: "Shared project",
    s1_m_cliente: "I already have an OAuth client",
    s1_m_btn: "Continue",

    s2_title: "Personal connection: create the project and download the JSON",
    s2_p: "Use the same Google account you are going to sync.",
    s2_l1: (
      <>
        Open the <Ext href={URL_PESSOAL}>Google Console</Ext>. The wizard's <B>Open Google Console</B> button goes to the same address.
      </>
    ),
    s2_l2: (
      <>
        Select <B>Create a new project</B>, choose <B>Desktop app</B>, name the OAuth client (for example, <C>BrisaSync</C>) and click <B>Continue</B>.
      </>
    ),
    s2_l3: (
      <>
        Before closing, click <B>Download JSON</B>. That is the file BrisaSync imports in{" "}
        <a href="#passo-5" className={link}>step 5</a>.
      </>
    ),
    s2_tip_title: "One account per personal project",
    s2_tip_body: "A personal project only authorizes the account that created it. To connect another Google account, repeat this step signed in to the Console with it, or use a shared project.",

    s3_title: "Shared project: set it up in Google Cloud",
    s3_p: "Sign in to the Google Console with the account that will manage the project. It does not need to be one of the synced accounts.",
    s3_l1: (
      <>
        <Ext href={URL_CRIAR}>Create the project</Ext>: give it a name, such as <C>BrisaSync</C>, click <B>Create</B> and check in the selector at the top of the page that the new project is selected.
      </>
    ),
    s3_l2: (
      <>
        Open the <Ext href={URL_DRIVE_API}>Google Drive API</Ext> and click <B>Enable</B>. If you see <B>Manage</B>, it is already on.
      </>
    ),
    s3_l3: (
      <>
        Open <Ext href={URL_AUTH}>Google Auth Platform</Ext> and click <B>Get started</B>. Fill in the app name and the support email. Under <B>Audience</B>, choose <B>External</B> for regular Gmail accounts or accounts from different organizations, or <B>Internal</B> if every account belongs to the Google Workspace that owns the project.
      </>
    ),
    s3_l4: (
      <>
        In <Ext href={URL_ESCOPOS}>Data Access</Ext>, click <B>Add or remove scopes</B>, paste <C>{ESCOPO}</C>, click <B>Update</B> and then <B>Save</B>.
      </>
    ),
    s3_l5: (
      <>
        If you chose <B>External</B>: in <Ext href={URL_PUBLICO}>Audience</Ext>, add to <B>Test users</B> the email of each Google account you will connect.
      </>
    ),
    s3_mock: "Google Auth Platform",
    s3_m_ext: "External",
    s3_m_ext_d: "Gmail and other organizations",
    s3_m_int: "Internal",
    s3_m_int_d: "Only your Google Workspace",
    s3_m_test: "Test users",
    s3_m_test_v: "you@gmail.com  + Add",
    s3_warn_title: "External project: the 7-day limit",
    s3_warn_body: (
      <>
        An <B>External</B> project starts in <B>Testing</B> mode: Google ends the authorization every 7 days and BrisaSync asks you to authorize again. To avoid that, click <B>Publish app</B> on the <B>Audience</B> page. A published app without verification shows the unverified app warning and accepts up to 100 accounts. <B>Internal</B> projects have no such limit and skip Google's verification.
      </>
    ),

    s4_title: "Shared project: create the OAuth client and download the JSON",
    s4_p: "Still in the Console, generate the credentials BrisaSync will use:",
    s4_l1: (
      <>
        Open <Ext href={URL_CLIENTES}>Create OAuth client</Ext>.
      </>
    ),
    s4_l2: (
      <>
        Under <B>Application type</B>, choose <B>Desktop app</B>.
      </>
    ),
    s4_l3: (
      <>
        Give it a name, such as <C>BrisaSync</C>, and click <B>Create</B>.
      </>
    ),
    s4_l4: (
      <>
        In the window that opens, click <B>Download JSON</B> and keep the file: the other accounts of this project use the same file.
      </>
    ),
    s4_mock: "OAuth client created",
    s4_m_type: "Application type",
    s4_m_type_v: "Desktop app",
    s4_m_btn: "Download JSON",
    s4_example: "The values above are only illustrative examples.",

    s5_title: "Import the JSON into BrisaSync and authorize the account",
    s5_p: "Back in the connection wizard:",
    s5_l1: (
      <>
        Click <B>Import JSON file</B> and pick the downloaded file. The <B>Imported</B> badge shows up. If you prefer, open <B>I'd rather paste the Client ID and Client Secret</B> and paste both values.
      </>
    ),
    s5_l2: (
      <>
        Click <B>Continue</B>. Your browser opens on Google's page.
      </>
    ),
    s5_l3: "Choose the Google account you want to sync and allow access.",
    s5_l4: (
      <>
        To connect another account later: with a personal connection, repeat steps 2 and 5 with it; with a shared project, choose <B>I already have an OAuth client</B> and import the same JSON.
      </>
    ),
    s5_mock: "Connect Google Drive — import credentials",
    s5_m_file: "OAuth credentials (JSON file)",
    s5_m_file_v: "client_secret.json · Imported",
    s5_m_btn: "Continue",
    ok_title: "How to tell it worked",
    ok_body: (
      <>
        The account shows up in <B>Settings → Accounts</B> with the <B>own quota</B> badge, and its folders can be synced right away.
      </>
    ),

    faq1_q: "Google says it has not verified the app",
    faq1_a: (
      <>
        That is normal for a project of yours that has not gone through Google's verification. On the warning screen, click <B>Advanced</B> and then <B>Go to</B> your app's name.
      </>
    ),
    faq2_q_pre: "Error 403: ",
    faq2_a: (
      <>
        In a shared project with an External audience, the account you are connecting must be listed under <B>Test users</B>. Go back to{" "}
        <a href="#passo-3" className={link}>
          step 3
        </a>{" "}
        and add its email. If you just picked the wrong account, try again and select the right one.
      </>
    ),
    faq3_q: "I have to authorize the account every week",
    faq3_a: (
      <>
        External projects in testing mode end the authorization every 7 days. Publish the app, as in the warning in{" "}
        <a href="#passo-3" className={link}>
          step 3
        </a>
        .
      </>
    ),
    faq4_q: "“This Google account cannot use this project”",
    faq4_a: (
      <>
        A personal connection's project only authorizes the account that created it. To connect another account, create a personal project with it (
        <a href="#passo-2" className={link}>step 2</a>) or use a shared project (
        <a href="#passo-3" className={link}>steps 3 and 4</a>).
      </>
    ),
    faq5_q: "BrisaSync rejected the JSON file",
    faq5_a: (
      <>
        The file must come from an OAuth client of the <B>Desktop app</B> type. Files from a web client or a service account do not work: create a desktop client and download its JSON. When pasting the values, check that the <C>client_id</C> ends in <C>.apps.googleusercontent.com</C>.
      </>
    ),
    faq6_q: "The Google Drive API is not enabled",
    faq6_a: (
      <>
        Enable the Google Drive API in the same project, as in{" "}
        <a href="#passo-3" className={link}>
          step 3
        </a>
        , and try connecting again.
      </>
    ),

    next_kicker: "Use Dropbox too?",
    next_title: "See how to use your own Dropbox app",
  },
);
