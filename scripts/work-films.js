/* Frame-addressable vector films. Figures, resumes, and package names are illustrative. */
const K = { bg:"#0b0e14", panel:"#151c29", edge:"#344055", ink:"#f5f7fb",
  muted:"#aab6c9", blue:"#7890ff", royal:"#3856ff", mint:"#8ce8c7", warm:"#e2a48a" };
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x=clamp(x); return x*x*(3-2*x); };
const at = (t,a,b) => ease((t-a)/(b-a));
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const R = (x,y,w,h,c,r=0,stroke="none",extra="") =>
  `<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${c}" stroke="${stroke}" ${extra}/>`;
const P = (d,c,w=1,extra="") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const L = (x,y,X,Y,c=K.edge,w=1,extra="") => P(`M${x} ${y}L${X} ${Y}`,c,w,extra);
const T = (x,y,s,size=19,c=K.ink,weight=500,extra="") =>
  `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${weight}" xml:space="preserve" ${extra}>${esc(s)}</text>`;
const O = (x,y,r,c,extra="") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
const G = (body,extra="") => `<g ${extra}>${body}</g>`;
const mono = 'font-family="Consolas,monospace"';
const fade = (body, opacity, dy=14) => opacity < 0.02 ? "" :
  G(body, `opacity="${opacity.toFixed(3)}" transform="translate(0 ${((1-opacity)*dy).toFixed(1)})"`);
const box = (x,y,w,h,fill="url(#surface)",r=14) =>
  R(x+3,y+7,w,h,"#070a10",r) + R(x,y,w,h,fill,r,K.edge) + L(x+r,y+1,x+w-r,y+1,"#46526a");
const chip = (x,y,label,c=K.blue) => {
  const w=label.length*8.2+28;
  return R(x,y,w,28,"#222d40",14,K.edge)+O(x+12,y+14,4,c)+T(x+22,y+19,label,14,K.ink,600);
};
const typed = (s,p) => s.slice(0,Math.floor(s.length*clamp(p)));
const tick = (x,y,p,c=K.mint) => p<0.02?"":G(
  O(x,y,10,"#17352c")+P(`M${x-5} ${y}l3.2 3.2 6.2-7`,c,2.2,'stroke-linecap="round" stroke-linejoin="round"'),
  `opacity="${p}"`);
