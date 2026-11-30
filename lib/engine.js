const raw='S:Start|c:Singapore:3000:0|c:Malaysia:1500:0|u:Railways:9500|c:China:4500:0|u:Petroleum:5500|c:Saudi Arabia:5500:1|H:Chance|c:India:4500:1|J:Jail|c:Australia:3300:2|U:UNO|c:Hong Kong:2000:2|c:Mexico:4000:3|u:Roadways:3500|T:Travelling Duty|c:USA:8500:3|c:Japan:2500:2|P:Party House|c:Italy:3500:4|H:Chance|c:Brazil:2500:5|c:Switzerland:3500:4|D:Custom Duty|u:Airways:10500|c:Germany:3500:4|c:Canada:4000:3|R:Resort|c:Egypt:3200:6|u:Satellite:2000|c:Iran:2500:1|c:France:2500:5|U:UNO|u:Waterways:9500|c:Iraq:5000:6|c:England:2500:5';
const TILES=raw.split('|').map(x=>{const a=x.split(':');return{k:a[0],n:a[1],p:+a[2]||0,g:a[3]==null?-1:+a[3]}});
// Cards are picked by the dice total, as printed on the board. s: j=jail, a=collect from all, p=lose passport
const CHANCE={2:['Loss in share market',-2000],4:['Fine for wrong driving',-1000],6:['House repair',-1500],8:['Loss due to fire in godown',-3000],10:['Go to jail',0,'j'],12:['Car repair',-200],3:['Lottery prize',2500],5:['Crossword prize',1000],7:['Collect rent from each player',100,'a'],9:['Jackpot',2000],11:['Best export prize',1500]};
const UNO={3:['Go to jail',0,'j'],5:['School and medical fees',-2500],7:['Passport submitted: no rent for 6 rounds',0,'p'],9:['General repair (no houses yet)',0],11:['Insurance premium',-1500],2:['Anniversary: collect from each player',500,'a'],4:['Beauty contest prize',2500],6:['Income tax refund',2000],8:['Party house: collect from each player',200,'a'],10:['Interest on shares',1500],12:['Sale of stocks',3000]};
const clean=n=>String(n||'Player').replace(/[<>&"'`]/g,'').trim().slice(0,12)||'Player';
const log=(s,m)=>{s.log.unshift(m);s.log=s.log.slice(0,8)};
const newPlayer=n=>({name:clean(n),pos:0,cash:25000,jail:0,noRent:0,out:false});
const newRoom=(code,name)=>({code,v:0,players:[newPlayer(name)],own:Array(TILES.length).fill(null),cur:0,phase:'lobby',dice:[0,0],log:['Room created.']});
const join=(s,name)=>{if(s.phase!='lobby'||s.players.length>=6)return -1;s.players.push(newPlayer(name));return s.players.length-1};
function pay(s,p,a,to){p.cash-=a;if(to)to.cash+=a;
 if(p.cash<0){const i=s.players.indexOf(p);p.out=true;s.own=s.own.map(o=>o===i?null:o);log(s,p.name+' is bankrupt and out.')}}
function collectAll(s,p,a){s.players.forEach(q=>{if(q!==p&&!q.out)pay(s,q,a,p)})}
const owned=(s,i)=>TILES.filter((t,j)=>t.k=='c'&&s.own[j]===i).length;
function rent(s,j){const t=TILES[j];let r=Math.round(t.p/10);
 if(t.k=='c'&&TILES.every((x,m)=>x.g!=t.g||x.k!='c'||s.own[m]===s.own[j]))r*=2;return r}
function jail(s,p){p.pos=9;p.jail=3;log(s,p.name+' goes to jail.')}
function card(s,p,t,tab){const c=tab[t];if(!c)return;log(s,p.name+': '+c[0]+(c[1]?' ($'+Math.abs(c[1])+')':'')+'.');
 if(c[2]=='j')jail(s,p);else if(c[2]=='a')collectAll(s,p,c[1]);else if(c[2]=='p')p.noRent=6;
 else if(c[1]>0)p.cash+=c[1];else if(c[1]<0)pay(s,p,-c[1],null)}
function land(s,p,total){const t=TILES[p.pos],me=s.players.indexOf(p);s.phase='end';
 if(t.k=='c'||t.k=='u'){const o=s.own[p.pos];
  if(o==null){if(p.cash>=t.p)s.phase='buy';else log(s,p.name+' can’t afford '+t.n+'.')}
  else if(o!==me){const ow=s.players[o];
   if(ow.noRent>0)log(s,ow.name+' has no passport and collects no rent.');
   else{const r=rent(s,p.pos);log(s,p.name+' pays $'+r+' rent to '+ow.name+'.');pay(s,p,r,ow)}}}
 else if(t.k=='H')card(s,p,total,CHANCE);
 else if(t.k=='U')card(s,p,total,UNO);
 else if(t.k=='D'){const a=Math.min(100*owned(s,me),1000);log(s,p.name+' pays $'+a+' custom duty.');pay(s,p,a,null)}
 else if(t.k=='T'){const a=Math.min(50*owned(s,me),500);log(s,p.name+' pays $'+a+' travelling duty.');pay(s,p,a,null)}
 else if(t.k=='P'){log(s,p.name+' collects $200 from each player at the Party House.');collectAll(s,p,200)}
 else if(t.k=='R'){const n=s.players.filter(q=>q!==p&&!q.out).length;log(s,p.name+' pays $200 to each player at the Resort.');
  s.players.forEach(q=>{if(q!==p&&!q.out)pay(s,p,200,q)})}
 else if(t.k=='J')log(s,p.name+' is just visiting jail.')}
function next(s){const al=s.players.filter(p=>!p.out);
 if(al.length==1){s.phase='over';log(s,al[0].name+' wins the game!');return}
 const c=s.players[s.cur];if(c.noRent>0)c.noRent--;
 do{s.cur=(s.cur+1)%s.players.length}while(s.players[s.cur].out);
 s.phase='roll'}
function act(s,i,a){const p=s.players[i];if(!p)return'You are not in this game';
 if(a=='start'){if(i!==0||s.phase!='lobby'||s.players.length<2)return'Cannot start yet';s.phase='roll';s.cur=0;log(s,'Game started.');return}
 if(s.phase=='lobby'||s.phase=='over'||s.cur!==i)return'Not your turn';
 if(a=='roll'&&s.phase=='roll'){const d=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)],t=d[0]+d[1];s.dice=d;
  if(p.jail>0){if(t==12){p.jail=0;log(s,p.name+' rolled 12 and is out of jail.')}
   else{p.jail--;log(s,p.name+' stays in jail.');s.phase='end';return}}
  const o=p.pos;p.pos=(o+t)%TILES.length;
  if(p.pos<o){p.cash+=1500;log(s,p.name+' passed Start and collects $1500.')}
  land(s,p,t)}
 else if(a=='payjail'&&s.phase=='roll'&&p.jail>0){p.cash-=500;p.jail=0;log(s,p.name+' paid $500 and left jail.')}
 else if(a=='buy'&&s.phase=='buy'){const t=TILES[p.pos];p.cash-=t.p;s.own[p.pos]=i;s.phase='end';log(s,p.name+' bought '+t.n+' for $'+t.p+'.')}
 else if(a=='skip'&&s.phase=='buy')s.phase='end';
 else if(a=='end'&&s.phase=='end')next(s);
 else return'Not allowed right now'}
module.exports={TILES,newRoom,join,act};
