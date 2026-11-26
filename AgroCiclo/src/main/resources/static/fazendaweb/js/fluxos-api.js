/* Fluxos dos módulos: contratos explícitos nos campos HTML, validação definitiva na API. */
(() => {
  'use strict';
  const {api, feedback, listarTodas} = window.AgroCicloAPI;
  const pending = new WeakMap();
  const cache = new Map();
  const list = path => { if (!cache.has(path)) cache.set(path, listarTodas(path)); return cache.get(path); };
  const label = key => key.replace(/^cod/, 'Código ').replace(/^dta/, 'Data ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, x=>x.toUpperCase());
  const localDate = () => {const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  function show(target, data) {
    target.replaceChildren(); target.style.overflowX='auto';
    const records = Array.isArray(data) ? data : data == null ? [] : [data];
    if (!records.length) {target.textContent='Nenhum registro encontrado.'; return;}
    const keys = [...new Set(records.flatMap(r=>Object.keys(r)))].filter(k=>k!=='codFazenda' && records.some(r=>r[k]!=null));
    const table=document.createElement('table'); table.style.cssText='width:100%;border-collapse:collapse;text-align:left;font-size:14px';
    const head=table.createTHead().insertRow();
    for(const key of keys){const th=document.createElement('th'); th.scope='col';th.textContent=label(key);th.style.padding='8px';head.append(th);}
    const body=table.createTBody();
    function display(v){if(v==null)return '—';if(typeof v==='boolean')return v?'Sim':'Não';if(Array.isArray(v))return v.map(display).join('; ');if(typeof v==='object')return Object.entries(v).map(([k,x])=>`${label(k)}: ${display(x)}`).join(' · ');return String(v);}
    for(const record of records){const row=body.insertRow();for(const k of keys){const cell=row.insertCell();cell.textContent=display(record[k]);cell.style.cssText='padding:8px;border-bottom:1px solid #e2e8f0';}}
    target.append(table);
  }
  async function options(select,session) {
    const previous=select.value;
    try {
      let rows=await list(select.dataset.ref);
      rows=rows.filter(r=>r.ativo!==false && r.ativa!==false);
      select.replaceChildren(new Option(rows.length?'Selecione...':'Nenhum registro: cadastre primeiro',''));
      for(const r of rows){const id=r[select.dataset.id]; if(id==null)continue;let name=r[select.dataset.label]||'Registro';if(select.dataset.id==='partidaEstoqueId')name+=` · item ${r.codItem} · saldo ${r.quantidadeAtual}`;if(select.dataset.id==='producaoColheitaId'||select.dataset.id==='producaoPecuariaId')name+=` · ${r.dtaOperacao} · ${r.quantidade} ${r.unidade} · origem ${r.codSafra||r.codLote}`;if(select.dataset.id==='maquinaId')name+=` · ${r.unidadeMedidor||'medidor não informado'}`;select.add(new Option(`${name} (#${id})`,id));}
      if([...select.options].some(o=>o.value===previous))select.value=previous;
      select.setCustomValidity('');
    } catch(e){select.replaceChildren(new Option('Consulta indisponível: '+e.message,''));if(select.required)select.setCustomValidity('Não foi possível carregar as opções obrigatórias.');}
  }
  async function refresh(session){cache.clear();await Promise.all([...document.querySelectorAll('[data-ref]')].map(s=>options(s,session))); await Promise.all([...document.querySelectorAll('[data-historico]')].map(async t=>{try{show(t,await list(t.dataset.historico));}catch(e){t.textContent=e.message;}}));}
  function values(container){const result={};for(const el of container.querySelectorAll('input[name],select[name],textarea[name]')){if(el.disabled)continue;const v=el.value;result[el.name]=v===''?null:el.dataset.type==='boolean'?v==='true':el.type==='number'||el.dataset.ref?Number(v):v;}return result;}
  function dates(root){for(const el of root.querySelectorAll('[data-past]'))el.max=localDate();for(const el of root.querySelectorAll('[data-future]'))el.min=localDate();}
  function initForm(form,session){
    dates(form);const button=form.querySelector('[type=submit]');button.disabled=false;
    if(form.dataset.compra){const group=form.querySelector('[data-itens]');const template=group.querySelector('[data-item]').cloneNode(true);form.querySelector('[data-adicionar]').addEventListener('click',async()=>{const row=template.cloneNode(true);group.append(row);dates(row);await Promise.all([...row.querySelectorAll('[data-ref]')].map(s=>options(s,session)));});group.addEventListener('click',e=>{if(e.target.matches('[data-remover]')&&group.querySelectorAll('[data-item]').length>1)e.target.closest('[data-item]').remove();});}
    form.addEventListener('submit',async event=>{
      event.preventDefault();if(button.disabled)return;button.disabled=true;
      try{
        const payload=values(form);let path=form.dataset.operacao;const method=form.dataset.method;
        path=path.replace(/\{(\w+)\}/g,(_,k)=>{const v=payload[k];if(!v)throw new Error('Selecione o registro.');delete payload[k];return encodeURIComponent(v);});
        if(form.dataset.compra){const items=[...form.querySelectorAll('[data-item]')].map(values);for(const k of Object.keys(items[0]))delete payload[k];payload.itens=items;}
        if(method==='GET'){const params=new URLSearchParams(Object.entries(payload).filter(([,v])=>v!==null));const result=params.size?await api(path+'?'+params):await listarTodas(path);show(form.querySelector('[data-resultado]'),result);feedback(form,'Consulta concluída.');return;}
        if(form.dataset.venda && String(payload.categoria).toUpperCase()==='VENDA'){
          payload.categoria='VENDA';const preview=await api('/api/lancamentos/dados-venda?'+new URLSearchParams(Object.entries({codProducaoColheita:payload.codProducaoColheita,codProducaoPecuaria:payload.codProducaoPecuaria,dtaOperacao:payload.dtaOperacao}).filter(([,v])=>v!=null)));if(!window.confirm('Produto: '+preview.produto+'\n'+preview.aviso+'\nConfirma registrar receita pendente?')){feedback(form,'Operação cancelada; nada foi gravado.');return;}payload.avisoConfirmado=preview.aviso;}
        const body=JSON.stringify(payload), signature=method+path+body;
        if(pending.get(form)?.signature!==signature)pending.set(form,{signature,key:crypto.randomUUID()});
        const csrf=await api('/api/csrf');const result=await api(path,{method,body,idempotencyKey:pending.get(form).key,headers:{[csrf.headerName]:csrf.token}});
        pending.delete(form);show(form.querySelector('[data-resultado]'),result);form.reset();feedback(form,'Operação confirmada pelo servidor.');await refresh(session);
      }catch(e){feedback(form,e.message,true);}finally{button.disabled=false;}
    });
  }
  document.addEventListener('DOMContentLoaded',async()=>{const forms=[...document.querySelectorAll('form[data-operacao]')];forms.forEach(f=>f.querySelector('[type=submit]').disabled=true);try{const session=await api('/api/sessao');if(session.primeiraFazendaPendente){location.assign('/fazendaweb/cadastroGerais/cadastrarPropriedade.html');return;}await refresh(session);forms.forEach(f=>initForm(f,session));}catch(e){forms.forEach(f=>feedback(f,e.message,true));}});
})();
