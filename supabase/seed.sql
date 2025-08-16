insert into public.bairros (nome) values
  ('Centro'),
  ('Sumaré'),
  ('Porto Feliz')
on conflict (nome) do nothing;

with b as (select id, nome from public.bairros)
insert into public.ruas (nome, bairro_id) values
  ('Rua da Igreja', (select id from b where nome='Centro')),
  ('Avenida Principal', (select id from b where nome='Centro')),
  ('Rua do Campo', (select id from b where nome='Sumaré')),
  ('Rua da Escola', (select id from b where nome='Porto Feliz'))
on conflict do nothing;

with r as (select id, nome from public.ruas)
insert into public.imoveis (tipo, numero, complemento, rua_id) values
  ('Residência', '100', 'Casa A', (select id from r where nome='Rua da Igreja')),
  ('Residência', '200', null, (select id from r where nome='Rua do Campo')),
  ('Ponto Comercial', '15', 'Loja 1', (select id from r where nome='Avenida Principal'))
on conflict do nothing;

with i as (select id, numero from public.imoveis)
insert into public.pessoas (primeiro_nome, sobrenome, sexo, data_nascimento, residente_imovel_id) values
  ('Paulo','Freire','Masculino','1994-01-10',(select id from i where numero='100')),
  ('Evelin','Souza','Feminino','1995-05-12',(select id from i where numero='200')),
  ('Washington','Freire','Masculino','1992-03-22',(select id from i where numero='15'));
