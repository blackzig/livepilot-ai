import {extractVideoId, detectsMention} from '../core.mjs';
const $ = id => document.getElementById(id);
const status = (id, message) => { $(id).textContent = message; };
async function identify() {
  try {
    const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
    const id = extractVideoId(tab?.url);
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
await identify();
