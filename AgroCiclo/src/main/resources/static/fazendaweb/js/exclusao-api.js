document.addEventListener('DOMContentLoaded',()=>{
 const {api,feedback,listarTodas}=window.AgroCicloAPI,form=document.querySelector('#excluirCadastro');
 const tipo=form.elements.tipo,registro=form.elements.registro,button=form.querySelector('[type=submit]');
 const ids={cargos:'cargoId',funcionarios:'funcionarioId',pastagens:'pastagemId',talhoes:'talhaoId',fornecedores:'fornecedorId','estoque/itens':'itemEstoqueId',maquinas:'maquinaId'};
 let pending;
 async function load(){button.disabled=true;registro.replaceChildren(new Option('Selecione...',''));form.elements.confirmacao.checked=false;const path=tipo.value;if(!ids[path])return;try{const rows=await listarTodas('/api/'+path);if(tipo.value!==path)return;for(const r of rows)registro.add(new Option((r.nome||r.identificacao)+' (#'+r[ids[path]]+')',r[ids[path]]));if(!rows.length)registro.replaceChildren(new Option('Nenhum registro',''));button.disabled=!rows.length;}catch(e){feedback(form,e.message,true);}}
 tipo.addEventListener('change',load);registro.addEventListener('change',()=>form.elements.confirmacao.checked=false);
 form.addEventListener('submit',async e=>{e.preventDefault();if(button.disabled||!ids[tipo.value]||!registro.value)return;if(!confirm('Excluir '+registro.selectedOptions[0].textContent+'?'))return;button.disabled=true;const path='/api/'+tipo.value+'/deletar/'+registro.value;try{if(pending?.path!==path)pending={path,key:crypto.randomUUID()};const csrf=await api('/api/csrf');await api(path,{method:'DELETE',idempotencyKey:pending.key,headers:{[csrf.headerName]:csrf.token}});pending=null;feedback(form,'Cadastro excluído.');await load();}catch(error){feedback(form,error.message,true);button.disabled=false;}});
 button.disabled=true;
});
