# Checklist de deploy

## Headers de segurança (decisão M3)

Os headers ficam declarados nos **três** arquivos — `vercel.json`, `netlify.toml` e `public/_headers` — gerados
por `npm run headers:write` a partir de `src/config/security.ts`. O build (`postbuild`) e o teste
`tests/e2e/security-headers.spec.ts` garantem que os três são idênticos.

Risco: na Netlify, `netlify.toml` e `_headers` são **ambos** aplicados. Se divergirem ou se a plataforma
concatenar valores, um header pode sair duplicado (ex.: duas CSPs = a interseção das duas, que pode quebrar o site).

### Passo obrigatório no deploy preview da Netlify

1. Abra o deploy preview do PR na Netlify e copie a URL.
2. Rode (troque a URL):

   ```bash
   curl -sI https://<deploy-preview>.netlify.app/ | sort
   curl -sI https://<deploy-preview>.netlify.app/en/ | sort
   ```

3. Confira que **cada header aparece exatamente 1 vez**:
   `content-security-policy`, `strict-transport-security`, `x-content-type-options`, `referrer-policy`,
   `x-frame-options`, `cross-origin-opener-policy`, `cross-origin-resource-policy`, `permissions-policy`.
   Atalho para achar duplicados:

   ```bash
   curl -sI https://<deploy-preview>.netlify.app/ | cut -d: -f1 | tr 'A-Z' 'a-z' | sort | uniq -d
   ```

   A saída deve ser vazia.
4. Confira que não existe `content-security-policy-report-only` (a CSP é enforce).
5. Repita para um arquivo de `/fonts/` e para `/ads.txt` e confira `cache-control` / `content-type` também 1 vez.

Se algum header vier duplicado, **não** publique: avise o security-auditor e o Maestro.

### Vercel

Mesmo `curl -sI` no preview da Vercel (só `vercel.json` vale lá); mesmo critério de 1 ocorrência por header.
