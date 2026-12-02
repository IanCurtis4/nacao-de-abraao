# Nação de Abraão

Site institucional da Nação de Abraão, publicado pelo GitHub Pages. É um site estático: HTML, CSS e JavaScript puros, sem etapa de build.

## Páginas

- `index.html`: Início (o que é, inspiração, mapa, impacto, espetáculos, vídeos, Rock in Rio em destaque, depoimentos e parceiros)
- `historia.html`: Nossa História (história, linha do tempo, meta, Rock in Rio 2026 e depoimentos)
- `galeria.html`: Galeria de fotos e vídeos por local e ano
- `contato.html`: Contato e agradecimentos

## Ver no computador

    python3 -m http.server 4173

Depois abra http://127.0.0.1:4173.

Use sempre caminhos relativos (`media/foto.webp`, sem barra no início). Assim o site funciona tanto em `usuario.github.io/repositorio/` quanto num domínio próprio.

## Onde editar

- Textos: direto nos arquivos `.html`.
- Cores e layout: `style.css`. As cores ficam no topo, em `:root`.
- Menu, vídeos, galeria e visualizador de fotos: `app.js`.
- Lista de fotos e vídeos da galeria: `data.js`.

## Incluir fotos na galeria

1. Salve a foto em `media/<evento>/`, em `.webp`, com até 1600 px no lado maior, e uma miniatura de 640 px com o mesmo nome terminado em `-p.webp`.
2. Em `data.js`, adicione uma linha à lista `media`:

       {"t": "i", "e": "rock-in-rio-2026", "src": "media/rock-in-rio-2026/57.webp", "th": "media/rock-in-rio-2026/57-p.webp", "w": 1200, "h": 1600}

   Para um novo evento, crie a entrada em `events`, com título, local, ano, data e a seção da galeria em que ele aparece.

O script `scripts/process-media.py` converte a pasta original do Google Drive (inclusive HEIC e MOV) para os arquivos otimizados e foi usado para gerar o acervo atual. Ele precisa de Python com Pillow e pillow-heif, e de ffmpeg.

## Publicação

Em Settings → Pages, a fonte é a branch `main`, pasta `/ (root)`. Cada push na `main` atualiza o site em cerca de um minuto.

### Domínio próprio

1. Em Settings → Pages → Custom domain, informe o domínio. Isso cria o arquivo `CNAME`.
2. No provedor do domínio, crie os registros DNS:
   - domínio raiz: registros `A` para 185.199.108.153, 185.199.109.153, 185.199.110.153 e 185.199.111.153;
   - `www`: registro `CNAME` apontando para `<usuario>.github.io`.
3. Depois que o DNS propagar, marque "Enforce HTTPS".

## Provisório

- **Logo:** o símbolo floral e o nome escrito em serifa são um placeholder. Quando o logo oficial chegar, troque o `<span class="flower">` do cabeçalho e do rodapé pela imagem e substitua o `favicon.svg`.
- **Fontes e cor do fundo:** usam Georgia, Arial e `#0b0b0b` até a identidade final ser definida.
- **Logos dos parceiros:** vieram de capturas de tela. Substitua os arquivos em `media/logos/` pelas versões oficiais, mantendo os mesmos nomes.
- **Indexação:** as páginas têm `noindex` até a aprovação do conteúdo. Para liberar o Google, remova a linha `<meta name="robots" content="noindex,nofollow">` de cada página.
