import {detectsMention} from './core.mjs';

const BASE = 'https://youtube.googleapis.com/youtube/v3/';
export const MIN_POLL_MS = 15000;
export const MAX_MESSAGES = 200;
export const MAX_SEEN = 5000;
export const MAX_POLLS = 120;
const reasons = {
  quotaExceeded: 'Cota da API esgotada.',
  dailyLimitExceeded: 'Limite diário da API atingido.',
  rateLimitExceeded: 'Limite de frequência da API atingido.',
  userRateLimitExceeded: 'Limite de frequência da API atingido.',
  liveChatEnded: 'Chat encerrado.',
  liveChatDisabled: 'Chat desativado.',
  liveChatNotFound: 'Chat não encontrado.',
  forbidden: 'Acesso negado. Chats restritos precisam de OAuth.',
  keyInvalid: 'Chave da API inválida.',
  accessNotConfigured: 'Habilite YouTube Data API v3 no projeto Google Cloud.'
};
export async function requestYoutube(path, params, key, signal, fetcher = fetch) {
  if (!['videos','liveChat/messages'].includes(path)) throw new Error('Operação não permitida.');
  if (!key || !key.trim()) throw new Error('Informe a chave da API.');
  const url = new URL(path, BASE);
  for (const [k,v] of Object.entries(params)) if (v != null) url.searchParams.set(k,String(v));
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000);
  let response;
  try {
    response = await fetcher(url.toString(), {
      method:'GET', headers:{'X-Goog-Api-Key':key.trim()}, signal:requestSignal,
      credentials:'omit', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer'
    });
  } catch {
    if (signal?.aborted) throw new DOMException('Cancelado','AbortError');
    throw new Error('Falha de conexão ou tempo limite da API. Reinicie manualmente.');
  }
  let data;
  try { data = await response.json(); } catch { throw new Error('Resposta inválida da API.'); }
  if (!response.ok) {
    const reason = data?.error?.errors?.[0]?.reason;
    throw new Error(Object.hasOwn(reasons,reason) ? reasons[reason] : 'A API retornou HTTP ' + response.status + '. Confira a chave, permissões e cota.');
  }
  if (!data || typeof data !== 'object') throw new Error('Resposta inválida da API.');
  return data;
}

export async function resolveLive(videoId,key,signal,fetcher) {
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId ?? '')) throw new Error('ID de vídeo inválido.');
  const data = await requestYoutube('videos',{part:'snippet,liveStreamingDetails',id:videoId},key,signal,fetcher);
  const video = data.items?.find(v => v.id === videoId);
  if (!video) throw new Error('Vídeo não encontrado ou indisponível.');
  const details = video.liveStreamingDetails;
  if (!details?.activeLiveChatId || !details.actualStartTime || details.actualEndTime) throw new Error('Não há chat ativo disponível para esta live.');
  return {chatId:details.activeLiveChatId,title:video.snippet?.title || videoId};
}
export function fetchChat(chatId,pageToken,key,signal,fetcher) {
  return requestYoutube('liveChat/messages',{liveChatId:chatId,part:'id,snippet,authorDetails',maxResults:200,pageToken},key,signal,fetcher);
}
export function pollDelay(value) {
  if (!Number.isSafeInteger(value) || value < 0 || value > 2147483647) throw new Error('Intervalo de consulta inválido; monitoramento interrompido.');
  return Math.max(MIN_POLL_MS,value);
}

export function createChatState() { return {seen:new Set(), rows:[], total:0}; }
export function ingest(state,items,alias) {
  for (const item of Array.isArray(items) ? items : []) {
    const s = item?.snippet;
    if (!s || typeof item.id !== 'string' || !item.id || state.seen.has(item.id)) continue;
    state.seen.add(item.id);
    if (state.seen.size > MAX_SEEN) state.seen.delete(state.seen.values().next().value);
    if (s.type === 'messageDeletedEvent') {
      const deleted = s.messageDeletedDetails?.deletedMessageId;
      state.rows = state.rows.filter(row => row.id !== deleted);
      continue;
    }
    if (s.type === 'userBannedEvent') {
      const banned = s.userBannedDetails?.bannedUserDetails?.channelId;
      if (banned) state.rows = state.rows.filter(row => row.authorId !== banned);
      continue;
    }
    if (s.type !== 'textMessageEvent' || typeof s.textMessageDetails?.messageText !== 'string') continue;
    const text = s.textMessageDetails.messageText.slice(0,2000);
    const mention = detectsMention(text,alias);
    state.rows.push({id:item.id,authorId:item.authorDetails?.channelId || s.authorChannelId || '',author:String(item.authorDetails?.displayName || 'Participante').slice(0,150),text,at:s.publishedAt || '',mention,question:mention && text.includes('?')});
    state.total++;
    if (state.rows.length > MAX_MESSAGES) state.rows.shift();
  }
  return state;
}
export function wait(ms,signal) {
  return new Promise((resolve,reject)=>{
    if (signal.aborted) { reject(new DOMException('Cancelado','AbortError')); return; }
    const cancel=()=>{clearTimeout(timer);reject(new DOMException('Cancelado','AbortError'));};
    const timer=setTimeout(()=>{signal.removeEventListener('abort',cancel);resolve();},ms);
    signal.addEventListener('abort',cancel,{once:true});
  });
}

// No retries after errors; every new session is explicitly started by the user.
export async function monitorChat({videoId,key,alias,signal,onLive,onUpdate,fetcher,delay=wait}) {
  const live = await resolveLive(videoId,key,signal,fetcher);
  if (signal.aborted) return;
  onLive(live);
  const state = createChatState();
  let token;
  for (let i=0;i<MAX_POLLS && !signal.aborted;i++) {
    const data = await fetchChat(live.chatId,token,key,signal,fetcher);
    if (signal.aborted) return;
    ingest(state,data.items,alias);
    onUpdate(state,i+1);
    if (data.offlineAt) return 'Transmissão encerrada.';
    if (i+1 === MAX_POLLS) return 'Limite de consultas por sessão atingido.';
    if (typeof data.nextPageToken !== 'string' || !data.nextPageToken) throw new Error('API não forneceu token para próxima consulta.');
    token=data.nextPageToken;
    await delay(pollDelay(data.pollingIntervalMillis),signal);
  }
}
