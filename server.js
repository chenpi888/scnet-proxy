const http=require('http');
http.createServer(async(req,res)=>{
 if(req.url!=='/api/ai'||req.method!=='POST'){res.writeHead(404);return res.end()}
 let b='';req.on('data',c=>b+=c);req.on('end',async()=>{
  const r=await fetch('https://api.scnet.cn/api/llm/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','User-Agent':'Mozilla/5.0',Authorization:'Bearer '+process.env.SCNET_API_KEY},body:b});
  res.writeHead(r.status,{'Content-Type':'application/json'});res.end(await r.text());
 });
}).listen(process.env.PORT||3000);
