//! Atalho do AppImage no menu do sistema.
//!
//! No Wayland, o KDE e o GNOME acham o ícone e o nome da janela pelo `app_id`
//! (`BrisaSync`, ver `definir_id_da_janela` em `lib.rs`), procurando um
//! `BrisaSync.desktop`. O .deb, o .rpm e o Arch instalam esse arquivo; o AppImage,
//! rodado direto, não instala nada, e a janela ficava com o "W" genérico do
//! Wayland. Rodando como AppImage, o app cria o atalho na pasta do usuário
//! (`~/.local/share/applications`), com o ícone ao lado, e o mantém apontando
//! para o arquivo do AppImage se ele mudar de lugar.
//!
//! Nunca mexe num `BrisaSync.desktop` que não foi ele que criou (marcado com
//! `X-BrisaSync-AppImage=true`), nem cria o atalho quando o sistema já tem um de
//! um pacote instalado: o atalho do usuário esconderia o do pacote no menu.

use std::fs;
use std::io;
use std::path::{Path, PathBuf};

/// Nome do atalho: tem de bater com o `app_id` da janela.
const NOME_DO_ATALHO: &str = "BrisaSync.desktop";
/// Marca dos atalhos criados por este módulo.
const MARCA: &str = "X-BrisaSync-AppImage=true";
/// Nome do ícone na pasta de ícones do usuário (separado do `brisasync` dos pacotes).
const NOME_DO_ICONE: &str = "brisasync-appimage.png";
const ICONE: &[u8] = include_bytes!("../icons/256x256.png");

/// O que `instalar` fez, para o log e os testes.
#[derive(Debug, PartialEq, Eq)]
pub(crate) enum Acao {
    Criado,
    Atualizado,
    JaEstavaCerto,
    /// O sistema já tem o atalho de um pacote instalado.
    PacoteInstalado,
    /// Existe um `BrisaSync.desktop` do usuário que não foi o app que criou.
    AtalhoAlheio,
    /// O caminho do AppImage tem caracteres que exigiriam escape no `Exec`.
    CaminhoNaoSuportado,
}

/// Chamado no início do app: só age quando roda como AppImage (`$APPIMAGE`).
pub fn integrar() {
    let Some(appimage) = std::env::var_os("APPIMAGE").map(PathBuf::from) else {
        return;
    };
    let Some(base) = pasta_de_dados_do_usuario() else {
        return;
    };
    let tem_pacote = pastas_de_dados_do_sistema()
        .iter()
        .any(|dir| dir.join("applications").join(NOME_DO_ATALHO).is_file());
    match instalar(&base, &appimage, tem_pacote) {
        Ok(Acao::Criado) => eprintln!("appimage: atalho criado em {}", base.display()),
        Ok(Acao::Atualizado) => eprintln!("appimage: atalho atualizado em {}", base.display()),
        Ok(_) => {}
        Err(erro) => eprintln!("appimage: não foi possível criar o atalho: {erro}"),
    }
}

/// `$XDG_DATA_HOME` ou `~/.local/share`.
fn pasta_de_dados_do_usuario() -> Option<PathBuf> {
    match std::env::var_os("XDG_DATA_HOME") {
        Some(dir) if Path::new(&dir).is_absolute() => Some(PathBuf::from(dir)),
        _ => std::env::var_os("HOME").map(|home| PathBuf::from(home).join(".local/share")),
    }
}

/// `$XDG_DATA_DIRS` ou o padrão `/usr/local/share:/usr/share`.
fn pastas_de_dados_do_sistema() -> Vec<PathBuf> {
    let valor = std::env::var("XDG_DATA_DIRS").unwrap_or_default();
    let valor = if valor.trim().is_empty() {
        "/usr/local/share:/usr/share".to_string()
    } else {
        valor
    };
    valor
        .split(':')
        .filter(|parte| !parte.is_empty())
        .map(PathBuf::from)
        .collect()
}

/// Caminho que dá para pôr entre aspas no `Exec` sem escape (a especificação
/// pede escape de `"`, `` ` ``, `$` e `\`, que é fácil de errar). O `%` é
/// aceito: vira `%%` em `conteudo_do_atalho`.
fn caminho_simples(caminho: &str) -> bool {
    !caminho.is_empty()
        && Path::new(caminho).is_absolute()
        && !caminho
            .chars()
            .any(|c| matches!(c, '"' | '`' | '$' | '\\' | '\n' | '\r'))
}