function productMark(name,x,y,c) {
  const marks={
    "Career Copilot":R(0,1,17,22,"none",3,c)+L(4,8,13,8,c,2)+L(4,13,13,13,c,2)+L(4,18,10,18,c,2),
    "Prompt LAB":P("M7 4L1 12L7 20 M17 4L23 12L17 20 M14 2L10 22",c,2.5,'stroke-linecap="round" stroke-linejoin="round"'),
    "Stockwise":L(1,20,23,20,c,2)+L(5,17,5,11,c,3)+L(12,17,12,5,c,3)+L(19,17,19,2,c,3),
    "Vision Guard AI":P("M1 7V2H7 M17 2H23V7 M23 17V22H17 M7 22H1V17",c,2)+O(12,12,4,"none",`stroke="${c}" stroke-width="2"`),
    "AegisNode":P("M12 2L3 6.2V12c0 4.6 3.5 7.8 9 9.4 5.5-1.6 9-4.8 9-9.4V6.2Z",c,1.8)+P("M8 12.2l2.6 2.6 5-5.4",c,1.8,'stroke-linecap="round" stroke-linejoin="round"')
  };
  return G(marks[name]||"",`transform="translate(${x} ${y})"`);
}
function cursor(x,y,opacity=1,press=0) {
  return G(`<path d="M0 0L8 30L15 20L25 27L29 22L19 15L31 12Z" fill="#080b12" opacity=".45" transform="translate(2 3)"/>
    <path d="M0 0L8 30L15 20L25 27L29 22L19 15L31 12Z" fill="#f7f9fc" stroke="#111826" stroke-width="2" stroke-linejoin="round"/>`,
    `opacity="${opacity}" transform="translate(${x} ${y}) scale(${1-.16*press})"`);
}
function pointer(t,a,b,x,y,X,Y) {
  const p=at(t,a,b), arc=Math.sin(p*Math.PI)*28;
  const press=Math.max(0,1-Math.abs(t-b-.08)/.12);
  return cursor(x+(X-x)*p,y+(Y-y)*p-arc,at(t,a,a+.16)*(1-at(t,b+.55,b+.85)),press) +
    (press>0 ? O(X,Y,8+16*(1-press),"none",`stroke="${K.blue}" stroke-width="2" opacity="${press}"`) : "");
}
function base(name,descriptor,t,steps,accent=K.blue) {
  const themes={
    "Career Copilot":["#17243b","#0b1220"],
    "Prompt LAB":["#16302c","#0c1514"],
    "Stockwise":["#142e31","#0b171b"],
    "Vision Guard AI":["#1d3038","#0d171e"],
    "AegisNode":["#14302a","#0c1614"]
  };
  const [ambient,back]=themes[name];
  const gap=16, inner=1164, w=(inner-gap*(steps.length-1))/steps.length;
  const marks=steps.map((label,i)=>{
    const x=58+i*(w+gap);
    const active=Math.min(steps.length-1,Math.floor(t/8*steps.length))===i;
    const progress=clamp(t/8*steps.length-i);
    return R(x,686,w,3,"#354056",2)+R(x,686,w*progress,3,accent,2)+
      T(x,708,label,14,active?K.ink:K.muted,600);
  }).join("");
  return `<defs>
    <linearGradient id="surface" x2=".8" y2="1"><stop stop-color="#253045"/><stop offset="1" stop-color="#151c29"/></linearGradient>
    <linearGradient id="paper" x2=".8" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#e2e8f2"/></linearGradient>
    <linearGradient id="header" x2="1" y2="1"><stop stop-color="#1c2638"/><stop offset="1" stop-color="#0e141f"/></linearGradient>
    <linearGradient id="scan" x2="0" y2="1"><stop stop-color="${accent}" stop-opacity="0"/><stop offset="1" stop-color="${accent}" stop-opacity=".45"/></linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="0.7" y2="1"><stop stop-color="#f3f8ff"/><stop offset=".15" stop-color="#a5bdd2"/><stop offset=".37" stop-color="#526b83"/><stop offset=".56" stop-color="#a5bbcc"/><stop offset=".8" stop-color="#405467"/><stop offset="1" stop-color="#263745"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c2d9eb"/><stop offset=".22" stop-color="#607f9a"/><stop offset=".48" stop-color="#263c54"/><stop offset=".54" stop-color="#597b96"/><stop offset="1" stop-color="#182c3e"/></linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#596b75"/><stop offset=".28" stop-color="#384753"/><stop offset="1" stop-color="#28343e"/></linearGradient>
    <linearGradient id="bluePaint" x2=".15" y2="1"><stop stop-color="#d0e2f1"/><stop offset=".13" stop-color="#8aaad1"/><stop offset=".42" stop-color="#6887ad"/><stop offset=".57" stop-color="#aac4df"/><stop offset="1" stop-color="#415a76"/></linearGradient>
    <linearGradient id="goldPaint" x2=".15" y2="1"><stop stop-color="#f0dfbd"/><stop offset=".13" stop-color="#cfac7c"/><stop offset=".42" stop-color="#a17a4c"/><stop offset=".57" stop-color="#d6b88a"/><stop offset="1" stop-color="#735337"/></linearGradient>
    <filter id="softShadow" x="-30%" y="-50%" width="170%" height="210%"><feGaussianBlur stdDeviation="2.5"/></filter>
    <radialGradient id="light"><stop stop-color="${accent}" stop-opacity=".14"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    <linearGradient id="backdrop" x2="1" y2="1"><stop stop-color="${ambient}"/><stop offset="1" stop-color="${back}"/></linearGradient>
    <linearGradient id="beam" x2="1" y2="0"><stop stop-color="${accent}" stop-opacity="0"/><stop offset=".5" stop-color="${accent}" stop-opacity=".22"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff" stop-opacity="0"/><stop offset=".43" stop-color="#ffffff" stop-opacity="0"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".065"/><stop offset=".57" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#1c2635"/></pattern>
  </defs>` + R(0,0,1280,720,"url(#backdrop)") + R(0,0,1280,720,"url(#grid)") +
    `<ellipse cx="${220+95*Math.sin(t*.65)}" cy="80" rx="530" ry="260" fill="url(#light)"/>` +
    R(26,20,1228,654,"#090c12",20) + R(26,20,1228,654,"none",20,K.edge) +
    R(46,36,1188,60,"url(#header)",12,K.edge) + R(64,50,6,31,accent,3) +
    productMark(name,82,54,accent)+T(118,73,name,27,K.ink,700) +
    T(1210,72,descriptor,13,K.muted,600,'text-anchor="end"') + marks;
}

