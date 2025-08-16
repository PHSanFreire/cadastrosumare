create extension if not exists "pgcrypto";

do $$ begin
  create type public.sexo_type as enum ('Masculino','Feminino','Outro','Prefiro não dizer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.imovel_tipo as enum ('Residência','Ponto Comercial','Terreno Baldio','Público','Outro');
exception when duplicate_object then null; end $$;

create table if not exists public.bairros (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique
);

create table if not exists public.ruas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  bairro_id uuid not null references public.bairros(id) on delete cascade,
  unique (bairro_id, nome)
);

create table if not exists public.imoveis (
  id uuid primary key default gen_random_uuid(),
  tipo public.imovel_tipo not null,
  numero text,
  complemento text,
  rua_id uuid not null references public.ruas(id) on delete cascade
);

create table if not exists public.pessoas (
  id uuid primary key default gen_random_uuid(),
  primeiro_nome text not null,
  sobrenome text not null,
  nome_social text,
  data_nascimento date,
  sexo public.sexo_type,
  mae_id uuid references public.pessoas(id) on delete set null,
  pai_id uuid references public.pessoas(id) on delete set null,
  residente_imovel_id uuid references public.imoveis(id) on delete set null
);

create index if not exists idx_ruas_bairro on public.ruas(bairro_id);
create index if not exists idx_imoveis_rua on public.imoveis(rua_id);
create index if not exists idx_pessoas_mae on public.pessoas(mae_id);
create index if not exists idx_pessoas_pai on public.pessoas(pai_id);
create index if not exists idx_pessoas_imovel on public.pessoas(residente_imovel_id);

create or replace view public.pessoas_vw as
select p.*, (p.primeiro_nome || ' ' || p.sobrenome) as nome_completo
from public.pessoas p;

-- DEV: RLS aberto para anon (execute só no começo, depois substitua pelas policies autenticadas)
alter table public.bairros enable row level security;
alter table public.ruas enable row level security;
alter table public.imoveis enable row level security;
alter table public.pessoas enable row level security;

do $$ begin execute 'create policy anon_select_bairros on public.bairros for select to anon using (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_insert_bairros on public.bairros for insert to anon with check (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_update_bairros on public.bairros for update to anon using (true) with check (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_delete_bairros on public.bairros for delete to anon using (true)'; exception when duplicate_object then null; end $$;

do $$ begin execute 'create policy anon_select_ruas on public.ruas for select to anon using (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_insert_ruas on public.ruas for insert to anon with check (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_update_ruas on public.ruas for update to anon using (true) with check (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_delete_ruas on public.ruas for delete to anon using (true)'; exception when duplicate_object then null; end $$;

do $$ begin execute 'create policy anon_select_imoveis on public.imoveis for select to anon using (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_insert_imoveis on public.imoveis for insert to anon with check (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_update_imoveis on public.imoveis for update to anon using (true) with check (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_delete_imoveis on public.imoveis for delete to anon using (true)'; exception when duplicate_object then null; end $$;

do $$ begin execute 'create policy anon_select_pessoas on public.pessoas for select to anon using (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_insert_pessoas on public.pessoas for insert to anon with check (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_update_pessoas on public.pessoas for update to anon using (true) with check (true)'; exception when duplicate_object then null; end $$;
do $$ begin execute 'create policy anon_delete_pessoas on public.pessoas for delete to anon using (true)'; exception when duplicate_object then null; end $$;

grant usage on schema public to anon;
grant all on all tables in schema public to anon;
grant all on all sequences in schema public to anon;
