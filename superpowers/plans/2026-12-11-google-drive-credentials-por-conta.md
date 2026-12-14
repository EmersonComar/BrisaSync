# Google Drive — Credenciais por conta

**Data:** 2026-12-11  
**Versão alvo:** 1.3.0  
**Branch:** melhorias/drive-credentials-por-conta (a criar)

---

## Diagnóstico

### Arquitetura atual — o que já funciona

- **rclone armazena `client_id`/`client_secret` por remote** em `rclone.conf` quando fornecidos em `config/create`.
- **`client_para_renovar`** lê do config do remote (não de Settings globais) → renovação de token já é por conta.
- **`account_emails`** idem: usa `client_para_renovar` ao tentar renovar para obter e-mail.
- Fluxo OAuth: PKCE S256, loopback, state validado — sólido, sem necessidade de reescrever.

### O problema único

`parametros_do_provedor` lê `Settings.drive_client_id`/`drive_client_secret` globais para **todas as novas conexões**.

Consequência: só um par de credenciais pode ser usado por vez. Personal mode bloqueia contas de outros projetos com `client_user_mismatch`.

### Impacto nas contas existentes

Nenhum. Contas já conectadas têm `client_id`/`client_secret` salvos no remote do rclone (ou usam o cliente do rclone sem um). A renovação de token lê do remote — settings globais não entram mais.

---

## Arquitetura proposta

**Mudança mínima:** aceitar `client_id` e `client_secret` opcionais em `connect_account`. Quando fornecidos, substituem a consulta global de `parametros_do_provedor`. O rclone grava as credenciais no remote como já faz.

Fluxo por conta:
```
Wizard Drive
  → usuário escolhe Personal | tenho credenciais | avançado
  → fornece client_id + client_secret (JSON ou manual)
  → frontend passa ao `connect_account` via campo extra
  → backend valida e usa para autorizar
  → rclone.conf: remote com client_id + client_secret próprios
  → renovação futura: client_para_renovar lê do remote ✓
```

Fallback legado preservado: sem credenciais no extra, `parametros_do_provedor` continua funcionando (backward compat para contas já conectadas e Dropbox/OneDrive/Nextcloud sem mudança).

---

## Arquivos afetados

| Arquivo | Mudança |
|---------|---------|
| `app/src-tauri/src/commands/contas.rs` | `connect_account`: + params `client_id: Option<String>`, `client_secret: Option<String>` para drive |
| `app/src-tauri/src/login_google.rs` | Mensagem específica para `client_user_mismatch`, `SERVICE_DISABLED` |
| `app/src/lib/bridge.ts` | `connectAccount` extra: + `clientId?: string; clientSecret?: string` |
| `app/src/lib/types.ts` | Sem mudança (manter campos globais para compat) |
| `app/src/components/AddAccountModal.tsx` | Drive abre wizard em vez de conectar direto |
| **NOVO** `app/src/components/DriveSetupWizard.tsx` | Wizard 3 caminhos |
| `app/src/views/settings/AbaContas.tsx` | Ajustar texto — credenciais globais viram "padrão para novas conexões" ou "legado" |
| `app/src/lib/i18n.ts` | Novas strings do wizard (pt como chave, tradução en) |
| `app/src/__tests__/drive-wizard.test.ts` | Testes unitários do parse JSON e validação |

---

## Backend — `connect_account`

```rust
// Parâmetros novos (opcionais):
client_id: Option<String>,
client_secret: Option<String>,
```

Lógica drive:
```rust
let par = match (client_id, client_secret) {
    (Some(id), Some(secret)) if !id.is_empty() && !secret.is_empty() => {
        // Validar sufixo
        if !id.ends_with(oauth::SUFIXO_CLIENT_ID) { return Err(...) }
        (id, secret)
    }
    (None, None) => {
        // Legacy: lê de parametros_do_provedor (global settings)
        let p = parametros_do_provedor(&state, "drive").await?;
        (p["client_id"].as_str().unwrap_or("").to_string(),
         p["client_secret"].as_str().unwrap_or("").to_string())
    }
    _ => return Err(AppError::new("preencha client_id e client_secret juntos..."))
};
```

