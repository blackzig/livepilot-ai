import {chatSnapshot} from './panel.mjs';
import {transcriptSnapshot} from './speech.mjs';
import {contextForVideo} from '../ai-context.mjs';
import {normalizeSettings,parseSuggestions,mergeSuggestions,MAX_AUTO_REQUESTS,MAX_AUTO_MS} from '../analysis-config.mjs';
import {extractVideoId} from '../core.mjs';
const $=id=>document.getElementById(id),status=t=>{$('aiStatus').textContent=t;};
let connected=false,busy=false,controller=null,nativePort=null,nativeReady=false,auto=null,autoTimer=null,loginTimer=null,loginTab=null,history=[],preferredModel='',lastAnalysis=0,operation='';
const nativeStatus=t=>{$('nativeStatus').textContent=t;};
const autoStatus=t=>{$('aiAutoStatus').textContent=t;};
const configIds=['aiPersonality','aiInterval','aiUseTranscript','aiUseChat','aiQuestions','aiObservations','aiMentions'];
const flags={transcript:'aiUseTranscript',chat:'aiUseChat',questions:'aiQuestions',observations:'aiObservations',mentions:'aiMentions'};
function settings(){
 const s={personality:$('aiPersonality').value,interval:Number($('aiInterval').value)};
 for(const [key,id] of Object.entries(flags))s[key]=$(id).checked;
 return normalizeSettings(s);
}
function applySettings(s){s=normalizeSettings(s);$('aiPersonality').value=s.personality;$('aiInterval').value=String(s.interval);for(const [k,id] of Object.entries(flags))$(id).checked=s[k];}
function remember(){chrome.storage.local.set({aiSettings:settings(),aiPreferredModel:preferredModel}).catch(()=>{});}
function controls(){
 const locked=busy||!!auto;
 for(const id of ['aiConnect','aiStatusButton','aiDisconnect','aiPair','aiPreview','aiInput','aiConsent',...configIds])$(id).disabled=locked;
 $('aiPair').readOnly=nativeReady;
 $('nativeRetry').disabled=locked||!!nativePort;
 $('aiModel').disabled=locked||!connected||!$('aiModel').value;
 $('aiAnalyze').disabled=locked||!connected||!$('aiModel').value||!$('aiConsent').checked||!$('aiInput').value.trim();
 $('aiAutoConsent').disabled=locked;
 $('aiAutoStart').disabled=locked||!connected||!$('aiModel').value||!$('aiAutoConsent').checked;
 $('aiAutoStop').disabled=!auto;
}
async function call(path,data={}){
 const pair=$('aiPair').value.trim();if(!pair)throw Error('Informe o código de pareamento do terminal.');
 const res=await fetch('http://127.0.0.1:14557/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-LivePilot-Pair':pair},body:JSON.stringify(data),credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(125000)])});
 const result=await res.json();if(!res.ok)throw Error(result.error||'Conector indisponível.');return result;
}
async function run(task,{kind='manual',onError=null}={}){
 if(busy)return false;
 busy=true;operation=kind;controller=new AbortController();controls();
 try{await task();return true;}catch(e){
  const message=e instanceof Error&&e.name!=='TypeError'?e.message:'Não foi possível acessar o conector. Confira o terminal e o código.';
  if(onError)onError(message);else status(message);
  return false;
 }finally{busy=false;operation='';controller=null;controls();}
}
function showModels(models){
 const old=$('aiModel').value;$('aiModel').replaceChildren();
 for(const m of models){const o=document.createElement('option');o.value=m.slug;o.textContent=m.name;$('aiModel').append(o);}
 const selection=[preferredModel,old].find(v=>models.some(m=>m.slug===v));if(selection)$('aiModel').value=selection;
}
function stopLogin(){clearTimeout(loginTimer);loginTimer=null;loginTab=null;}
async function refreshConnection(){
 const r=await call('status');if(!r.connected){connected=false;showModels([]);return false;}
 const list=await call('models');showModels(list.models);connected=true;status('Usando plano ChatGPT · '+(r.account||r.profile)+' · '+list.models.length+' modelos.');return true;
}
function pollLogin(tabId){
 stopLogin();loginTab=tabId;const until=Date.now()+300000;
 async function tick(){
  if(loginTab!==tabId)return;
  if(Date.now()>=until){stopLogin();status('Tempo de acompanhamento do login encerrado. Clique em Atualizar conexão.');return;}
  if(!busy&&!auto){
   let ok=false;
   await run(async()=>{const r=await call('status');if(r.connected)ok=await refreshConnection();},{kind:'login',onError:()=>{}});
   if(loginTab!==tabId)return;
   if(ok){
    stopLogin();
    try{const tab=await chrome.tabs.get(tabId);const url=new URL(tab.url||'about:blank');if(url.origin==='http://127.0.0.1:14557'&&url.pathname==='/auth/callback')await chrome.tabs.remove(tabId);}catch{}
    return;
   }
  }
  loginTimer=setTimeout(tick,3000);
 }
 loginTimer=setTimeout(tick,3000);
}
$('aiConnect').addEventListener('click',()=>run(async()=>{
 const r=await call('connect');const u=new URL(r.url);if(u.origin!=='https://auth.openai.com'||u.pathname!=='/api/accounts/authorize')throw Error('Endereço de autenticação inválido.');
 const tab=await chrome.tabs.create({url:u.href});status('Conclua a autorização na nova aba; a conexão será atualizada automaticamente.');
 if(Number.isInteger(tab.id))pollLogin(tab.id);
}));
$('aiStatusButton').addEventListener('click',()=>run(async()=>{if(await refreshConnection())stopLogin();else status('Não conectado.');}));
$('aiDisconnect').addEventListener('click',()=>run(async()=>{stopLogin();const r=await call('disconnect');connected=false;showModels([]);$('aiConsent').checked=false;$('aiAutoConsent').checked=false;$('aiOutput').replaceChildren();status(r.revoked?'Desconectado.':'Desconectado localmente. Revise o acesso nas configurações do ChatGPT.');}));
$('aiPair').addEventListener('input',()=>{stopLogin();connected=false;showModels([]);$('aiAutoConsent').checked=false;controls();});
function currentContext(activeOnly=false,s=settings(),id=extractVideoId($('liveUrl').value)){
 return contextForVideo({videoId:id,chat:chatSnapshot(),speech:transcriptSnapshot(),alias:$('alias').value,settings:s,activeOnly});
}
function renderHistory(){
 const root=$('aiHistory');root.replaceChildren();
 const id=extractVideoId($('liveUrl').value);
 for(const item of history.filter(x=>x.videoId===id)){
  const article=document.createElement('article');article.className='ai-suggestion';
  const heading=document.createElement('strong');heading.textContent={question:'Pergunta',observation:'Observação',reply:'Resposta sugerida'}[item.type];
  const time=document.createElement('small');time.textContent=new Date(item.at).toLocaleTimeString('pt-BR');
  const input=document.createElement('textarea');input.value=item.text;input.maxLength=200;input.rows=3;input.setAttribute('aria-label','Editar '+heading.textContent.toLowerCase());
  const copy=document.createElement('button');copy.textContent='Copiar sugestão';copy.className='secondary';
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(input.value);copy.textContent='Copiado!';}catch{copy.textContent='Selecione e copie o texto.';}});
  article.append(heading,time,input,copy);root.append(article);
 }
}
function showResult(raw,s,id){
 const parsed=parseSuggestions(raw,s),root=$('aiOutput');root.replaceChildren();
 if(parsed.theme){const p=document.createElement('p');const title=document.createElement('strong');title.textContent='Tema: ';p.append(title,document.createTextNode(parsed.theme));root.append(p);}
 if(parsed.fallback){const p=document.createElement('p');p.textContent=parsed.fallback;root.append(p);status('Resposta livre recebida. Revise antes de copiar.');return;}
 const merged=mergeSuggestions(history,parsed.suggestions,id);
 history=merged.history;renderHistory();
 const p=document.createElement('p');p.textContent=merged.accepted.length?merged.accepted.length+' nova(s) sugestão(ões). Revise na lista abaixo.':'Nenhuma sugestão nova relevante.';
 root.append(p);
}
$('aiClearHistory').addEventListener('click',()=>{history=[];$('aiOutput').replaceChildren();renderHistory();});
$('aiPreview').addEventListener('click',()=>{
 const context=currentContext();if(!context){status('Nenhum contexto disponível para este vídeo.');return;}
 $('aiInput').value=context;$('aiConsent').checked=false;status('Revise o contexto; nomes dos autores não são incluídos por padrão.');controls();
});
$('aiInput').addEventListener('input',()=>{$('aiConsent').checked=false;controls();});
$('aiConsent').addEventListener('change',controls);
$('aiAutoConsent').addEventListener('change',controls);
$('aiModel').addEventListener('change',()=>{preferredModel=$('aiModel').value;remember();$('aiAutoConsent').checked=false;controls();});
for(const id of configIds)$(id).addEventListener('change',()=>{remember();$('aiAutoConsent').checked=false;$('aiConsent').checked=false;controls();});
$('aiAnalyze').addEventListener('click',()=>run(async()=>{
 if(!connected||auto||!$('aiConsent').checked)return;
 if(Date.now()-lastAnalysis<30000){status('Aguarde 30 segundos entre análises.');return;}
 const id=extractVideoId($('liveUrl').value)||'',s=settings();
 $('aiConsent').checked=false;$('aiOutput').replaceChildren();status('Analisando texto com seu plano ChatGPT...');
 lastAnalysis=Date.now();const r=await call('analyze',{model:$('aiModel').value,context:$('aiInput').value,settings:s});
 if((extractVideoId($('liveUrl').value)||'')!==id){status('Vídeo alterado. Resultado descartado.');return;}
 status('Análise concluída. Nada foi publicado.');showResult(r.text,s,id);
}));
function stopAuto(message='Análise contínua interrompida.'){
 clearTimeout(autoTimer);autoTimer=null;auto=null;
 if(operation==='auto')controller?.abort();
 $('aiAutoConsent').checked=false;autoStatus(message);controls();
}
function sourcesActive(s,id){
 const c=chatSnapshot(),t=transcriptSnapshot();
 return (s.chat&&c.active&&c.videoId===id)||(s.transcript&&t.active&&t.videoId===id);
}
function schedule(session,ms){
 clearTimeout(autoTimer);autoTimer=setTimeout(()=>void tickAuto(session),ms);
 autoStatus('Ativa · '+session.count+'/'+MAX_AUTO_REQUESTS+' consultas · próxima verificação em '+Math.ceil(ms/1000)+' s.');
}
async function tickAuto(session){
 if(auto!==session)return;
 if(Date.now()-session.startedAt>=MAX_AUTO_MS||session.count>=MAX_AUTO_REQUESTS){stopAuto('Limite da sessão atingido. Autorize nova sessão para continuar.');return;}
 if(!connected||extractVideoId($('liveUrl').value)!==session.videoId||$('alias').value!==session.alias||!sourcesActive(session.settings,session.videoId)){stopAuto('Fonte, vídeo, identidade ou conexão mudou/encerrou. Autorize novamente.');return;}
 if(busy||Date.now()-lastAnalysis<30000){schedule(session,Math.max(1000,30000-(Date.now()-lastAnalysis)));return;}
 const context=currentContext(true,session.settings,session.videoId);
 if(!context||context===session.lastContext){schedule(session,session.settings.interval*1000);return;}
 session.lastContext=context;session.count++;lastAnalysis=Date.now();
 autoStatus('Analisando conteúdo novo · consulta '+session.count+'/'+MAX_AUTO_REQUESTS+'...');
 await run(async()=>{
  const result=await call('analyze',{model:session.model,context,settings:session.settings});
  if(auto!==session)return;
  if(extractVideoId($('liveUrl').value)!==session.videoId||$('alias').value!==session.alias){stopAuto('Vídeo ou identidade alterada. Resultado descartado.');return;}
  showResult(result.text,session.settings,session.videoId);
 },{kind:'auto',onError:message=>{if(auto===session)stopAuto('Análise interrompida: '+message);}});
 if(auto===session)schedule(session,session.settings.interval*1000);
}
$('aiAutoStart').addEventListener('click',()=>{
 if(auto||busy||!connected||!$('aiAutoConsent').checked||!$('aiModel').value)return;
 const id=extractVideoId($('liveUrl').value),s=settings();
 if(!id||!sourcesActive(s,id)||(!s.questions&&!s.observations&&!(s.mentions&&s.chat))){autoStatus('Inicie uma fonte selecionada e escolha ao menos um tipo de sugestão.');return;}
 auto={videoId:id,alias:$('alias').value,settings:s,model:$('aiModel').value,startedAt:Date.now(),count:0,lastContext:null};
 controls();void tickAuto(auto);
});
$('aiAutoStop').addEventListener('click',()=>stopAuto());
$('liveUrl').addEventListener('input',()=>{if(auto)stopAuto('URL alterada. Autorize novamente.');renderHistory();});
$('alias').addEventListener('input',()=>{if(auto)stopAuto('Identificador alterado. Autorize novamente.');});
for(const id of ['stop','clearChat','speechStop','speechPause','clearTranscript'])$(id).addEventListener('click',()=>{if(auto&&!sourcesActive(auto.settings,auto.videoId))stopAuto('Fontes interrompidas.');});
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
  if(nativeReady){if(auto)stopAuto('Conector encerrado.');stopLogin();nativeReady=false;connected=false;controller?.abort();$('aiPair').value='';showModels([]);$('aiConsent').checked=false;status('Conector encerrado. Conecte novamente.');}
  if(!reported)nativeStatus(err.includes('not found')?'Host não instalado. Execute a instalação única ou use o modo manual.':'Conector encerrado ou bloqueado. Confira a instalação e as permissões.');
  controls();
 });
}
$('nativeRetry').addEventListener('click',startNative);

window.addEventListener('pagehide',()=>{stopLogin();if(auto)stopAuto();controller?.abort();nativePort?.disconnect();});
try{const saved=await chrome.storage.local.get(['aiSettings','aiPreferredModel']);applySettings(saved.aiSettings);preferredModel=typeof saved.aiPreferredModel==='string'?saved.aiPreferredModel:'';}catch{applySettings({});}
controls();startNative();
