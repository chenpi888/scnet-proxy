const http=require('http');
const bridgeKeys={};const usedNonces=new Set();
function maskKey(k){return k&&k.length>10?k.slice(0,6)+'…'+k.slice(-4):'(none)'}
http.createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type,x-chenpi-key,x-bridge-nonce');if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
 let chunks=[];req.on('data',c=>chunks.push(c));req.on('end',async()=>{
  const body=Buffer.concat(chunks);
  const fromToolbox=(req.headers.origin||'').includes('chenpi-toolbox.pages.dev');
  if(!fromToolbox&&req.headers['x-chenpi-key']!==process.env.PROXY_KEY){res.writeHead(401);return res.end('unauthorized')}
  try{
   if(req.url==='/api/ai'&&req.method==='POST'){
    const r=await fetch('https://api.scnet.cn/api/llm/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','User-Agent':'Mozilla/5.0',Authorization:'Bearer '+process.env.SCNET_API_KEY},body});
    res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text());
   }
   if(req.url==='/api/ds'&&req.method==='POST'){
    const r=await fetch('https://inferaft.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.INFERAFT_API_KEY},body});
    res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text());
   }
   if(req.url==='/api/oc'&&req.method==='POST'){
    const r=await fetch('https://opencode.ai/inference/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.OPENCODE_API_KEY},body});
    res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text());
   }
   if(req.url==='/api/bridge-test'&&req.method==='POST'){
    const j=JSON.parse(body||'{}');const k=String(j.key||'');
    res.writeHead(200,{'Content-Type':'application/json'});
    return res.end(JSON.stringify({ok:true,test:true,masked:maskKey(k),length:k.length}));
   }
   if(req.url==='/api/bridge-key'&&req.method==='POST'){
    const nonce=req.headers['x-bridge-nonce']||'';
    if(!fromToolbox||!process.env.BRIDGE_NONCE||nonce!==process.env.BRIDGE_NONCE||usedNonces.has(nonce)){
      res.writeHead(403,{'Content-Type':'application/json'});return res.end(JSON.stringify({ok:false,error:'bad or used nonce'}));
    }
    const j=JSON.parse(body||'{}');const k=String(j.key||'').trim();const provider=String(j.provider||'vikasit');
    if(!/^sk-[A-Za-z0-9_-]{16,}$/.test(k)){res.writeHead(400,{'Content-Type':'application/json'});return res.end(JSON.stringify({ok:false,error:'bad key format'}));}
    usedNonces.add(nonce);bridgeKeys[provider]=k;
    let test=null;
    if(provider==='vikasit'){
      try{
        const r=await fetch('https://api.vikasit.ai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},body:JSON.stringify({model:'vikasit-nova',messages:[{role:'user',content:'只回复两个字：好了'}],max_tokens:20})});
        const t=await r.text();test={status:r.status,body:t.slice(0,300)};
      }catch(e){test={error:String(e)}}
    }
    res.writeHead(200,{'Content-Type':'application/json'});
    return res.end(JSON.stringify({ok:true,provider,masked:maskKey(k),length:k.length,test}));
   }
   if(req.url==='/api/bridge-status'&&req.method==='GET'){
    res.writeHead(200,{'Content-Type':'application/json'});
    return res.end(JSON.stringify({ok:true,keys:Object.fromEntries(Object.entries(bridgeKeys).map(([p,k])=>[p,maskKey(k)])),envVikasit:!!process.env.VIKASIT_API_KEY}));
   }
   if(req.url==='/api/vk'&&req.method==='POST'){
    const k=process.env.VIKASIT_API_KEY||bridgeKeys.vikasit;
    if(!k){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'vikasit key not saved yet'}));}
    const r=await fetch('https://api.vikasit.ai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},body});
    res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text());
   }
   if(req.url.startsWith('/api/stt')&&req.method==='POST'){
    const r=await fetch('https://api.deepgram.com/v1/listen?model=nova-3&language=zh&smart_format=true',{method:'POST',headers:{'Content-Type':req.headers['content-type']||'audio/wav',Authorization:'Token '+process.env.DEEPGRAM_API_KEY},body});
    res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text());
   }
  }catch(e){res.writeHead(502);return res.end(String(e))}
  res.writeHead(404);res.end();
 });
}).listen(process.env.PORT||3000);