pub(crate) fn conteudo_do_atalho(appimage: &str, icone: &str) -> String {
    // No `Exec`, `%` abre um código de campo (`%f`, `%u`…); o literal é `%%`.
    let appimage = appimage.replace('%', "%%");
    format!(
        "[Desktop Entry]\n\
         Type=Application\n\
         Name=BrisaSync\n\
         GenericName=Sincronização em nuvem\n\
         Comment=Sincronize Google Drive, OneDrive, Dropbox e Nextcloud com pastas deste computador\n\
         Exec=\"{appimage}\"\n\
         Icon={icone}\n\
         Terminal=false\n\
         Categories=Network;FileTransfer;\n\
         Keywords=drive;onedrive;dropbox;nextcloud;sync;sincronizacao;nuvem;brisasync;backup;rclone;\n\
         StartupNotify=true\n\
         StartupWMClass=BrisaSync\n\
         {MARCA}\n"
    )
}

/// Cria ou atualiza o atalho e o ícone em `base` (a pasta de dados do usuário).
pub(crate) fn instalar(base: &Path, appimage: &Path, sistema_tem_atalho: bool) -> io::Result<Acao> {
    if sistema_tem_atalho {
        return Ok(Acao::PacoteInstalado);
    }
    let Some(exec) = appimage.to_str().filter(|c| caminho_simples(c)) else {
        return Ok(Acao::CaminhoNaoSuportado);
    };
    let atalho = base.join("applications").join(NOME_DO_ATALHO);
    let atual = match fs::read_to_string(&atalho) {
        Ok(texto) => Some(texto),
        Err(erro) if erro.kind() == io::ErrorKind::NotFound => None,
        Err(erro) => return Err(erro),
    };
    if let Some(texto) = &atual {
        if !texto.lines().any(|linha| linha.trim() == MARCA) {
            return Ok(Acao::AtalhoAlheio);
        }
    }

    let icone = base.join("icons/hicolor/256x256/apps").join(NOME_DO_ICONE);
    if fs::read(&icone).ok().as_deref() != Some(ICONE) {
        fs::create_dir_all(icone.parent().expect("pasta do ícone"))?;
        fs::write(&icone, ICONE)?;
    }
    let Some(icone) = icone.to_str().filter(|c| caminho_simples(c)) else {
        return Ok(Acao::CaminhoNaoSuportado);
    };

    let novo = conteudo_do_atalho(exec, icone);
    if atual.as_deref() == Some(novo.as_str()) {
        return Ok(Acao::JaEstavaCerto);
    }
    fs::create_dir_all(atalho.parent().expect("pasta dos atalhos"))?;
    // Grava num temporário e renomeia: o menu nunca vê um atalho pela metade.
    let temporario = atalho.with_extension("desktop.tmp");
    fs::write(&temporario, &novo)?;
    fs::rename(&temporario, &atalho)?;
    Ok(if atual.is_some() {
        Acao::Atualizado
    } else {
        Acao::Criado
    })
}

#[cfg(test)]
mod testes {
    use super::*;

