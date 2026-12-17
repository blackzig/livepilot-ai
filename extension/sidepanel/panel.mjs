import {extractVideoId, detectsMention} from '../core.mjs';
import {monitorChat} from '../youtube.mjs';
const $ = id => document.getElementById(id);
const status = (id, message) => { $(id).textContent = message; };
async function identify() {
  try {
    const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
    const id = extractVideoId(tab?.url);
    if (id && !$('start').disabled) $('liveUrl').value = tab.url;
    status('video', id ? 'ID do vídeo: ' + id : 'Abra um vídeo do YouTube e clique no ícone da extensão para conceder acesso à aba.');
  } catch {
    status('video','Não foi possível consultar a aba ativa.');
  }
}
$('identify').addEventListener('click', identify);
$('save').addEventListener('click', async () => {
  const alias = $('alias').value.trim();
  if (!alias || alias === '@') return status('saved','Informe um identificador válido.');
  try {
    await chrome.storage.local.set({alias});
    status('saved','Identificador salvo neste navegador.');
  } catch { status('saved','Não foi possível salvar.'); }
});
$('clear').addEventListener('click', async () => {
  try {
    await chrome.storage.local.remove('alias');
    $('alias').value = '';
    status('saved','Identificador apagado.');
    status('result','');
  } catch { status('saved','Não foi possível apagar.'); }
});
$('check').addEventListener('click', () => {
  if (!$('alias').value.trim() || $('alias').value.trim() === '@') return status('result','Informe seu identificador.');
  if (!$('message').value.trim()) return status('result','Digite uma mensagem de teste.');
  status('result',detectsMention($('message').value,$('alias').value) ? 'Menção identificada!' : 'Nenhuma menção identificada.');
});
try {
  const {alias} = await chrome.storage.local.get('alias');
  $('alias').value = typeof alias === 'string' ? alias.slice(0,80) : '';
} catch { status('saved','Não foi possível carregar as preferências.'); }
let controller = null;
let currentRows = [];
let total = 0;
function renderChat() {
  const rows = $('mentionsOnly').checked ? currentRows.filter(r=>r.mention) : currentRows;
  status('counts', total + ' mensagens recebidas · ' + currentRows.filter(r=>r.mention).length + ' menções recentes · ' + rows.length + ' exibidas');
  const fragment=document.createDocumentFragment();
  for (const row of rows.slice().reverse()) {
    const article=document.createElement('article');
    article.className='chat-row' + (row.mention?' mention':'');
    const author=document.createElement('strong');
    author.textContent=row.author + (row.question?' · pergunta possível':row.mention?' · menção':'');
    const p=document.createElement('p');
    p.textContent=row.text;
    const time=document.createElement('small');
    const date=new Date(row.at);
    time.textContent=Number.isNaN(date.getTime())?'':date.toLocaleTimeString('pt-BR');
    article.append(author,time,p);
    fragment.append(article);
  }
  $('chatRows').replaceChildren(fragment);
}
function busy(value) {
  for (const id of ['start','liveUrl','apiKey','identify','alias','save','clear']) $(id).disabled=value;
  $('stop').disabled=!value;
}
function stop(clear=false) {
  const old=controller;
  controller=null;
  old?.abort();
  busy(false);
  $('apiKey').value='';
  status('chatStatus','Monitoramento interrompido.');
  if (clear) {
    currentRows=[];total=0;status('chatTitle','');renderChat();
  }
}
$('start').addEventListener('click',async()=>{
  if (controller) return;
  const id=extractVideoId($('liveUrl').value.trim());
  const key=$('apiKey').value.trim();
  const alias=$('alias').value.trim();
  if (!id || !key || !alias || alias==='@') return status('chatStatus','Informe URL válida, chave da API e identificador de menções.');
  const session=new AbortController();
  controller=session;
  currentRows=[];total=0;renderChat();status('chatTitle','');busy(true);
  status('chatStatus','Consultando a live...');
  $('apiKey').value='';
  try {
    const message=await monitorChat({videoId:id,key,alias,signal:session.signal,
      onLive: live=>{if(controller===session){status('chatTitle',live.title);status('chatStatus','Monitorando chat público...');}},
      onUpdate: (state,n)=>{if(controller===session){currentRows=state.rows.slice();total=state.total;renderChat();status('chatStatus','Monitorando · consulta '+n+'/120');}}
    });
    if(controller===session) status('chatStatus',message || 'Monitoramento concluído.');
  } catch(e) {
    if(controller===session && !session.signal.aborted) status('chatStatus',e instanceof Error?e.message:'Falha no monitoramento.');
  } finally {
    if(controller===session){controller=null;busy(false);}
  }
});
$('stop').addEventListener('click',()=>stop());
$('clearChat').addEventListener('click',()=>stop(true));
$('mentionsOnly').addEventListener('change',renderChat);
window.addEventListener('pagehide',()=>controller?.abort());
await identify();
