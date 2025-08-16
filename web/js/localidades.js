import { qs, el, toast } from './ui.js';

async function carregarBairros(selectEl) {
  const { data, error } = await supabase.from('bairros').select('*').order('nome');
  if (error) { console.error(error); toast('Erro ao listar bairros'); return; }
  if (selectEl) {
    selectEl.innerHTML = '<option value="">Selecione um Bairro/Povoado</option>';
    data.forEach(b => selectEl.append(new Option(b.nome, b.id)));
  }
  const tbody = qs('#tbl-bairros tbody');
  tbody.innerHTML = '';
  data.forEach(b => {
    const tr = el('tr', {}, [
      el('td', {}, [b.nome]),
      el('td', {}, [
        el('button', { class: 'px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded mr-2', onclick: () => editarBairro(b) }, ['Editar']),
        el('button', { class: 'px-2 py-1 bg-red-700 hover:bg-red-600 rounded', onclick: () => apagarBairro(b.id) }, ['Excluir'])
      ])
    ]);
    tbody.append(tr);
  });
}

async function editarBairro(bairro) {
  const novo = prompt('Novo nome do bairro/povoado:', bairro.nome);
  if (!novo) return;
  const { error } = await supabase.from('bairros').update({ nome: novo }).eq('id', bairro.id);
  if (error) { console.error(error); toast('Falha ao editar'); return; }
  toast('Bairro atualizado');
  carregarBairros(qs('#rua-bairro'));
}

async function apagarBairro(id) {
  if (!confirm('Excluir este bairro? Ruas vinculadas também serão removidas.')) return;
  const { error } = await supabase.from('bairros').delete().eq('id', id);
  if (error) { console.error(error); toast('Falha ao excluir'); return; }
  toast('Bairro excluído');
  carregarBairros(qs('#rua-bairro'));
}

async function carregarRuas() {
  const { data: bairros, error: e1 } = await supabase.from('bairros').select('id,nome');
  if (e1) { console.error(e1); toast('Erro ao buscar bairros'); return; }
  const mapBairros = Object.fromEntries(bairros.map(b => [b.id, b.nome]));

  const { data, error } = await supabase.from('ruas').select('*').order('nome');
  if (error) { console.error(error); toast('Erro ao listar ruas'); return; }
  const tbody = qs('#tbl-ruas tbody');
  tbody.innerHTML = '';
  data.forEach(r => {
    const tr = el('tr', {}, [
      el('td', {}, [mapBairros[r.bairro_id] || '—']),
      el('td', {}, [r.nome]),
      el('td', {}, [
        el('button', { class: 'px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded mr-2', onclick: () => editarRua(r) }, ['Editar']),
        el('button', { class: 'px-2 py-1 bg-red-700 hover:bg-red-600 rounded', onclick: () => apagarRua(r.id) }, ['Excluir'])
      ])
    ]);
    tbody.append(tr);
  });
}

async function editarRua(rua) {
  const novo = prompt('Novo nome da rua:', rua.nome);
  if (!novo) return;
  const { error } = await supabase.from('ruas').update({ nome: novo }).eq('id', rua.id);
  if (error) { console.error(error); toast('Falha ao editar rua'); return; }
  toast('Rua atualizada');
  await carregarRuas();
}

async function apagarRua(id) {
  if (!confirm('Excluir esta rua? Imóveis vinculados também serão removidos.')) return;
  const { error } = await supabase.from('ruas').delete().eq('id', id);
  if (error) { console.error(error); toast('Falha ao excluir rua'); return; }
  toast('Rua excluída');
  await carregarRuas();
}

qs('#form-bairro').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome = qs('#bairro-nome').value.trim();
  if (!nome) return;
  const { error } = await supabase.from('bairros').insert({ nome });
  if (error) { console.error(error); toast('Erro ao salvar'); return; }
  (e.target).reset();
  toast('Bairro salvo');
  carregarBairros(qs('#rua-bairro'));
});

qs('#form-rua').addEventListener('submit', async (e) => {
  e.preventDefault();
  const bairro_id = qs('#rua-bairro').value;
  const nome = qs('#rua-nome').value.trim();
  if (!bairro_id || !nome) return;
  const { error } = await supabase.from('ruas').insert({ nome, bairro_id });
  if (error) { console.error(error); toast('Erro ao salvar'); return; }
  (e.target).reset();
  toast('Rua salva');
  carregarRuas();
});

carregarBairros(qs('#rua-bairro'));
carregarRuas();
