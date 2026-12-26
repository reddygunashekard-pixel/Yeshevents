import {spawn} from 'node:child_process';
import {createServer} from 'vite';
const vite=await createServer();
let backend, stopping=false;
async function stop(code=0){if(stopping)return;stopping=true;backend?.kill();await vite.close();process.exit(code);}
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>stop());
try {
 await vite.listen();
 const origin=`http://127.0.0.1:${vite.httpServer.address().port}`;
 backend=spawn(process.execPath,['backend/server.mjs'],{stdio:'inherit',env:{...process.env,HOST:'127.0.0.1',PORT:'5174',DEV_ORIGIN:origin}});
 backend.on('exit',code=>stop(code??1));backend.on('error',e=>{console.error(e.message);stop(1)});
 vite.printUrls();
} catch(e){console.error(e.message);await stop(1);}