function career(t) {
  const accent=K.blue;
  let s=base("Career Copilot","PRIVATE WORKSPACE",t,["01  Sections","02  Evidence","03  Voice mock","04  Skill path"],accent);
  s+=box(54,115,392,520)+T(78,152,"Illustrative resume",20,K.ink,700)+T(422,152,"PDF",14,K.muted,600,'text-anchor="end"')+
    L(78,166,422,166)+R(74,180,352,400,"#090e17",10)+R(70,176,352,400,"url(#paper)",10);
  const sections=[
    ["Summary","Private resume on file"],
    ["Experience","Roles kept for evidence"],
    ["Projects","Work kept for evidence"],
    ["Skills","TypeScript  ·  React"]
  ];
  const scan=at(t,.35,2.15), sy=196+330*scan;
  sections.forEach((row,i)=>{
    const y=228+i*82, done=at(t,.55+i*.38,.85+i*.38);
    s+=T(96,y,row[0],17,"#253651",700)+T(96,y+22,row[1],13,"#52627c",600)+L(96,y+40,392,y+40,"#ccd5e2");
    s+=tick(392,y-4,done,"#1f7a5c");
  });
  s+=T(96,548,"Section check",12,"#71829b",600);
  if(t>=.35&&t<2.2) s+=R(71,sy-18,350,18,"url(#scan)")+L(71,sy,421,sy,accent,2.5);

  const evidence=1-at(t,3.85,4.15);
  const voice=at(t,3.85,4.15)*(1-at(t,5.75,6.05));
  const path=at(t,5.75,6.05);
  s+=box(462,115,470,520);
  const keywords=[
    ["TypeScript","Skills","Exact evidence",true],
    ["React","Projects","Exact evidence",true],
    ["FastAPI","Resume","No exact evidence",false]
  ];
  let ev=T(486,156,"Job description",22,K.ink,700)+T(906,156,"Scoring",14,K.muted,600,'text-anchor="end"')+
    L(486,172,908,172)+T(486,202,"Keywords stay tied to the line that contains them.",15,K.muted,500);
  keywords.forEach((row,i)=>{
    const y=236+i*92, p=at(t,.7+i*.45,1.35+i*.45);
    ev+=R(486,y,422,78,"#101826",12,K.edge)+T(506,y+28,row[0],18,K.ink,700)+
      T(506,y+52,p>.9?row[2]:"Reading sections",14,K.muted,550)+
      T(888,y+30,row[1],14,p>.9?(row[3]?K.mint:K.warm):K.muted,650,'text-anchor="end"');
    ev+=tick(860,y+48,row[3]?p:0);
    if(!row[3]&&p>.9) ev+=O(874,y+48,5,K.warm);
  });
  ev+=T(486,530,"4-pillar check  ·  evidence only",14,K.muted,600);
  s+=fade(ev,evidence,10);

  let voiceUi=T(486,156,"Live voice mock",22,K.ink,700)+L(486,172,908,172)+
    R(486,192,422,78,"#101826",12,K.edge)+T(506,218,"Practice question",13,K.muted,650)+
    T(506,246,"Walk through a recent project.",18,K.ink,600);
  for(let i=0;i<34;i++){
    const h=8+52*Math.abs(Math.sin(i*.42+t*8)*Math.sin(i*.17-t*4))*Math.sin(Math.PI*(i+1)/35);
    voiceUi+=R(490+i*12.2,360-h/2,6,h,i%4===0?K.mint:accent,3);
  }
  voiceUi+=L(490,392,900,392,"#344158")+chip(486,430,"Session live",K.mint)+
    T(908,450,"Listening",15,K.muted,600,'text-anchor="end"')+
    T(486,510,"Voice stays in the private workspace.",15,K.muted,500);
  s+=fade(voiceUi,voice,12);

  const steps=[["Gap","FastAPI has no exact evidence"],["Learning step","Path opened from that gap"],["Verified","Path checked before it is shown"]];
  let pathUi=T(486,156,"Skill-gap path",22,K.ink,700)+L(486,172,908,172);
  const grow=at(t,6.05,7.15);
  pathUi+=L(512,230,512,230+250*grow,accent,2);
  steps.forEach((row,i)=>{
    const y=220+i*120, p=at(t,6.05+i*.32,6.4+i*.32);
    pathUi+=O(512,y+16,8,p>.8?accent:"#354158")+T(540,y+10,row[0],13,K.muted,650)+T(540,y+36,row[1],18,K.ink,650);
    pathUi+=G(tick(860,y+18,1),`opacity="${p}"`);
  });
  s+=fade(pathUi,path,12);

  s+=box(948,115,278,520)+T(970,156,"Workspace",18,K.ink,700)+L(970,172,1204,172);
  ["Section check","Keyword evidence","Voice mock","Skill-gap path"].forEach((label,i)=>{
    const y=196+i*96;
    const on=(i===0&&t<1.35)||(i===1&&t>=1.35&&t<3.95)||(i===2&&t>=3.95&&t<5.9)||(i===3&&t>=5.9);
    s+=R(970,y,214,78,on?"#1b2b4a":"#121a28",12,on?accent:K.edge)+
      T(988,y+30,`0${i+1}`,13,on?accent:K.muted,700)+T(988,y+54,label,16,K.ink,650);
  });
  s+=pointer(t,3.35,3.85,1080,250,760,250);
  return s;
}

