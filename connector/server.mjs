import http from 'node:http';
import {randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {authorization,callbackParams,verifyIdentity,hasPlan,responsePayload,readSse,random,equal,ISSUER,RESOURCE} from './protocol.mjs';
import {nativeFrame,nativeOrigin} from './native-protocol.mjs';
const native=process.argv[2]==='--native';
const allowedOrigin=native?nativeOrigin(process.argv[3]):null;
if(native&&!allowedOrigin)throw Error('Origem nativa inválida.');
const PORT=14557, HOST='127.0.0.1', base='http://'+HOST+':'+PORT,redirect=base+'/auth/callback';
const profileName=native?'default':process.argv[2]||'default';
if(!/^[a-zA-Z0-9_-]{1,40}$/.test(profileName))throw Error('Nome de perfil inválido.');
const dir=join(homedir(),'.livepilot-ai'),file=join(dir,'registration-'+profileName+'.json'),hostFile=join(dir,'host.json');
await mkdir(dir,{recursive:true,mode:0o700});
async function load(path){try{return JSON.parse(await readFile(path,'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}}
async function save(path,obj){const temp=path+'.'+randomUUID()+'.tmp';await writeFile(temp,JSON.stringify(obj),{mode:0o600,flag:'wx'});await rename(temp,path);}
let host=await load(hostFile);if(!host){host={id:'urn:uuid:'+randomUUID()};await save(hostFile,host);}
let registration=await load(file),attempt=null,session=null,models=[],inFlight=false,lastRequest=0,active=null,authBusy=false,stopping=false;
const pair=random();
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));}
function page(res,status,message){res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'"});res.end(message);}
async function remote(url,opts={}){
 const response=await fetch(url,{...opts,redirect:'error',signal:opts.signal||AbortSignal.timeout(25000)});
 if(!response.ok){if(response.status===401)throw Error('Sessão expirada ou revogada. Reconecte.');if(response.status===429)throw Error('Limite do plano atingido. Consulte o uso no ChatGPT.');throw Error('Serviço retornou HTTP '+response.status+'.');}
 return response;
}
async function token(form){return (await remote(ISSUER+'/api/accounts/oauth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(form)})).json();}
function tokenSession(t,identity,client,previous){
 if(!hasPlan(t.scope??previous?.scope)||typeof t.access_token!=='string'||!t.access_token||String(t.token_type).toLowerCase()!=='bearer'||!Number.isFinite(t.expires_in)||t.expires_in<=0)throw Error('Permissão de uso do plano não concedida ou token inválido.');
 return {identity,client,access:t.access_token,refresh:t.refresh_token||previous?.refresh,scope:t.scope??previous?.scope,expires:Date.now()+1000*t.expires_in};
}
async function access(){
 if(!session)throw Error('Conecte sua conta ChatGPT.');
 if(Date.now()+60000>=session.expires){
  const prev=session;
  if(!prev.refresh)throw Error('Sessão expirada. Reconecte.');
  try{const t=await token({grant_type:'refresh_token',client_id:prev.client,refresh_token:prev.refresh,resource:RESOURCE});session=tokenSession(t,prev.identity,prev.client,prev);}
  catch{session=null;models=[];throw Error('Não foi possível renovar a sessão. Reconecte.');}
 }
 return session.access;
}
async function listModels(){
 const data=await (await remote(RESOURCE+'/models',{headers:{Authorization:'Bearer '+await access()}})).json();
 models=(Array.isArray(data.models)?data.models:[]).filter(x=>x.visibility==='list'&&typeof x.slug==='string'&&typeof x.display_name==='string').map(x=>({slug:x.slug,name:x.display_name}));
 return models;
}
async function revoke(){
 const old=session;session=null;models=[];
 if(!old?.refresh)return false;
 try{
  const d=await (await remote(ISSUER+'/.well-known/openid-configuration')).json();
  const u=new URL(d.revocation_endpoint);
  if(u.origin!==ISSUER||u.protocol!=='https:')return false;
  await remote(u.href,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token:old.refresh,token_type_hint:'refresh_token',client_id:old.client})});
  return true;
 }catch{return false;}
}
async function body(req){let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>32000)throw Error('Contexto excede limite.');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.headers.host!==HOST+':'+PORT)return page(res,403,'Host inválido.');
 const url=new URL(req.url,base);
 if(req.method==='GET'&&url.pathname==='/auth/callback'){
  if(authBusy)return page(res,409,'Autorização em processamento.');
  let values;
  try{values=callbackParams(url.searchParams,attempt);}catch{return page(res,400,'Retorno inválido ou autorização não concedida. Volte ao painel.');}
  const a=attempt;attempt=null;authBusy=true;
  try{
   const {client,code}=values;
   if(!registration){registration={client};await save(file,registration);}
   const t=await token({grant_type:'authorization_code',client_id:client,code,code_verifier:a.verifier,redirect_uri:a.redirect,resource:RESOURCE});
   const jwks=await(await remote(ISSUER+'/.well-known/jwks.json')).json();
   const identity=verifyIdentity(t.id_token,jwks.keys,client,a.nonce);
   if(registration.subject&&registration.subject!==identity.subject)throw Error('Conta diferente da registrada.');
   session=tokenSession(t,identity,client);
   registration={client,subject:identity.subject};await save(file,registration);
   models=[];return page(res,200,'Conta ChatGPT conectada. Volte ao LivePilot AI e clique em Atualizar conexão.');
  }catch{session=null;models=[];return page(res,400,'Não foi possível validar a conexão ou a permissão do plano. Volte ao painel e tente novamente.');}
  finally{authBusy=false;}
 }
 const origin=req.headers.origin;
 if(native&&origin&&origin!==allowedOrigin)return page(res,403,'Origem inválida.');
 if(origin&&!/^chrome-extension:\/\/[a-p]{32}$/.test(origin))return page(res,403,'Origem inválida.');
 if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type, X-LivePilot-Pair');res.setHeader('Access-Control-Allow-Private-Network','true');}
 if(req.method==='OPTIONS'&&origin){res.writeHead(204);return res.end();}
 if(req.method!=='POST'||!equal(req.headers['x-livepilot-pair'],pair))return json(res,403,{error:'Conector não pareado.'});
 try{
  if(stopping)throw Error('Conector encerrando.');
  if(url.pathname==='/status')return json(res,200,{connected:!!session,account:session?.identity.email||'',profile:profileName,models});
  if(url.pathname==='/connect'){
   if(authBusy||inFlight||session)throw Error('Conexão ativa ou operação em andamento. Desconecte primeiro.');
   attempt=authorization(host.id,registration?.client,redirect);
   return json(res,200,{url:attempt.url});
  }
  if(authBusy||inFlight)throw Error('Aguarde a operação atual.');
  if(url.pathname==='/disconnect'){
   attempt=null;inFlight=true;
   try{return json(res,200,{revoked:await revoke()});}finally{inFlight=false;}
  }
  if(url.pathname==='/models'){inFlight=true;try{return json(res,200,{models:await listModels()});}finally{inFlight=false;}}
  if(url.pathname==='/analyze'){
   const data=await body(req);
   if(inFlight||authBusy)throw Error('Já existe uma operação em andamento.');
   if(Date.now()-lastRequest<30000)throw Error('Aguarde 30 segundos entre análises.');
   if(!models.some(x=>x.slug===data.model)||typeof data.context!=='string'||!data.context.trim()||data.context.length>10000)throw Error('Modelo ou contexto inválido.');
   inFlight=true;lastRequest=Date.now();active=new AbortController();
   try{
    const signal=AbortSignal.any([active.signal,AbortSignal.timeout(120000)]);
    res.on('close',()=>active?.abort());
    const r=await remote(RESOURCE+'/responses',{method:'POST',headers:{Authorization:'Bearer '+await access(),'Content-Type':'application/json'},body:JSON.stringify(responsePayload(data.model,data.context,data.settings)),signal});
    const text=await readSse(r.body);
    if(!res.destroyed)return json(res,200,{text});
   }finally{active=null;inFlight=false;}
   return;
  }
  return json(res,404,{error:'Operação desconhecida.'});
 }catch(e){if(!res.destroyed)json(res,400,{error:e instanceof Error&&/^(Conecte|Conexão|Aguarde|Já existe|Modelo|Contexto|Sessão|Limite|Serviço|Resposta|Não foi possível|Conector)/.test(e.message)?e.message:'Operação não concluída. Confira conexão e permissões.'});}
});
server.requestTimeout=130000;server.headersTimeout=10000;
function sendNative(message,callback){process.stdout.write(nativeFrame(message),callback);}
async function shutdown(){
 if(stopping)return;stopping=true;attempt=null;active?.abort();
 server.close();
 if(session){
  const ok=await revoke();
  if(!ok)console.error('Revogação remota não confirmada. Revise o acesso nas configurações ChatGPT.');
 }
 process.exit(0);
}
if(native){
 process.stdin.on('end',()=>void shutdown());
 process.stdin.on('error',()=>void shutdown());
 process.stdout.on('error',()=>void shutdown());
 process.stdin.resume();
}
server.on('error',()=>{
 const message='Não foi possível iniciar o conector local. Confira se a porta 14557 está livre.';
 if(native){sendNative({type:'error',message},()=>process.exit(1));}
 else{console.error(message);process.exit(1);}
});
server.listen(PORT,HOST,()=>{
 if(native)sendNative({type:'ready',pair});
 else{
  console.log('LivePilot AI — conector local. Perfil: '+profileName);
  console.log('Código de pareamento (somente neste computador): '+pair);
  console.log('Mantenha esta janela aberta. Ctrl+C para encerrar.');
 }
});
process.on('SIGINT',()=>void shutdown());
