import { qs, el, toast } from './ui.js';

async function carregarBairrosERuas() {
  const { data: bairros, error: e1 } = await supabase.from('bairros').select('id,nome').order('nome');
  if (e1) { console.error(e1); toast('Erro ao buscar bairros'); return; }
  const selBairro = qs('#imovel-bairro');
  selBairro.innerHTML = '<option value="">Selecione o Bairro/Povoado</option>';
  bairros.forEach(b => selBairro.append(new Option(b.nome, b.id)));
  selBairro.addEventListener('change', async () => { await preencherRuas(selBairro.value); });
  if (bairros[0]) preencherRuas(bairros[0].id);
}

async function preencherRuas(bairro_id) {
  const selRua = qs('#imovel-rua');
  selRua.innerHTML = '<option value="">Selecione a Rua</option>';
  if (!bairro_id) return;
  const { data: ruas, error } = await supabase.from('ruas').select('id,nome').eq('bairro_id', bairro_id).order('nome');
  if (error) { console.error(error); toast('Erro ao listar ruas'); return; }
  ruas.forEach(r => selRua.append(new Option(r.nome, r.id)));
}

async function listarImoveis() {
  const { data: ruas } = await supabase.from('ruas').select('id, nome, bairro_id');
  const { data: bairros } = await supabase.from('bairros').select('id, nome');
  const mapRua = Object.fromEntries((ruas || []).map(r => [r.id, r]));
  const mapBairro = Object.fromEntries((bairros || []).map(b => [b.id, b.nome]));

  const { data, error } = await supabase.from('imoveis').select('*').order('tipo');
  if (error) { console.error(error); toast('Erro ao listar imóveis'); return; }
  const tbody = qs('#tbl-imoveis tbody');
  tbody.innerHTML = '';
  (data || []).forEach(i => {
    const r = mapRua[i.rua_id];
    const bairroNome = r ? mapBairro[r.bairro_id] : '—';
    const endereco = r ? `${r.nome}, Nº ${i.numero || 's/n'} — ${bairroNome}` : '—';
    const tr = el('tr', {}, [
      el('td', {}, [i.tipo]),
      el('td', {}, [endereco]),
      el('td', {}, [
        el('button', { class: 'px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded mr-2', onclick: () => editarImovel(i) }, ['Editar']),
        el('button', { class: 'px-2 py-1 bg-red-700 hover:bg-red-600 rounded', onclick: () => apagarImovel(i.id) }, ['Excluir'])
      ])
    ]);
    tbody.append(tr);
  });
}

async function editarImovel(imovel) {
  const novoNumero = prompt('Novo número (vazio mantém):', imovel.numero || '');
  const novoCompl = prompt('Novo complemento (vazio mantém):', imovel.complemento || '');
  const payload = {};
  if (novoNumero !== null) payload.numero = novoNumero;
  if (novoCompl !== null) payload.complemento = novoCompl;
  if (Object.keys(payload).length === 0) return;
  const { error } = await supabase.from('imoveis').update(payload).eq('id', imovel.id);
  if (error) { console.error(error); toast('Falha ao editar'); return; }
  toast('Imóvel atualizado');
  listarImoveis();
}

async function apagarImovel(id) {
  if (!confirm('Excluir este imóvel? Pessoas residentes ficarão sem vínculo.')) return;
  const { error } = await supabase.from('imoveis').delete().eq('id', id);
  if (error) { console.error(error); toast('Falha ao excluir'); return; }
  toast('Imóvel excluído');
  listarImoveis();
}

qs('#form-imovel').addEventListener('submit', async (e) => {
  e.preventDefault();
  const tipo = qs('#imovel-tipo').value;
  const numero = qs('#imovel-numero').value || null;
  const complemento = qs('#imovel-complemento').value || null;
  const bairro_id = qs('#imovel-bairro').value;
  const rua_id = qs('#imovel-rua').value;
  if (!tipo || !bairro_id || !rua_id) { toast('Preencha os campos obrigatórios'); return; }
  const { error } = await supabase.from('imoveis').insert({ tipo, numero, complemento, rua_id });
  if (error) { console.error(error); toast('Erro ao salvar imóvel'); return; }
  (e.target).reset();
  toast('Imóvel salvo');
  listarImoveis();
});

carregarBairrosERuas();
listarImoveis();
