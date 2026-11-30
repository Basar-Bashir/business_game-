const E=require('../lib/engine');
const {createClient}=require('redis');
let redisClient,redisConnection;
const getRedis=async()=>{
 const url=process.env.REDIS_URL||process.env.REDIS_URL1;
 if(!url)throw new Error('Redis is not configured. Set REDIS_URL or REDIS_URL1 in the Vercel project environment.');
 if(!redisClient){
  redisClient=createClient({url});
  redisClient.on('error',e=>console.error('Redis client error:',e));
  redisConnection=redisClient.connect();
 }
 await redisConnection;
 return redisClient;
};
const save=async(redis,s)=>{s.v++;await redis.set('room:'+s.code,JSON.stringify(s),{EX:86400})};
module.exports=async(req,res)=>{
 try{
  const b=typeof req.body=='string'?JSON.parse(req.body||'{}'):(req.body||{});
  const out=(s,me,extra)=>res.json(Object.assign({s,me,code:s.code,tiles:E.TILES},extra));
  const redis=await getRedis();
  if(b.a=='create'){const code=Math.random().toString(36).slice(2,6).toUpperCase();const s=E.newRoom(code,b.name);await save(redis,s);return out(s,0)}
  const raw=await redis.get('room:'+String(b.code||'').toUpperCase());
  if(!raw)return res.json({err:'Room not found'});
  const s=JSON.parse(raw);
  if(b.a=='state')return out(s,b.me);
  if(b.a=='join'){const i=E.join(s,b.name);if(i<0)return res.json({err:'Room is full or already started'});await save(redis,s);return out(s,i)}
  const err=E.act(s,+b.me,b.a);
  if(err)return res.json({err});
  await save(redis,s);out(s,+b.me);
 }catch(e){console.error('Room API error:',e);res.status(500).json({err:e.message||'Server error'})}};
