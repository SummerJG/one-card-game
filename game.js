const suits=["spades","hearts","clubs","diamonds"],suitNames={spades:"♠ 스페이드",hearts:"♥ 하트",clubs:"♣ 클로버",diamonds:"♦ 다이아몬드"},ranks=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
let ps=[],deck=[],pile=[],turn=0,dir=1,deal=7,active,lock=false,drew=false;
const $=x=>document.getElementById(x),url=c=>"assets/cards.svg#"+(c.joker||c.rank+"_"+c.suit);
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function newDeck(){let a=[];suits.forEach(s=>ranks.forEach(r=>a.push({suit:s,rank:r})));a.push({joker:"joker_red"},{joker:"joker_black"});return shuffle(a)}
function draw(p){if(!deck.length&&pile.length>1){let top=pile.pop();deck=shuffle(pile);pile=[top]}if(deck.length){ps[p].hand.push(deck.pop());return true}return false}
function can(c){let t=pile.at(-1);return !!c.joker||!!t.joker||c.rank===t.rank||c.suit===active}
function next(){turn=(turn+dir+4)%4;drew=false}
function render(){
 $("top").src=url(pile.at(-1));$("turn").textContent=turn?"AI "+ps[turn].name+" 차례":"내 차례";
 $("opponents").textContent=ps.slice(1).map(p=>p.name+" "+p.hand.length+"장").join("　");
 $("count").textContent=ps[0].hand.length+"장";$("hand").innerHTML="";
 ps[0].hand.forEach((c,i)=>{let b=document.createElement("button");b.className="card "+(can(c)?"playable":"");b.disabled=turn!==0||lock||!can(c);let im=document.createElement("img");im.src=url(c);b.append(im);b.onclick=()=>play(0,i);$("hand").append(b)});
 $("draw").disabled=turn!==0||lock||drew||ps[0].hand.some(can);$("pass").disabled=turn!==0||lock||!drew;
}
function announce(t,after){lock=true;$("toast").innerHTML=t;$("toast").hidden=false;$("toast").onclick=()=>{$("toast").hidden=true;lock=false;if(after)after();render();if(turn)setTimeout(ai,450)}}
function chooseSuit(p){if(p!==0)return best(ps[p].hand);let raw=prompt("바꿀 무늬를 입력하세요: 하트 / 다이아몬드 / 스페이드 / 클로버","하트")||"하트";return raw.includes("다이")?"diamonds":raw.includes("스페")?"spades":raw.includes("클로")?"clubs":"hearts"}
function play(p,i){if(lock||!can(ps[p].hand[i]))return;let c=ps[p].hand.splice(i,1)[0];pile.push(c);let msg="",skip=false,attacked=(p+dir+4)%4;
 if(c.joker){for(let n=0;n<5;n++)draw(attacked);active=p?best(ps[p].hand):chooseSuit(p);msg="조커 공격 · 5장 뽑기";skip=true}
 else if(c.rank==="2"){draw(attacked);draw(attacked);msg="2장 공격";skip=true}
 else if(c.rank==="A"){msg="순서 건너뛰기";skip=true}
 else if(c.rank==="K"){dir*=-1;msg="방향전환"}
 else if(c.rank==="J"){active=chooseSuit(p);msg="무늬 변경 · "+suitNames[active]}
 else active=c.suit;
 if(!ps[p].hand.length){alert(ps[p].name+" 승리!");location.reload();return}
 if(skip)next();next();render();
 if(msg)announce(msg);else if(turn)setTimeout(ai,450);
}
function best(h){let count={};h.forEach(c=>{if(c.suit)count[c.suit]=(count[c.suit]||0)+1});return Object.keys(count).sort((a,b)=>count[b]-count[a])[0]||"hearts"}
function ai(){if(!turn||lock)return;let i=ps[turn].hand.findIndex(can);if(i<0){draw(turn);i=ps[turn].hand.findIndex(can);if(i<0){next();render();if(turn)setTimeout(ai,450);return}}play(turn,i)}
function start(){deck=newDeck();ps=["나","민트","코코아","라떼"].map(name=>({name,hand:[]}));for(let n=0;n<deal;n++)ps.forEach(p=>p.hand.push(deck.pop()));let first=deck.pop();while(first.joker||["A","2","J","K"].includes(first.rank)){deck.unshift(first);first=deck.pop()}pile=[first];active=first.suit;turn=0;dir=1;drew=false;$("setup").hidden=true;$("game").hidden=false;render()}
document.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>deal=+b.dataset.n);
$("start").onclick=start;
$("draw").onclick=()=>{if(turn!==0||drew||ps[0].hand.some(can))return;drew=draw(0);render();if(drew&& !ps[0].hand.some(can))$("status").textContent="낼 수 있는 카드가 없어 턴을 넘기세요."};
$("pass").onclick=()=>{if(turn!==0||!drew)return;next();render();if(turn)setTimeout(ai,450)};
$("one").onclick=()=>{$("status").textContent=ps[0].hand.length===1?"원카드 선언!":"카드가 한 장일 때 선언하세요."};