function prompt(t) {
  let s=base("Prompt LAB","OPEN PROJECT",t,["01  Vague prompt","02  Token estimate","03  Symbol rewrite"],K.mint);
  s+=box(54,115,1172,520);
  s+=R(54,115,248,520,"#121c28",14)+L(302,115,302,635);
  s+=T(74,150,"Open project",16,K.ink,700)+L(74,164,286,164);
  [["src",0],["search.ts",1],["results.ts",0]].forEach((row,i)=>{
    const y=196+i*44, on=row[1]?at(t,1.7,2.15):0;
    s+=R(68,y-22,220,38,on?"#1d3a34":"#121c28",8)+
      T(84+(row[1]?16:0),y,row[0],16,on?K.ink:K.muted,600,mono);
  });
  s+=T(74,360,"Symbols",13,K.muted,700)+L(74,372,286,372);
  ["search","query","items"].forEach((name,i)=>{
    const y=404+i*36, on=i===0?at(t,3.5,4):at(t,2.2,2.7);
    s+=O(86,y-5,4,on?K.mint:"#4d6078")+T(100,y,name,16,on?K.ink:K.muted,600,mono);
  });
  s+=T(74,560,"VS Code extension",13,K.muted,600);

  s+=R(303,116,430,519,"#0e1520")+R(303,116,430,42,"#1b2736")+
    T(320,143,"search.ts",16,K.ink,650,mono)+L(303,158,733,158);
  const lines=["export function search(","  items, query"," ) {","  const q = query.trim();","  return items.filter(","    item => item.includes(q)","  );","}"];
  lines.forEach((line,i)=>{
    const y=196+i*40;
    const hot=i===0||i===3;
    if(hot) s+=R(312,y-24,410,36,"#16332e",4,"none",`opacity="${at(t,2.3+((i===3)?0.4:0),2.8+((i===3)?0.4:0))}"`);
    s+=T(322,y,String(i+1).padStart(2,"0"),13,"#6d7d96",500,mono);
    const tokens=line.match(/\s+|[A-Za-z]+|[^\sA-Za-z]/g)||[];
    let column=0;
    tokens.forEach(token=>{
      const color=/^(export|function|const|return)$/.test(token)?K.mint:
        /^(search|query|trim|items)$/.test(token)?"#d7ecff":"#d5deea";
      s+=T(360+column*9.15,y,token,16,color,500,mono);
      column+=token.length;
    });
  });
  s+=R(303,590,430,44,"#162030")+T(320,617,"Symbol  search()",14,K.mint,650,mono);

  s+=T(762,150,"Prompt assistant",20,K.ink,700)+L(762,166,1196,166);
  s+=T(762,196,"Draft",13,K.muted,650);
  s+=R(762,208,434,64,"#0e1622",10,K.edge);
  const draft="make search better", d=at(t,.2,1.35);
  s+=T(780,246,typed(draft,d)||" ",18,K.ink,550,mono);
  if(d>0&&d<1) s+=R(780+typed(draft,d).length*10.2,228,2,20,K.mint);
  const flagged=at(t,1.45,1.85);
  s+=fade(R(762,284,168,28,"#3a2a24",14)+T(776,303,"Vague prompt",14,K.warm,700),flagged,6);

  const waste=at(t,2.05,3.15);
  s+=T(762,348,"Wasted tokens",14,K.muted,650)+T(1196,348,"Sample estimate",13,K.muted,600,'text-anchor="end"');
  s+=R(762,360,434,10,"#2a3648",5)+R(762,360,300*waste,10,K.warm,5);
  s+=fade(T(762,392,"High waste  ·  illustrative",14,K.warm,600),waste,4);

  s+=R(762,412,150,40,K.royal,9)+T(786,438,"Rewrite",16,K.ink,700);
  s+=fade(chip(928,418,"File read",K.mint),at(t,1.9,2.3),4);

  s+=T(762,484,"Rewrite against search()",14,K.muted,650);
  s+=R(762,496,434,112,"#10211c",10,"#2f5c50");
  const out=["Update search() in search.ts","so items are filtered with","query.trim()."];
  const flat=out.join(" ");
  const count=Math.floor(flat.length*at(t,3.55,6.1));
  let left=count;
  out.forEach((line,i)=>{
    const take=Math.max(0,Math.min(line.length,left));
    left-=line.length+1;
    if(take>0) s+=T(780,530+i*26,line.slice(0,take),16,K.mint,600,mono);
  });
  const providers=at(t,6.15,6.7);
  s+=fade(chip(762,618,"OpenRouter",K.mint)+chip(900,618,"Groq",K.blue)+chip(992,618,"NVIDIA",K.mint)+
    T(1196,636,"Fallback",13,K.muted,600,'text-anchor="end"'),providers,6);
  s+=pointer(t,3.15,3.55,1100,500,820,432);
  return s;
}

