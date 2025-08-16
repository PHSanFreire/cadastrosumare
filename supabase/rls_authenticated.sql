do $$ declare pol record; begin
  for pol in select schemaname, tablename, policyname from pg_policies where schemaname='public' loop
    execute format('drop policy if exists %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  end loop;
end $$;

alter table public.bairros enable row level security;
alter table public.ruas enable row level security;
alter table public.imoveis enable row level security;
alter table public.pessoas enable row level security;

create policy p_bairros_all on public.bairros for all to authenticated using (true) with check (true);
create policy p_ruas_all on public.ruas for all to authenticated using (true) with check (true);
create policy p_imoveis_all on public.imoveis for all to authenticated using (true) with check (true);
create policy p_pessoas_all on public.pessoas for all to authenticated using (true) with check (true);
