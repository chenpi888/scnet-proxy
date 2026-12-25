const http=require('http');
http.createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type,x-chenpi-key');if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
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
   if(req.url.startsWith('/api/stt')&&req.method==='POST'){
    const r=await fetch('https://api.deepgram.com/v1/listen?model=nova-3&language=zh&smart_format=true',{method:'POST',headers:{'Content-Type':req.headers['content-type']||'audio/wav',Authorization:'Token '+process.env.DEEPGRAM_API_KEY},body});
    res.writeHead(r.status,{'Content-Type':'application/json'});return res.end(await r.text());
   }
  }catch(e){res.writeHead(502);return res.end(String(e))}
  res.writeHead(404);res.end();
 });
}).listen(process.env.PORT||3000);