### Erros específicos do Google

Em `login_google.rs`, `trocar_codigo_em` já detecta erros do Google. Adicionar:

```rust
if corpo.contains("client_user_mismatch") {
    return Err(AppError::new(texto(
        "Esta conta Google não pode usar este projeto OAuth pessoal. \
         O modo pessoal só permite a conta que criou o projeto. \
         Para conectar outra conta, crie um novo projeto pessoal para ela \
         ou use a configuração avançada.",
        "This Google account cannot use this personal OAuth project. \
         Personal mode only allows the account that created the project. \
         To connect another account, create a new personal project for it \
         or use advanced setup."
    )));
}
if corpo.contains("SERVICE_DISABLED") || corpo.contains("accessNotConfigured") {
    return Err(AppError::new(texto(
        "A API do Google Drive não está habilitada neste projeto. \
         Acesse console.cloud.google.com → APIs → Biblioteca → Google Drive API → Habilitar.",
        "The Google Drive API is not enabled in this project. \
         Go to console.cloud.google.com → APIs → Library → Google Drive API → Enable."
    )));
}
```

---

## Frontend — DriveSetupWizard

Três caminhos, estrutura de passos:

**Caminho A — Personal mode (recomendado)**
1. Introdução: o que é, quando usar, aviso de uma conta por projeto
2. Criar projeto pessoal (link + instruções)
3. Importar JSON / manual
4. Habilitar Drive API (com link parametrizado pelo project_id)
5. Pronto → conectar

**Caminho B — Já tenho credenciais**
1. Importar JSON ou informar manualmente
2. Habilitar Drive API (opcional, com link)
3. Pronto → conectar

**Caminho C — Configuração avançada**
Apenas informativo: explica External Testing/Production/Internal, link para guia completo no site. Redireciona para o Caminho B após leitura.

**JSON import:**
- `open` dialog via Tauri `dialog::open` ou `<input type="file">` em desktop
- Extrai `installed.client_id` e `installed.client_secret`
- Rejeita: service account, web application sem `installed`, sem campos obrigatórios
- project_id extraído para link parametrizado da Drive API

---

## Migração de contas existentes

Sem mudança estrutural: contas existentes já têm (ou não têm) `client_id` no remote. `client_para_renovar` já lida com ambos os casos.

Ação "Migrar conexão" não entra nesta versão — requer parar jobs, re-autorizar e preservar estado do bisync. Classificada como melhoria futura.

---

## Itens fora de escopo (esta versão)

- Guia avançado completo no site (links para documentação existente)
- Migração transacional de contas existentes
- Atualização de README/site (pode ser feita junto com o lançamento)
- Suporte a múltiplos projetos avançados por conta única

---

## Critérios de aceitação

- [ ] connect_account aceita client_id/client_secret por chamada
- [ ] Wizard aparece ao clicar "Adicionar conta → Google Drive"
- [ ] JSON OAuth Desktop importado extrai credentials corretamente
- [ ] Service Account JSON é rejeitado com mensagem clara
- [ ] client_user_mismatch tem mensagem específica e ação de recuperação
- [ ] SERVICE_DISABLED tem mensagem com link para habilitar API
- [ ] Conta conectada via Personal mode tem client_id salvo no remote
- [ ] Segunda conta usa credentials diferentes sem afetar a primeira
- [ ] OneDrive, Dropbox, Nextcloud sem regressões
- [ ] Compilação sem erros (cargo check + tsc)
- [ ] Testes existentes passam
- [ ] Novo teste de parse JSON do wizard passa

---

## Ordem de implementação

1. Backend: `connect_account` + mensagens de erro específicas
2. `bridge.ts`: + clientId/clientSecret no extra
3. `DriveSetupWizard.tsx` (novo)
4. `AddAccountModal.tsx`: interceptar drive → wizard
5. `AbaContas.tsx`: ajustar textos globais
6. `i18n.ts`: novas strings
7. Testes
8. `graphify update .`
