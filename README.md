# Cadastro de Pessoas — Supabase (com Login)

Projeto completo com:
- Supabase (Postgres) + Auth
- Tabelas: Bairros, Ruas, Imóveis, Pessoas
- Frontend HTML + Tailwind + JavaScript (sem build)
- RLS modo DEV (anon) e RLS modo PROD (authenticated)

## Como usar
1) Rode `supabase/schema.sql` no SQL Editor do Supabase.
2) (opcional) Rode `supabase/seed.sql` para dados de exemplo.
3) Preencha `web/js/supabaseClient.js` com `SUPABASE_URL` e `SUPABASE_ANON_KEY` do seu projeto.
4) Para exigir login, rode `supabase/rls_authenticated.sql` após configurar Auth.
5) Abra `web/login.html` para entrar e use as páginas: `index.html`, `pessoas.html`, `imoveis.html`, `localidades.html`.

## Deploy rápido
- Netlify/Vercel: arraste a pasta `web/`.
- Ajuste em Supabase → Auth → URL Configuration → Site URL para a URL do seu app.