function stock(t) {
  let s=base("Stockwise","SAMPLE MARKET DATA",t,["01  Candles","02  Risk engine","03  Filings","04  Backtest"],K.mint);
  s+=box(54,115,760,520)+T(78,152,"Candlestick chart",22,K.ink,700)+chip(560,128,"Sample data",K.mint)+L(78,170,790,170);
  const vals=[30,34,32,38,36,35,42,40,44,47,43,46,49,48,53,51,55,52,57,60,58,62,64,61,67,65,70,73,69,75,78,74];
  const x0=100, dx=20.6, top=196, bottom=470;
  for(let i=0;i<5;i++) s+=L(96,top+i*68,790,top+i*68,"#2c384c");
  const load=at(t,.3,3.4)*vals.length;
  vals.forEach((v,i)=>{
    const p=clamp(load-i), prev=i?vals[i-1]:28, x=x0+i*dx;
    const y=448-v*3.15, py=448-prev*3.15, color=v>=prev?K.mint:K.blue;
    const bodyH=Math.max(18,Math.abs(y-py)), bodyY=(y+py)/2-bodyH/2;
    s+=G(L(x+7,bodyY-16,x+7,bodyY+bodyH+16,color,1.7)+
      R(x,bodyY,14,bodyH*p,color,2)+
      R(x,548-(12+(v*7)%28)*p,14,(12+(v*7)%28)*p,"#4d5e78",2),`opacity="${p}"`);
  });
  s+=L(96,492,790,492)+T(104,516,"Volume",12,K.muted,600)+T(790,516,"Illustrative series",12,K.muted,550,'text-anchor="end"');
  const visible=Math.min(vals.length,Math.floor(load));
  if(visible>2){
    const average=[];
    for(let i=0;i<visible;i++){
      const window=vals.slice(Math.max(0,i-4),i+1);
      average.push([x0+i*dx+7,455-window.reduce((a,b)=>a+b,0)/window.length*3.05]);
    }
    s+=P(average.map(([x,y],i)=>`${i?"L":"M"}${x} ${y}`).join(" "),"#edbd78",2,'stroke-linecap="round" stroke-linejoin="round"');
  }
  const inspect=at(t,3.5,5.2);
  if(inspect>0){
    const index=18, x=x0+index*dx+7, y=455-vals[index]*3.05;
    s+=G(P(`M${x} 190V500`,K.mint,1.4,'stroke-dasharray="4 4"')+O(x,y,5,K.mint),`opacity="${inspect}"`);
  }

  s+=box(830,115,396,520)+T(852,150,"Computed first",18,K.ink,700)+T(1204,150,"Sample",13,K.muted,600,'text-anchor="end"')+L(852,166,1204,166);
  const modules=[
    ["Risk engine","Beta   Sharpe   VaR   Monte Carlo","Tested TypeScript package",0.45,1.7],
    ["SEC filings","10-K  ·  sample issuer","Filing text, not a live quote",1.85,3.15],
    ["Screener","Export CSV","screener.csv",3.3,4.55],
    ["Backtest","Sample equity curve","AI answers use these figures",4.7,6.5]
  ];
  modules.forEach((row,i)=>{
    const y=184+i*108, p=at(t,row[3],row[4]);
    s+=R(852,y,352,96,p>.2?"#122028":"#101820",12,p>.55?"#2f5c50":K.edge);
    s+=T(870,y+26,row[0],16,K.ink,700)+T(1184,y+26,p>.92?"Ready":"…",13,p>.92?K.mint:K.muted,650,'text-anchor="end"');
    s+=T(870,y+52,row[1],14,K.muted,600);
    s+=R(870,y+66,250,6,"#2a3648",3)+R(870,y+66,250*p,6,i===3?"#edbd78":K.mint,3);
    s+=T(870,y+88,row[2],12,"#8ea0b8",500);
  });
  return s;
}

