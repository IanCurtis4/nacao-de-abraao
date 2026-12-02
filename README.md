# Nação de Abraão

Site institucional da Nação de Abraão, publicado com GitHub Pages.

O site é estático: não precisa de build. Os arquivos na raiz do repositório são exatamente o que vai ao ar.

## Ver localmente

    python -m http.server 4173

Abra http://localhost:4173.

## Onde editar

- `index.html`: textos, estrutura e contatos.
- `style.css`: cores, tipografia e layout responsivo.
- `app.js`: atrações, filtros, menu e visualizador de fotos.
- `media.js`: catálogo da galeria.
- `media/`: fotos e cartazes.
- `media-provenance.json`: origem de cada recorte de imagem.

Use sempre caminhos relativos (`media/foto.webp`, sem barra no início), para o site funcionar tanto em `usuario.github.io/repositorio/` quanto em domínio próprio.

Para incluir uma foto, coloque o arquivo em `media/` e adicione em `media.js`:

    { src: 'media/foto.webp', alt: 'Descrição da imagem', title: 'Título', year: '2026', event: 'Nome do evento', width: 800, height: 600, featured: false }

## Publicação

Em Settings → Pages, a fonte é a branch `main`, pasta `/ (root)`. Cada push na `main` atualiza o site em cerca de um minuto.

### Domínio próprio

1. Em Settings → Pages → Custom domain, informe o domínio (isso cria o arquivo `CNAME`).
2. No provedor do domínio, crie os registros DNS:
   - domínio raiz: registros `A` para 185.199.108.153, 185.199.109.153, 185.199.110.153 e 185.199.111.153;
   - `www`: registro `CNAME` apontando para `<usuario>.github.io`.
3. Depois que o DNS propagar, marque "Enforce HTTPS".

## Antes do lançamento público

O `index.html` tem `<meta name="robots" content="noindex,nofollow">`, que impede o Google de indexar o site. Remova essa linha quando o conteúdo for aprovado.
