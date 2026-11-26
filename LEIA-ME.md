# FABÍOLA K"BELOS — Landing page

Site estático (HTML + CSS + JS puro). Basta abrir `index.html` ou publicar a pasta em qualquer hospedagem (Vercel, Netlify, Hostinger…).

## 1. Dados de contato — `script.js` (topo do arquivo)

```js
const CONFIG = {
  whatsappNumber: '5584994053317',
  instagramUrl: 'https://www.instagram.com/fabiolakbelos/',
  instagramHandle: '@fabiolakbelos',
  address: 'Rua Manoel Monteiro Filho, 200 — Passagem de Areia, Parnamirim/RN', // também gera o link do Google Maps
  messages: { ... }        // mensagens automáticas do WhatsApp
};
```

Os 16 botões de WhatsApp (header, hero, sobre, cada serviço, resultados, CTA final, FAQ, rodapé e botão flutuante) leem essa configuração.

## 2. Fotos — `assets/img/`

As fotos reais já estão no site (recortadas, sem os ícones do Instagram, em .webp):

| Arquivo | Onde aparece |
|---|---|
| fabiola-hero-recorte.webp | Hero (topo): foto recortada, com fundo transparente, que "sai" do arco |
| fabiola-hero-foto.webp | Mesma foto com fundo: imagem de compartilhamento (redes sociais) |
| fabiola-hero-recorte-antigo.webp | Recorte antigo do topo (reserva, não usado) |
| fabiola-hero.webp | Foto antiga do topo (reserva, não usada) |
| fabiola-sobre.webp | Seção Sobre: foto inteira num quadro simples, com a nota do Google por cima |
| fabiola-sobre-recorte.webp, fabiola-perfil.webp | Versões antigas da seção Sobre (reserva, não usadas) |
| resultado-corte-curto, bastidores-prancha, resultado-liso-brilho, resultado-vermelho, resultado-ondas-mechas | Cards de serviço (na ordem) |
| resultado-loiro-longo, resultado-cachos, resultado-loiro-ondas, resultado-corte-mechas, bastidores-escova, resultado-vermelho-liso, bastidores-finalizacao | Galeria de resultados |

Nenhuma foto ilustrativa resta no site.

Para trocar a foto da seção Sobre, basta salvar outra foto vertical como `fabiola-sobre.webp`. Para trocar a foto do topo, use uma imagem **com fundo transparente** (PNG ou WebP), com a pessoa enquadrada da cintura para cima e ocupando a largura toda. O efeito de profundidade (paralaxe no mouse, desligado para quem prefere menos movimento) está em `script.js`, no bloco "Fotos com profundidade". Ele vale para qualquer elemento com o atributo `data-depth`.
Para trocar uma foto, basta salvar o novo arquivo com o mesmo nome em `assets/img/`. Na galeria, os atributos `src` e `data-full` apontam para o mesmo arquivo.

**Tratamento de qualidade:** as fotos de cabelo e os recortes foram refeitos a partir dos originais em ~1000 px de largura (o dobro), com nitidez ajustada a cada foto e leve realce de contraste local. Ao trocar uma foto, prefira arquivos com pelo menos 1000 px de largura (fotos tiradas da câmera, não prints do Instagram).

## 3. Logo

Recriada em vetor a partir da placa do salão:

- `assets/logo.svg`: versão vertical completa (emblema + nome + "Espaço da Beleza"), para usar fora do site.
- `assets/logo-emblema.svg`: só o emblema (perfil com cabelos).
- `assets/favicon.svg`: ícone da aba do navegador.

No site, a logo fica embutida no HTML (símbolo `#logo-mark`) e muda de cor sozinha: vinho no cabeçalho e rosa claro no rodapé.

## 4. Depoimentos (avaliações do Google)

Selo "5,0 ★★★★★ · 51 avaliações no Google" acima do carrossel (atualize os números no `index.html`, classe `reviews-badge`, no cartão da seção Sobre, classe `about__rating`, e no bloco `aggregateRating` do `<head>`).

12 avaliações reais do Google em carrossel (3 por vez no computador, 2 no tablet, 1 no celular), com autoplay a cada 6 s que pausa com mouse, toque, foco ou fora da tela.
Os textos receberam só ajustes leves de pontuação e digitação. Para preservar as clientes, os nomes aparecem como primeiro nome + inicial do sobrenome.

Para adicionar uma avaliação, copie um bloco `<figure class="testimonial">` no `index.html` e troque texto, inicial (avatar) e nome. Os pontinhos se ajustam sozinhos.

## 5. Cores e fontes

Variáveis no início de `styles.css` (`--wine`, `--rose`, `--rose-light`, `--offwhite`). Fontes: Playfair Display + Montserrat (Google Fonts).

## 6. Efeitos avançados (experimental): GSAP, Motion e Three.js

Código em `fx.js`, bibliotecas copiadas em `assets/vendor/` (sem depender de CDN):

| Biblioteca | Arquivo | Uso no site |
|---|---|---|
| Three.js 0.187 | `three-lite.min.js` (só as partes usadas, ~129 KB gzip) | Fundo de "seda" animado no topo e no CTA final. Carrega depois da página abrir e pausa quando a seção sai da tela |
| GSAP 3.15 + ScrollTrigger + SplitText | `gsap.min.js`, `ScrollTrigger.min.js`, `SplitText.min.js` | Abertura do topo (título palavra por palavra, foto emergindo do arco), entradas ao rolar, títulos linha a linha, paralaxe na galeria, barra de progresso |
| Motion 14 | `motion-lite.min.js` | Botões magnéticos, mola ao clicar, inclinação 3D dos cards de serviço, entrada do botão de WhatsApp |

- **Comparar com/sem efeitos:** abra o site com `?fx=0` no fim do endereço.
- **Remover de vez:** apague as 4 linhas de `<script>` marcadas no fim do `index.html` (o site volta às animações simples automaticamente).
- Quem usa "reduzir movimento" no aparelho não recebe esses efeitos.
- Se as bibliotecas falharem ao carregar, o site volta sozinho às animações simples em até 3 s.
