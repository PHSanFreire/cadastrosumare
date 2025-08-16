import { qs, el, toast, fmtDate } from './ui.js';

let cachePessoas = [];
let cacheImoveis = [];
let cacheRuas = [];
let cacheBairros = [];

async function carregarCaches() {
  const [p1, p2, p3, p4] = await Promise.all([
    supabase.from('pessoas').select('id, primeiro_nome, sobrenome').order('primeiro_nome'),
    supabase.from('imoveis').select('id, tipo, numero, rua_id'),
    supabase.from('ruas').select('id, nome, bairro_id'),
    supabase.from('bairros').select('id, nome')
  ]);
  cachePessoas = p1.data || [];
  cacheImoveis = p2.data || [];
  cacheRuas = p3.data || [];
  cacheBairros = p4.data || [];

  preencherSelectsRelacionados();
}

function nomePessoaById(id) {
  const p = cachePessoas.find(x => x.id === id);
  return p ? `${p.primeiro_nome} ${p.sobrenome}` : '';
}

function labelImovelById(id) {
  const i = cacheImoveis.find(x => x.id === id);
  if (!i) return '';
  const r = cacheRuas.find(x => x.id === i.rua_id);
  const b = r ? cacheBairros.find(x => x.id === r.bairro_id) : null;
  const rua = r ? r.nome : '—';
  const bairro = b ? b.nome : '—';
  return `${i.tipo} — ${rua}, Nº ${i.numero || 's/n'} — ${bairro}`;
}

function preencherSelectsRelacionados() {
  const selRes = qs('#p-residencia');
  selRes.innerHTML = '<option value="">Residente em (opcional)</option>';
  cacheImoveis.forEach(i => selRes.append(new Option(labelImovelById(i.id), i.id)));

  const selMae = qs('#p-mae');
  const selPai = qs('#p-pai');
  selMae.innerHTML = '<option value="">Mãe (opcional)</option>';
  selPai.innerHTML = '<option value="">Pai (opcional)</option>';
  cachePessoas.forEach(p => {
    const name = `${p.primeiro_nome} ${p.sobrenome}`;
    selMae.append(new Option(name, p.id));
    selPai.append(new Option(name, p.id));
  });
}

async function salvarPessoa(e) {
  e.preventDefault();
  const payload = {
    primeiro_nome: qs('#p-primeiro-nome').value.trim(),
    sobrenome: qs('#p-sobrenome').value.trim(),
    nome_social: qs('#p-nome-social').value.trim() || null,
    data_nascimento: qs('#p-data-nascimento').value || null,
    sexo: qs('#p-sexo').value || null,
    mae_id: qs('#p-mae').value || null,
    pai_id: qs('#p-pai').value || null,
    residente_imovel_id: qs('#p-residencia').value || null
  };
  if (!payload.primeiro_nome || !payload.sobrenome) {
    toast('Informe nome e sobrenome'); return;
  }
  const { error } = await supabase.from('pessoas').insert(payload);
  if (error) { console.error(error); toast('Erro ao salvar pessoa'); return; }
  (e.target).reset();
  toast('Pessoa salva');
  await carregarCaches();
  await listarPessoas();
}

async function listarPessoas() {
  const { data, error } = await supabase
    .from('pessoas')
    .select('id, primeiro_nome, sobrenome, nome_social, sexo, data_nascimento, mae_id, pai_id, residente_imovel_id')
    .order('primeiro_nome');
  if (error) { console.error(error); toast('Erro ao listar pessoas'); return; }

  const filtro = qs('#busca').value?.toLowerCase() || '';
  const tbody = qs('#tbl-pessoas tbody');
  tbody.innerHTML = '';
  (data || [])
    .filter(p => {
      const nome = `${p.primeiro_nome} ${p.sobrenome}`.toLowerCase();
      return !filtro || nome.includes(filtro);
    })
    .forEach(p => {
      const nome = `${p.primeiro_nome} ${p.sobrenome}`;
      const tdMae = nomePessoaById(p.mae_id);
      const tdPai = nomePessoaById(p.pai_id);
      const tdRes = labelImovelById(p.residente_imovel_id);
      const tr = el('tr', {}, [
        el('td', {}, [p.nome_social ? `${nome} (${p.nome_social})` : nome]),
        el('td', {}, [p.sexo || '—']),
        el('td', {}, [fmtDate(p.data_nascimento)]),
        el('td', {}, [tdMae || '—']),
        el('td', {}, [tdPai || '—']),
        el('td', {}, [tdRes || '—']),
        el('td', {}, [
          el('button', { class: 'px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded mr-2', onclick: () => editarPessoa(p) }, ['Editar']),
          el('button', { class: 'px-2 py-1 bg-red-700 hover:bg-red-600 rounded', onclick: () => apagarPessoa(p.id) }, ['Excluir'])
        ])
      ]);
      tbody.append(tr);
    });
}

async function editarPessoa(p) {
  const novoNome = prompt('Primeiro Nome:', p.primeiro_nome);
  if (novoNome === null) return;
  const novoSobrenome = prompt('Sobrenome:', p.sobrenome);
  if (novoSobrenome === null) return;
  const { error } = await supabase.from('pessoas').update({ primeiro_nome: novoNome, sobrenome: novoSobrenome }).eq('id', p.id);
  if (error) { console.error(error); toast('Falha ao editar pessoa'); return; }
  toast('Pessoa atualizada');
  await carregarCaches();
  await listarPessoas();
}

async function apagarPessoa(id) {
  if (!confirm('Excluir esta pessoa?')) return;
  const { error } = await supabase.from('pessoas').delete().eq('id', id);
  if (error) { console.error(error); toast('Falha ao excluir pessoa'); return; }
  toast('Pessoa excluída');
  await carregarCaches();
  await listarPessoas();
}

qs('#form-pessoa').addEventListener('submit', salvarPessoa);
qs('#busca').addEventListener('input', listarPessoas);
await carregarCaches();
await listarPessoas();