    fn base_de_teste(nome: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!(
            "brisasync-appimage-{nome}-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn cria_o_atalho_com_o_nome_do_app_id_e_o_icone() {
        let base = base_de_teste("cria");
        let appimage = Path::new("/home/ana/Apps/BrisaSync_1.2.0_amd64.AppImage");
        assert_eq!(instalar(&base, appimage, false).unwrap(), Acao::Criado);

        let texto = fs::read_to_string(base.join("applications/BrisaSync.desktop")).unwrap();
        assert!(texto.contains("Exec=\"/home/ana/Apps/BrisaSync_1.2.0_amd64.AppImage\"\n"));
        assert!(texto.contains("StartupWMClass=BrisaSync\n"));
        assert!(texto.contains(MARCA));
        let icone = base.join("icons/hicolor/256x256/apps/brisasync-appimage.png");
        assert!(texto.contains(&format!("Icon={}\n", icone.display())));
        assert_eq!(fs::read(icone).unwrap(), ICONE);

        // Segunda vez, nada muda.
        assert_eq!(
            instalar(&base, appimage, false).unwrap(),
            Acao::JaEstavaCerto
        );
        let _ = fs::remove_dir_all(base);
    }

    #[test]
    fn atualiza_quando_o_appimage_muda_de_lugar() {
        let base = base_de_teste("move");
        instalar(
            &base,
            Path::new("/home/ana/Downloads/BrisaSync.AppImage"),
            false,
        )
        .unwrap();
        assert_eq!(
            instalar(&base, Path::new("/home/ana/Apps/BrisaSync.AppImage"), false).unwrap(),
            Acao::Atualizado
        );
        let texto = fs::read_to_string(base.join("applications/BrisaSync.desktop")).unwrap();
        assert!(texto.contains("Exec=\"/home/ana/Apps/BrisaSync.AppImage\""));
        assert!(!texto.contains("Downloads"));
        let _ = fs::remove_dir_all(base);
    }

    #[test]
    fn nao_mexe_em_atalho_que_nao_criou() {
        let base = base_de_teste("alheio");
        let atalho = base.join("applications/BrisaSync.desktop");
        fs::create_dir_all(atalho.parent().unwrap()).unwrap();
        fs::write(
            &atalho,
            "[Desktop Entry]\nName=Meu BrisaSync\nExec=/opt/x\n",
        )
        .unwrap();
        assert_eq!(
            instalar(&base, Path::new("/home/ana/BrisaSync.AppImage"), false).unwrap(),
            Acao::AtalhoAlheio
        );
        assert_eq!(
            fs::read_to_string(&atalho).unwrap(),
            "[Desktop Entry]\nName=Meu BrisaSync\nExec=/opt/x\n"
        );
        let _ = fs::remove_dir_all(base);
    }

    #[test]
    fn nao_cria_quando_um_pacote_ja_instalou_o_atalho() {
        let base = base_de_teste("pacote");
        assert_eq!(
            instalar(&base, Path::new("/home/ana/BrisaSync.AppImage"), true).unwrap(),
            Acao::PacoteInstalado
        );
        assert!(!base.join("applications").exists());
        let _ = fs::remove_dir_all(base);
    }

    #[test]
    fn recusa_caminho_que_precisaria_de_escape() {
        let base = base_de_teste("escape");
        for caminho in [
            "/home/ana/$HOME/B.AppImage",
            "/home/ana/\"x\".AppImage",
            "relativo.AppImage",
        ] {
            assert_eq!(
                instalar(&base, Path::new(caminho), false).unwrap(),
                Acao::CaminhoNaoSuportado,
                "{caminho}"
            );
        }
        assert!(!base.join("applications").exists());
        // Espaços e acentos são aceitos (ficam entre aspas no Exec).
        assert_eq!(
            instalar(
                &base,
                Path::new("/home/ana/Meus Apps/Sincronização.AppImage"),
                false
            )
            .unwrap(),
            Acao::Criado
        );
        let _ = fs::remove_dir_all(base);
    }

    /// `%` no `Exec` abre um código de campo (`%f`, `%u`…): a especificação
    /// pede `%%` para o caractere literal. No `Icon` não há códigos.
    #[test]
    fn porcento_no_caminho_vira_porcento_duplo_no_exec() {
        let base = base_de_teste("porcento");
        assert_eq!(
            instalar(&base, Path::new("/home/ana/100%u/B.AppImage"), false).unwrap(),
            Acao::Criado
        );
        let texto = fs::read_to_string(base.join("applications/BrisaSync.desktop")).unwrap();
        assert!(
            texto.contains("Exec=\"/home/ana/100%%u/B.AppImage\"\n"),
            "{texto}"
        );
        // Segunda vez, nada muda.
        assert_eq!(
            instalar(&base, Path::new("/home/ana/100%u/B.AppImage"), false).unwrap(),
            Acao::JaEstavaCerto
        );
        let _ = fs::remove_dir_all(base);
    }

    #[test]
    fn o_atalho_segue_o_dos_pacotes() {
        // Mesmo nome, mesma classe da janela e mesmas categorias do .desktop do
        // .deb, para a janela e o menu se comportarem igual.
        let deb = include_str!("../deb/brisasync.desktop");
        let nosso = conteudo_do_atalho("/x.AppImage", "/i.png");
        for chave in [
            "Name=",
            "StartupWMClass=",
            "Categories=",
            "Keywords=",
            "Comment=",
            "GenericName=",
        ] {
            let do_deb = deb.lines().find(|l| l.starts_with(chave)).unwrap();
            assert!(nosso.lines().any(|l| l == do_deb), "{chave}");
        }
    }
}
