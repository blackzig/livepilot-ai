import {chatSnapshot} from './panel.mjs';
import {transcriptSnapshot} from './speech.mjs';
import {buildContext} from '../ai-context.mjs';
import {extractVideoId} from '../core.mjs';
const $=id=>document.getElementById(id),status=t=>{$('aiStatus').textContent=t;};
let connected=false,busy=false,controller=null;
function controls(){for(const id of ['aiConnect','aiStatusButton','aiDisconnect','aiPair','aiPreview','aiInput','aiConsent'])$(id).disabled=busy;$('aiModel').disabled=busy||!connected||!$('aiModel').value;$('aiAnalyze').disabled=busy||!connected||!$('aiModel').value||!$('aiConsent').checked||!$('aiInput').value.trim();}
async function call(path,data={}){
 const pair=$('aiPair').value.trim();if(!pair)throw Error('Informe o código de pareamento do terminal.');
 const res=await fetch('http://127.0.0.1:14557/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-LivePilot-Pair':pair},body:JSON.stringify(data),credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(125000)])});
 const result=await res.json();if(!res.ok)throw Error(result.error||'Conector indisponível.');return result;
}
async function run(task){if(busy)return;busy=true;controller=new AbortController();controls();try{await task();}catch(e){status(e instanceof Error&&e.name!=='TypeError'?e.message:'Não foi possível acessar o conector. Confira o terminal e o código.');}finally{busy=false;controller=null;controls();}}
function showModels(models){$('aiModel').replaceChildren();for(const m of models){const o=document.createElement('option');o.value=m.slug;o.textContent=m.name;$('aiModel').append(o);}}
$('aiConnect').addEventListener('click',()=>run(async()=>{const r=await call('connect');const u=new URL(r.url);if(u.origin!=='https://auth.openai.com'||u.pathname!=='/api/accounts/authorize')throw Error('Endereço de autenticação inválido.');await chrome.tabs.create({url:u.href});status('Conclua a autorização na nova aba e clique em Atualizar conexão.');}));
$('aiStatusButton').addEventListener('click',()=>run(async()=>{connected=false;showModels([]);const r=await call('status');if(!r.connected){status('Não conectado.');return;}const list=await call('models');showModels(list.models);connected=true;status('Usando plano ChatGPT · '+(r.account||r.profile)+' · '+list.models.length+' modelos.');}));
$('aiDisconnect').addEventListener('click',()=>run(async()=>{const r=await call('disconnect');connected=false;showModels([]);$('aiConsent').checked=false;$('aiOutput').textContent='';status(r.revoked?'Desconectado.':'Desconectado localmente. Revise o acesso nas configurações do ChatGPT.');}));
$('aiPair').addEventListener('input',()=>{connected=false;showModels([]);controls();});
$('aiPreview').addEventListener('click',()=>{
 const id=extractVideoId($('liveUrl').value),chat=chatSnapshot(),speech=transcriptSnapshot();
 if(!id){status('Informe o vídeo atual.');return;}
 const rows=chat.videoId===id?chat.rows:[],segments=speech.videoId===id?speech.segments:[];
 if(!rows.length&&!segments.length){status('Nenhum contexto disponível para este vídeo.');return;}
 $('aiInput').value=buildContext({videoId:id,alias:$('alias').value,chat:rows,transcript:segments});
 $('aiConsent').checked=false;status('Revise o contexto; nomes dos autores não são incluídos por padrão.');controls();
});
$('aiInput').addEventListener('input',()=>{$('aiConsent').checked=false;controls();});
$('aiConsent').addEventListener('change',controls);
$('aiModel').addEventListener('change',controls);
$('aiAnalyze').addEventListener('click',()=>run(async()=>{
 if(!connected||!$('aiConsent').checked)return;
 $('aiConsent').checked=false;$('aiOutput').textContent='';status('Analisando texto com seu plano ChatGPT...');
 const r=await call('analyze',{model:$('aiModel').value,context:$('aiInput').value});
 $('aiOutput').textContent=r.text;status('Sugestões prontas para revisão. Nada foi publicado.');
}));
window.addEventListener('pagehide',()=>controller?.abort());
controls();