function aegis(t) {
  let s=base("AegisNode","PRE-FETCH SHIELD",t,["01  Intercept","02  OSV check","03  Typosquat","04  Registry"],K.mint);
  s+=box(54,115,760,520);
  s+=R(70,132,728,36,"#101820",8)+O(88,150,5,"#c46b5a")+O(106,150,5,"#d2b15a")+O(124,150,5,K.mint)+
    T(148,155,"Windows CLI",15,K.ink,650)+T(780,155,"npm install",13,K.muted,600,'text-anchor="end"');
  const lines=[];
  const push=(y,parts,p)=>lines.push(fade(parts.map(part=>T(part.x,y,part.t,15,part.c,part.w||550,mono)).join(""),p,8));
  push(214,[{x:92,t:"PS C:\\app>",c:"#8fb8ff",w:650}],at(t,.15,.4));
  const cmd="npm install lodash-ut1ls", typedCmd=typed(cmd,at(t,.35,1.25));
  push(250,[{x:92,t:typedCmd||" ",c:K.ink}],at(t,.35,.55));
  push(292,[{x:92,t:"Intercept before registry download",c:K.mint,w:650}],at(t,1.3,1.7));
  const scan=at(t,1.75,3.35);
  const seen=Math.round(219000*scan);
  push(334,[{x:92,t:`OSV blocklist  ${seen.toLocaleString("en-US")} / ~219,000`,c:"#d5deea"}],at(t,1.75,2.05));
  s+=fade(R(92,348,520,8,"#243044",4)+R(92,348,520*scan,8,K.mint,4),at(t,1.8,2.1),0);
  push(390,[{x:92,t:"lodash-ut1ls",c:K.ink,w:700},{x:250,t:"TYPOSQUAT",c:K.warm,w:750}],at(t,3.45,3.9));
  push(426,[{x:92,t:"0 bytes written",c:K.mint,w:700}],at(t,3.9,4.25));
  push(462,[{x:92,t:"Did you mean lodash?",c:"#d7ecff"}],at(t,4.25,4.65));
  const second=at(t,5.15,5.5);
  push(510,[{x:92,t:"npm install sample-missing-pkg",c:K.ink}],second);
  push(546,[{x:92,t:"sample-missing-pkg",c:K.ink,w:700},{x:310,t:"NOT ON REGISTRY",c:K.warm,w:750}],at(t,5.7,6.15));
  push(582,[{x:92,t:"Example package names  ·  blocked before download",c:"#8ea0b8",w:500}],at(t,6.2,6.6));
  s+=lines.join("");

  s+=box(830,115,396,520)+T(852,152,"Typosquatting detector",18,K.ink,700)+L(852,168,1204,168)+
    T(852,196,"Next.js",14,K.muted,650);
  const cards=[
    [3.5,"lodash-ut1ls","Typosquat","Did you mean lodash?"],
    [5.75,"sample-missing-pkg","Not on registry","Flagged before install"]
  ];
  cards.forEach((card,i)=>{
    const y=230+i*150, p=at(t,card[0],card[0]+.45);
    s+=fade(R(852,y,332,132,"#101820",12,K.edge)+T(872,y+32,card[1],16,K.ink,700,mono)+
      T(872,y+62,card[2],14,K.warm,700)+T(872,y+96,card[3],15,K.muted,550)+
      tick(1148,y+28,1),p,12);
  });
  s+=T(852,560,"~219,000 OSV malicious packages",14,K.muted,600);
  s+=T(852,588,"Checked on pre-fetch",14,K.mint,650);
  return s;
}

