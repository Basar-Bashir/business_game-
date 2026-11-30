const E=require('../lib/engine');
const {Pool}=require('pg');
let pool;
const getPool=()=>{
 if(!process.env.DATABASE_URL){
  const err=new Error('Database is not configured. Set DATABASE_URL in the Vercel project environment.');
  err.code='DB_NOT_CONFIGURED';
  throw err;
 }
 if(!pool){
  pool=new Pool({connectionString:process.env.DATABASE_URL,max:1});
  pool.on('error',e=>console.error('Postgres pool error:',e));
 }
 return pool;
};
const save=async(pool,s)=>{
 s.v++;
 await pool.query(
  `INSERT INTO rooms (code,state,expires_at)
   VALUES ($1,$2::jsonb,NOW()+INTERVAL '24 hours')
   ON CONFLICT (code) DO UPDATE SET state=EXCLUDED.state,expires_at=EXCLUDED.expires_at`,
  [s.code,JSON.stringify(s)]
 );
};
module.exports=async(req,res)=>{
 try{
  const b=typeof req.body=='string'?JSON.parse(req.body||'{}'):(req.body||{});
  const out=(s,me,extra)=>res.json(Object.assign({s,me,code:s.code,tiles:E.TILES},extra));
  const db=getPool();
  if(b.a=='create'){
   await db.query('DELETE FROM rooms WHERE expires_at<=NOW()');
   const code=Math.random().toString(36).slice(2,6).toUpperCase();
   const s=E.newRoom(code,b.name);
   await save(db,s);
   return out(s,0);
  }
  const {rows}=await db.query(
   'SELECT state FROM rooms WHERE code=$1 AND expires_at>NOW()',
   [String(b.code||'').toUpperCase()]
  );
  if(!rows.length)return res.json({err:'Room not found'});
  const s=rows[0].state;
  if(b.a=='state')return out(s,b.me);
  if(b.a=='join'){const i=E.join(s,b.name);if(i<0)return res.json({err:'Room is full or already started'});await save(db,s);return out(s,i)}
  const err=E.act(s,+b.me,b.a);
  if(err)return res.json({err});
  await save(db,s);out(s,+b.me);
 }catch(e){
  console.error('Room API error:',e);
  res.status(500).json({err:e.code=='DB_NOT_CONFIGURED'?e.message:'Database request failed. Check the Vercel function logs.'});
 }};
