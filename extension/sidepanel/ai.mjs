import {chatSnapshot} from './panel.mjs';
import {transcriptSnapshot} from './speech.mjs';
import {buildContext} from '../ai-context.mjs';
import {extractVideoId} from '../core.mjs';
const $=id=>document.getElementById(id),status=t=>{$('aiStatus').textContent=t;};
let connected=false,busy=false,controller=null,nativePort=null,nativeReady=false;
const nativeStatus=t=>{$('nativeStatus').textContent=t;};
function controls(){for(const id of ['aiConnect','aiStatusButton','aiDisconnect','aiPair','aiPreview','aiInput','aiConsent'])$(id).disabled=busy;$('aiPair').readOnly=nativeReady;$('nativeRetry').disabled=busy||!!nativePort;$('aiModel').disabled=busy||!connected||!$('aiModel').value;$('aiAnalyze').disabled=busy||!connected||!$('aiModel').value||!$('aiConsent').checked||!$('aiInput').value.trim();}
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
function startNative(){
 if(nativePort||busy)return;
 if(!chrome.runtime.connectNative){nativeStatus('Native Messaging indisponível. Use o conector manual.');return;}
 nativeStatus('Iniciando conector local...');
 let port,reported=false;
 try{port=chrome.runtime.connectNative('com.livepilot.ai');nativePort=port;}
 catch{nativeStatus('Não foi possível iniciar. Instale o host Windows ou use o modo manual.');controls();return;}
 controls();
 const timer=setTimeout(()=>{
  if(nativePort!==port||nativeReady)return;
  reported=true;nativeStatus('Tempo limite ao iniciar. Confira a instalação ou use o modo manual.');
  port.disconnect();nativePort=null;controls();
 },10000);
 port.onMessage.addListener(message=>{
  if(nativePort!==port)return;
  if(message?.type==='error'){
   reported=true;nativeStatus('Conector não iniciou. Confira se a porta 14557 está livre.');
   clearTimeout(timer);port.disconnect();nativePort=null;controls();return;
  }
  if(message?.type==='ready'&&typeof message.pair==='string'&&/^[A-Za-z0-9_-]{43}$/.test(message.pair)){
   clearTimeout(timer);nativeReady=true;connected=false;showModels([]);
   $('aiPair').value=message.pair;
   nativeStatus('Conector iniciado automaticamente e pareado.');
   status('Conector pronto. Continue with ChatGPT para autenticar.');
   controls();
  }
 });
 port.onDisconnect.addListener(()=>{
  const err=chrome.runtime.lastError?.message||'';
  clearTimeout(timer);
  if(nativePort!==port)return;
  nativePort=null;
  if(nativeReady){nativeReady=false;connected=false;controller?.abort();$('aiPair').value='';showModels([]);$('aiConsent').checked=false;status('Conector encerrado. Conecte novamente.');}
  if(!reported)nativeStatus(err.includes('not found')?'Host não instalado. Execute a instalação única ou use o modo manual.':'Conector encerrado ou bloqueado. Confira a instalação e as permissões.');
  controls();
 });
}
$('nativeRetry').addEventListener('click',startNative);
window.addEventListener('pagehide',()=>{controller?.abort();nativePort?.disconnect();});
controls();
startNative();
