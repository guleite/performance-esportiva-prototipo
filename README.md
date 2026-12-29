# Performance Esportiva: protótipos

- `matriculas/`: site de matrículas em condomínios. Condomínios, turmas, vagas e valores ficam em `matriculas/dados.js`.
- `condominios/`: landing page para síndicos e administradoras.
- `matriculas-v2/` e `condominios-v2/`: versão 2 das duas páginas, com novo desenho.
- `inicio-v2/`: página inicial da versão 2, que leva às duas páginas.
- `site/`: novo site das escolas, com o envio do formulário desligado.
- `index.html`: página de entrada com links para as duas versões.

HTML, CSS e JavaScript puros, sem etapa de build.

## Antes da versão final

- Condomínios, turmas, vagas e valores são exemplos. O pagamento é simulado e nenhum dado é enviado.
- Confirmar o número de WhatsApp (constante `WHATSAPP` no `dados.js` ou `app.js` de cada pasta).
- Autorização de imagem das crianças: confirmada pela agência em 29/12/2026.
- As páginas têm `noindex`. Remover quando o site for ao ar no domínio definitivo.

## Publicar

Rode `./marcar-versao.sh` antes de cada commit que mude a versão 2. Ele renova a marca `?v=` do CSS e do JS, para o navegador não usar arquivos antigos.
