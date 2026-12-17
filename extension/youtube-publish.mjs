export const WRITE_SCOPE='https://www.googleapis.com/auth/youtube.force-ssl';
const BASE='https://youtube.googleapis.com/youtube/v3/';
export function cleanMessage(text){
 const s=String(text??'').trim();
 if(!s||s.length>200||/[\r\n\u0000-\u001f\u007f]/.test(s))throw Error('Informe uma mensagem de uma linha, com até 200 caracteres.');
 return s;
}
export function messageKey(videoId,text,channelId){
 return JSON.stringify([videoId,channelId,cleanMessage(text).normalize('NFKC').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ')]);
}
export async function authorizedRequest(path,params,token,body,fetcher=fetch){
 if(!['channels','videos','liveChat/messages'].includes(path)||!token)throw Error('Conecte sua conta YouTube.');
 if(body&&path!=='liveChat/messages')throw Error('Operação não permitida.');
 const url=new URL(path,BASE);
 for(const [key,value] of Object.entries(params))url.searchParams.set(key,String(value));
 let response;
 try{response=await fetcher(url.href,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});}
 catch{throw Error(body?'Resultado do envio incerto. Confira o chat; não reenvie.':'Falha de conexão com YouTube.');}
 if(!response.ok)throw Error(body?'Envio não confirmado (HTTP '+response.status+'). Confira o chat e as permissões; não reenvie automaticamente.':'YouTube retornou HTTP '+response.status+'. Confira a autorização.');
 try{return await response.json();}catch{throw Error(body?'Resultado do envio incerto. Confira o chat; não reenvie.':'Resposta inválida do YouTube.');}
}
export async function getChannel(token,fetcher){
 const data=await authorizedRequest('channels',{part:'id,snippet',mine:true,maxResults:50},token,undefined,fetcher);
 if(data.items?.length!==1||!data.items[0]?.id||!data.items[0]?.snippet?.title||data.nextPageToken)throw Error('Não foi possível identificar um único canal. Selecione a conta/canal correto.');
 return {id:data.items[0].id,title:data.items[0].snippet.title};
}
export async function getTarget(videoId,token,fetcher){
 if(!/^[A-Za-z0-9_-]{11}$/.test(videoId??''))throw Error('Selecione uma live válida.');
 const data=await authorizedRequest('videos',{part:'snippet,liveStreamingDetails',id:videoId},token,undefined,fetcher);
 const v=data.items?.find(x=>x.id===videoId),d=v?.liveStreamingDetails;
 if(!d?.activeLiveChatId||!d.actualStartTime||d.actualEndTime||!v.snippet?.title)throw Error('Não há chat ativo nesta live.');
 return {videoId,chatId:d.activeLiveChatId,title:v.snippet.title};
}
export async function postApproved(target,text,token,fetcher){
 const messageText=cleanMessage(text);
 if(!target?.chatId)throw Error('Chat não identificado.');
 const body={snippet:{liveChatId:target.chatId,type:'textMessageEvent',textMessageDetails:{messageText}}};
 const data=await authorizedRequest('liveChat/messages',{part:'snippet,id'},token,body,fetcher);
 if(typeof data.id!=='string'||!data.id)throw Error('Resultado do envio incerto. Confira o chat; não reenvie.');
 return data.id;
}
export function reserveSend(ledger,key,now=Date.now()){
 const entries=Array.isArray(ledger?.entries)?ledger.entries:[];
 if(entries.some(x=>x.key===key))throw Error('Esta mensagem já foi tentada nesta sessão do navegador. Confira o chat.');
 if(now-(ledger?.last??0)<30000)throw Error('Aguarde 30 segundos entre publicações.');
 if(entries.length>=1000)throw Error('Limite de tentativas da sessão atingido.');
 return {last:now,entries:[...entries,{key,at:now}]};
}
