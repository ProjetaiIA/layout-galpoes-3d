# Layout 3D dos galpões

Ferramenta web (Three.js) para arrumar equipamentos nos 4 galpões.

- `public/index.html`: a ferramenta.
- `netlify/functions/layouts.mjs`: salva e abre layouts na nuvem (Netlify Blobs), em `/api/layouts`.
- Variável de ambiente obrigatória no Netlify: `SAVE_CODE` (código exigido para salvar ou apagar).
