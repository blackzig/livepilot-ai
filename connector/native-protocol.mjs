export function nativeFrame(message){
 const body=Buffer.from(JSON.stringify(message),'utf8');
 if(body.length>1024*1024)throw Error('Native message too large');
 const header=Buffer.alloc(4);header.writeUInt32LE(body.length);
 return Buffer.concat([header,body]);
}
export function nativeOrigin(value){
 return typeof value==='string'&&/^chrome-extension:\/\/[a-p]{32}\/?$/.test(value)?value.replace(/\/$/,''):null;
}
