const E=require('../lib/engine');
const URL_=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL,TOK=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
const redis=async c=>{
 if(!URL_||!TOK)throw new Error('Redis is not configured. Set KV_REST_API_URL and KV_REST_API_TOKEN in the Vercel project environment.');
 const r=await fetch(URL_,{method:'POST',headers:{Authorization:'Bearer '+TOK,'Content-Type':'application/json'},body:JSON.stringify(c)});
 let data;
 try{data=await r.json()}catch{throw new Error(`Redis returned an invalid response (HTTP ${r.status}).`)}
 if(!r.ok||data.error)throw new Error(`Redis request failed (HTTP ${r.status}): ${data.error||r.statusText}`);
 return data.result;
};
const save=async s=>{s.v++;await redis(['SET','room:'+s.code,JSON.stringify(s),'EX',86400])};
module.exports=async(req,res)=>{
 try{
  const b=typeof req.body=='string'?JSON.parse(req.body||'{}'):(req.body||{});
  const out=(s,me,extra)=>res.json(Object.assign({s,me,code:s.code,tiles:E.TILES},extra));
  if(b.a=='create'){const code=Math.random().toString(36).slice(2,6).toUpperCase();const s=E.newRoom(code,b.name);await save(s);return out(s,0)}
  const raw=await redis(['GET','room:'+String(b.code||'').toUpperCase()]);
  if(!raw)return res.json({err:'Room not found'});
  const s=JSON.parse(raw);
  if(b.a=='state')return out(s,b.me);
  if(b.a=='join'){const i=E.join(s,b.name);if(i<0)return res.json({err:'Room is full or already started'});await save(s);return out(s,i)}
  const err=E.act(s,+b.me,b.a);
  if(err)return res.json({err});
  await save(s);out(s,+b.me);
 }catch(e){console.error('Room API error:',e);res.status(500).json({err:e.message||'Server error'})}};