function vision(t) {
  let s=base("Vision Guard AI","PLAIN-ENGLISH CCTV",t,["01  YOLO11","02  BoT-SORT","03  Event graph","04  Refusal"]);
  s+=box(54,115,1172,520);
  const x=78,y=148,w=760,h=360;
  s+=R(x,y,w,h,"#162333",12);
  s+=`<clipPath id="viewport"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath>`;
  let road=R(x,y,w,h,"#586b73")+
    `<path d="M78 148H838V270L78 314Z" fill="#657b73"/>
    <path d="M78 316L838 250V430L78 508Z" fill="url(#road)"/>
    <path d="M78 308L838 242V256L78 322Z" fill="#8d9a9e"/>`;
  for(let i=0;i<8;i++){
    const X=120+i*90, Y=400-(i*8);
    road+=L(X,Y,X+42,Y-4,"#d5dee2",3);
  }
  const travel=at(t,.15,7.2);
  [{x:120+520*travel,lane:0,id:"01"},{x:700-420*travel,lane:1,id:"02"}].forEach((car,i)=>{
    const X=car.x, Y=car.lane?455-(X-78)*.05:372-(X-78)*.05;
    road+=G(`<ellipse cx="40" cy="24" rx="42" ry="10" fill="#111c26" opacity=".55"/>
      <path d="M4 6h72l8 10v8H8z" fill="url(#${i?"goldPaint":"bluePaint"})" stroke="#263642"/>`,
      `transform="translate(${X} ${Y})"`);
    const p=at(t,.7+i*.45,1.35+i*.45);
    if(p>0) road+=G(R(X-8,Y-8,100,48,"none",4,i?K.mint:K.blue,'stroke-width="2"')+
      T(X,Y-14,i?"BoT-SORT":"YOLO11",13,K.ink,650),`opacity="${p}"`);
  });
  s+=G(road,'clip-path="url(#viewport)"')+R(x,y,w,h,"none",12,K.edge);
  const q="person with a bag in the crosswalk";
  s+=R(94,162,430,30,"#101820",8)+T(108,182,typed(q,at(t,.3,2.1))||"Search footage",15,K.ink,550);

  s+=R(860,148,340,360,"#101820",12,K.edge)+T(880,180,"Event graph",18,K.ink,700)+L(880,194,1180,194);
  [["YOLO11","People and vehicles"],["BoT-SORT","Identity held on track"],["Timestamp","Crosswalk entry"]].forEach((row,i)=>{
    const y=220+i*70, p=at(t,.8+i*.7,1.4+i*.7);
    s+=O(896,y,5,p>.8?K.mint:"#445268")+T(912,y+5,row[0],15,K.ink,700)+T(912,y+26,row[1],13,K.muted,500);
    if(i<2) s+=L(896,y+14,896,y+52,"#314258",1,`opacity="${p}"`);
  });
  const refused=at(t,5.3,5.8);
  s+=fade(R(878,430,304,64,"#2a2422",10,"#6a5348")+
    T(894,454,"Did a cyclist run a red light?",13,K.ink,600)+
    T(894,476,"No stored evidence",14,K.warm,700),refused,8);
  s+=T(80,548,"Illustrative footage",13,K.muted,600)+
    T(838,548,"Refuses a claim the graph cannot support",14,K.muted,550,'text-anchor="end"');
  return s;
}

window.drawWorkFilm = (slug, fraction) => {
  const draw={"career-copilot":career,"prompt-lab":prompt,stockwise:stock,"vision-guard-ai":vision,aegisnode:aegis}[slug];
  if(!draw) throw new Error("Unknown motion study");
  const t=clamp(fraction)*8, reset=at(t,7.4,8);
  const svg = (content,opacity=1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" style="position:absolute;inset:0;opacity:${opacity}">${content}</svg>`;
  document.getElementById("frame").innerHTML = svg(draw(t)) + (reset>0?svg(draw(0),reset):"");
};
