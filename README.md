<div align="center">

<img src="icons/logo-48.png" width="64" alt="">

# Instagram Simple Downloader

**Botões para baixar fotos e vídeos e copiar links direto no feed, no perfil, nos reels e nos stories do Instagram.**<br/>
Sem conta, sem servidor e sem coleta de dados.

*Browser extension that adds download and copy-link buttons to Instagram posts, reels and stories.*

[Instalar no Firefox](https://addons.mozilla.org/pt-BR/firefox/addon/instagram-simple-downloader/) · [Uso](#uso) · [Privacidade](#privacidade) · [Desenvolvimento](#desenvolvimento)

</div>

| Tema escuro | Tema claro |
|---|---|
| <img src="docs/readme/post.png" alt="Publicação de exemplo no tema escuro com os botões Image #1 e Copy Link #1"> | <img src="docs/readme/post-light.png" alt="A mesma publicação no tema claro, com os mesmos botões"> |

Numa publicação com várias fotos, cada uma ganha o seu par de botões:

<img src="docs/readme/carousel.png" alt="Publicação de exemplo com três fotos e seis botões numerados">

> [!NOTE]
> As imagens são de uma página de teste local, com fotos desenhadas e um perfil inventado. Os botões são os da extensão, injetados pelos scripts reais. Para refazer: `node tests/readme-shots.js`.

## Instalação

- **Firefox:** instale pela [página do Firefox Add-ons](https://addons.mozilla.org/pt-BR/firefox/addon/instagram-simple-downloader/).
- **Manual (desenvolvimento):** em `about:debugging` → *Este Firefox* → *Carregar complemento temporário* e selecione o arquivo `manifest.json` deste repositório.
- **Chromium (Manifest V2):** em `chrome://extensions` → ative o *Modo do desenvolvedor* → *Carregar sem compactação* e selecione a pasta do repositório.

## Uso

- No feed, perfil, reels e stories, a extensão injeta um dock com os botões **Image/Video #N** (download) e **Copy Link #N** (copiar o link da publicação) para cada item de mídia.
- O link copiado é o da publicação (`/p/`, `/reel/` ou `/stories/`), sem parâmetros de rastreio, e não expira. Para copiar a URL direta do arquivo, que é temporária, use *Shift* + clique.
- O download abre o diálogo *Salvar como* do navegador e sanitiza o nome do arquivo antes de salvar.
- Os botões mostram os estados de carregamento, sucesso e erro; em caso de erro, clique novamente para tentar.
- Em permalinks deslogados (`/p/<id>/`), a extensão também injeta os botões para a imagem principal.

## Permissões

| Permissão | Motivo |
|---|---|
| `downloads` | Iniciar o download da foto ou vídeo escolhido. |
| `clipboardWrite` | Copiar o link da publicação pelo botão *Copy Link*. |
| `https://www.instagram.com/*` (content scripts) | Injetar os botões na página do Instagram. |

## Privacidade

A extensão não envia dados para servidores de terceiros: o código não usa `fetch`, `XMLHttpRequest` nem `sendBeacon`. Para conferir:

```bash
grep -rn "fetch(\|XMLHttpRequest\|sendBeacon" *.js   # não deve retornar nada
```

## Uso pessoal e aviso legal

Use apenas para baixar conteúdo que você tem direito de guardar. Respeite os direitos autorais dos criadores e os Termos de Uso do Instagram. Este projeto não é afiliado à Meta.

## Limitações conhecidas

- Vídeos transmitidos por `blob:` (MSE) não podem ser baixados diretamente pela extensão.
- Stories dependem da estrutura atual do site e podem deixar de funcionar após mudanças do Instagram.

## Desenvolvimento

Requisitos: Node.js e [pnpm](https://pnpm.io) (versão definida em `packageManager`, 9.1.0).

```bash
pnpm install
pnpm lint          # ESLint
pnpm test          # instala o Chromium do Playwright (se necessário) e roda tests/
pnpm coverage      # testes com nyc
```

Estrutura principal:

- `manifest.json`: declaração da extensão (Manifest V2) e ordem dos content scripts.
- `utils.js`: constantes, `el`, `debounce`, estilos e confete.
- `permalink.js`: descobre o link estável da publicação de cada botão.
- `aperture.js`: camada visual (dock de vidro, tema escuro e animações).
- `ui-base.js` / `ui.js`: componentes de botão (estados de carregando, sucesso e erro) e injeção dos botões nos containers de mídia.
- `observer.js`: `MutationObserver` que injeta os botões em feed, perfil, reels e stories.
- `background-utils.js`: valida remetente, origem, protocolo, host e tipo da mídia, além de sanitizar o nome do arquivo.
- `background.js`: recebe a mensagem, valida a requisição e chama `downloads.download`.
- `tests/`: testes Playwright, um arquivo por comportamento, e `readme-shots.js`, que gera as imagens deste README.

Arquitetura: os content scripts são carregados na ordem `utils.js`, `permalink.js`, `aperture.js`, `ui-base.js`, `ui.js` e `observer.js`. O `observer.js` escuta mutações do DOM, extrai a URL da mídia e injeta os botões via `ISD_UI`. O clique envia a URL ao background (`ISD_BG_UTILS.validateRequest` → `extractFilename` → `browser.downloads.download`), sem requisições de rede próprias.

## Licença

Distribuído sob a licença indicada no arquivo [LICENSE](LICENSE).
