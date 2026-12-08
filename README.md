# Layout 3D dos galpões

Ferramenta web (Three.js) para arrumar equipamentos nos 4 galpões.

- `public/index.html`: a ferramenta.
- `netlify/functions/layouts.mjs`: salva e abre layouts na nuvem (Netlify Blobs), em `/api/layouts`.
- Opcional: a variável `SAVE_CODE` no Netlify passa a exigir um código para salvar ou apagar. Sem ela, qualquer pessoa com o link salva.
