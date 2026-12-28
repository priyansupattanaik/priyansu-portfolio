/* Frame-addressable vector films. All data and artwork are illustrative. */
const K = { bg:"#0b0e14", panel:"#151c29", edge:"#344055", ink:"#f5f7fb",
  muted:"#aab6c9", blue:"#7890ff", royal:"#3856ff", mint:"#8ce8c7" };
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
const box = (x,y,w,h,fill="url(#surface)",r=14) =>
  R(x+3,y+7,w,h,"#070a10",r) + R(x,y,w,h,fill,r,K.edge) + L(x+r,y+1,x+w-r,y+1,"#46526a");
const chip = (x,y,label,c=K.blue) => {
  const w=label.length*9+30;
  return R(x,y,w,30,"#222d40",15,K.edge)+O(x+13,y+15,4,c)+T(x+23,y+21,label,15,K.ink,600);
};
const typed = (s,p) => s.slice(0,Math.floor(s.length*clamp(p)));
function productMark(name,x,y,c) {
  const marks={
    "Career Copilot":R(0,1,17,22,"none",3,c)+L(4,8,13,8,c,2)+L(4,13,13,13,c,2)+L(4,18,10,18,c,2),
    "Prompt LAB":P("M7 4L1 12L7 20 M17 4L23 12L17 20 M14 2L10 22",c,2.5,'stroke-linecap="round" stroke-linejoin="round"'),
    "Stockwise":L(1,20,23,20,c,2)+L(5,17,5,11,c,3)+L(12,17,12,5,c,3)+L(19,17,19,2,c,3),
    "Vision Guard AI":P("M1 7V2H7 M17 2H23V7 M23 17V22H17 M7 22H1V17",c,2)+O(12,12,4,"none",`stroke="${c}" stroke-width="2"`)
  };
  return G(marks[name]||"",`transform="translate(${x} ${y})"`);
}
function cursor(x,y,opacity=1,press=0) {
  return G(`<path d="M0 0L8 30L15 20L25 27L29 22L19 15L31 12Z" fill="#080b12" opacity=".45" transform="translate(2 3)"/>
    <path d="M0 0L8 30L15 20L25 27L29 22L19 15L31 12Z" fill="#f7f9fc" stroke="#111826" stroke-width="2" stroke-linejoin="round"/>`,
    `opacity="${opacity}" transform="translate(${x} ${y}) scale(${1-.16*press})"`);
}
function pointer(t,a,b,x,y,X,Y) {
  const p=at(t,a,b), arc=Math.sin(p*Math.PI)*32;
  const press=Math.max(0,1-Math.abs(t-b-.08)/.12);
  return cursor(x+(X-x)*p,y+(Y-y)*p-arc,at(t,a,a+.16)*(1-at(t,b+.65,b+.95)),press) +
    (press>0 ? O(X,Y,8+18*(1-press),"none",`stroke="${K.blue}" stroke-width="2" opacity="${press}"`) : "");
}
function base(name,descriptor,t,steps,accent=K.blue) {
  const themes={
    "Career Copilot":["#17243b","#0b1220"],
    "Prompt LAB":["#24213c","#100f1c"],
    "Stockwise":["#142e31","#0b171b"],
    "Vision Guard AI":["#1d3038","#0d171e"]
  };
  const [ambient,back]=themes[name];
  const marks=steps.map((label,i)=>{
    const x=58+i*390, active=Math.min(steps.length-1,Math.floor(t/8*steps.length))===i;
    const progress=clamp(t/8*steps.length-i);
    return R(x,686,360,3,"#354056",2)+R(x,686,360*progress,3,accent,2)+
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
    O(991,66,3+Math.sin(t*3)*.7,accent)+
    T(1004,72,descriptor,14,K.muted,600) + marks;
}
function career(t) {
  let s=base("Career Copilot","WORKFLOW PREVIEW",t,["01  Resume","02  Role match","03  Interview"]);
  s+=box(54,115,446,529)+T(78,153,"Resume.pdf",22,K.ink,700)+T(470,153,"PDF",15,K.muted,600,'text-anchor="end"')+
    L(78,168,476,168)+R(84,184,386,430,"#090e17",10)+R(79,178,386,430,"url(#paper)",10);
  s+=R(105,205,52,52,"#c4d1e6",26)+O(131,224,9,"#8496b2")+P("M116 244q15-17 30 0","#8496b2",7,'stroke-linecap="round"')+
    T(171,223,"Alex Morgan",19,"#344765",750)+T(171,245,"Product engineer",13,"#64748e",600)+
    L(105,270,435,270,"#aebbd0");
  const sections=["Summary","Experience","Projects","Skills"];
  const resumeLines=[
    ["Product engineer focused on accessible tools","and reliable user experiences."],
    ["Frontend engineer · 2023–2025","Built component libraries and data views."],
    ["Analytics workspace · 2024","Designed reporting and interaction flows."],
    ["TypeScript  /  React  /  Testing","Design systems  /  Data visualization"]
  ];
  const scan=at(t,1.15,3.25), sy=278+315*scan;
  sections.forEach((label,i)=>{
    const y=291+i*76;
    s+=T(106,y,label,17,"#253651",700)+
      T(106,y+19,resumeLines[i][0],12,"#435571",600)+
      T(106,y+36,resumeLines[i][1],12,"#586983",500)+L(106,y+49,433,y+49,"#ccd5e2");
    const done=at(t,1.15+i*.47,1.42+i*.47);
    if(done>0) s+=G(O(431,y-5,10,"#d0f4e6")+P(`M425 ${y-5}l4 4 7-8`,"#237b60",2.5,'stroke-linecap="round" stroke-linejoin="round"'),`opacity="${done}"`);
  });
  s+=T(106,593,"Page 1 of 1",11,"#71829b",550)+
    T(433,593,"PDF",11,"#71829b",550,'text-anchor="end"');
  if(t>=1.15 && t<3.25) s+=R(80,sy-22,384,22,"url(#scan)",0)+L(80,sy,464,sy,K.blue,3);
  s+=box(522,115,704,529);
  const result=at(t,2.2,3.2), interview=at(t,4.75,5.35);
  s+=G(T(558,163,"Role match",27,K.ink,700)+L(558,181,1190,181)+
    T(558,230,"Analyze the resume against a role.",21,K.muted)+
    R(558,255,632,215,"#111a28",12,K.edge)+T(580,288,"Example role requirements",17,K.muted,650)+
    ["Component development","TypeScript experience","Data visualization"].map((label,i)=>{
      const y=325+i*46;
      return O(586,y-5,5,"#526078")+T(602,y,label,18,K.ink,550)+
        T(1166,y,"Pending",14,K.muted,550,'text-anchor="end"')+
        (i<2?L(580,y+13,1168,y+13,"#303b4e"):"");
    }).join("")+
    R(558,509,236,54,K.royal,10)+T(582,543,"Analyze resume",20,K.ink,700),
    `opacity="${1-at(t,1.05,1.35)}"`);
  const reading=at(t,1.05,1.35)*(1-result);
  if(reading>0) s+=G(T(558,163,"Role match",27,K.ink,700)+L(558,181,1190,181)+
    T(558,255,"Reading resume",24,K.ink,650)+R(558,281,600,10,"#344158",5)+
    R(558,281,600*scan,10,K.blue,5)+T(558,327,"Extracting section evidence",18,K.muted),
    `opacity="${reading}"`);
  if(result>0) {
    const ring=at(t,2.4,4.25), circ=414.7;
    let r=T(558,163,"Role match",27,K.ink,700)+L(558,181,1190,181)+
      `<g transform="translate(695 335)"><circle r="66" fill="none" stroke="#354158" stroke-width="15"/>
      <circle r="66" fill="none" stroke="${K.blue}" stroke-width="15" stroke-linecap="round"
        stroke-dasharray="${circ*ring*.89} ${circ}" transform="rotate(-90)"/></g>`;
    r+=G(O(748,388,14,"#21483f")+P("M741 388l5 5 9-11",K.mint,3,'stroke-linecap="round" stroke-linejoin="round"'),`opacity="${at(t,3.65,4.15)}"`);
    r+=T(695,343,`${Math.round(89*ring)}%`,26,K.ink,750,'text-anchor="middle"');
    ["Evidence","Keywords","Fit"].forEach((label,i)=>{
      const y=265+i*65, p=at(t,2.65+i*.28,3.7+i*.28);
      r+=T(806,y,label,18,K.muted,600)+T(1159,y,`${Math.round((68+i*11)*p)}%`,16,K.ink,650,'text-anchor="end"')+
        R(806,y+11,353,9,"#344158",5)+R(806,y+11,(242+i*38)*p,9,i===2?K.mint:K.blue,5);
    });
    r+=T(622,438,ring>.94?"Match ready":"Matching…",19,K.ink,650)+
      R(558,509,236,54,K.royal,10)+T(583,543,"Practice",20,K.ink,700);
    r+=G(R(806,467,353,93,"#111b29",10,K.edge)+T(822,492,"Matched skills",15,K.muted,650)+
      chip(822,506,"React",K.mint)+chip(911,506,"TypeScript",K.blue),
      `opacity="${at(t,3.35,4.05)}"`);
    r+=G(T(806,589,"Evidence source",14,K.muted,600)+
      T(932,589,"Experience · Projects",15,K.mint,600),
      `opacity="${at(t,3.65,4.25)}"`);
    r+=G(T(558,220,"Product engineer  ·  Example role",17,K.muted,600)+
      L(558,234,1190,234,"#344158"),`opacity="${at(t,2.6,3.2)}"`);
    s+=G(r,`opacity="${result*(1-interview)}" transform="translate(${(1-result)*38} 0)"`);
  }
  if(interview>0) {
    let r=T(558,163,"Interview practice",27,K.ink,700)+L(558,181,1190,181)+
      R(558,214,632,82,"#101724",12,K.edge)+T(580,245,"Practice question",16,K.muted,600)+
      T(580,273,"Walk through a recent project.",21,K.ink,600)+T(558,359,"Audio preview",18,K.muted,600);
    for(let i=0;i<49;i++){
      const h=8+64*Math.abs(Math.sin(i*.34+t*9)*Math.sin(i*.13-t*5))*Math.sin(Math.PI*(i+1)/50);
      r+=R(560+i*12.5,426-h/2,6,h,i%5===0?K.mint:K.blue,3);
    }
    const playhead=560+600*at(t,5.35,7.4);
    r+=L(560,466,1168,466,"#344158",1)+
      L(playhead,386,playhead,470,K.mint,1.5)+O(playhead,466,3,K.mint);
    for(let i=0;i<13;i++) r+=L(560+i*50,466,560+i*50,471,"#63718a");
    const segments=[[0,0.19],[0.24,0.43],[0.48,0.72],[0.77,0.96]];
    segments.forEach(([a,b],i)=>{
      const width=600*(b-a), x=560+600*a;
      r+=R(x,479,width,5,"#344158",2)+R(x,479,width*clamp((spokenSegment(t)-a)/(b-a)),5,
        i%2?K.blue:K.mint,2);
    });
    r+=chip(558,510,"Practice active",K.mint);
    const transcript="I built a reporting workspace for product teams.";
    const spoken=at(t,5.55,7.35);
    r+=L(558,557,1190,557)+T(558,582,"Practice transcript",15,K.muted,650)+
      T(558,615,typed(transcript,spoken),19,K.ink,550);
    if(spoken>0&&spoken<1) r+=R(558+typed(transcript,spoken).length*9.3,600,2,19,K.mint);
    r+=T(1190,359,`00:${String(Math.max(0,Math.floor(t-5))).padStart(2,"0")}`,16,K.muted,600,
      'text-anchor="end" font-family="Consolas,monospace"');
    s+=G(r,`opacity="${interview}" transform="translate(0 ${(1-interview)*18})"`);
  }
  s+=pointer(t,.25,1.03,1055,594,744,533)+pointer(t,4.28,5.03,1015,583,740,533);
  return s;
}
const spokenSegment = t => at(t,5.55,7.35);
function prompt(t) {
  let s=base("Prompt LAB","WORKFLOW PREVIEW",t,["01  Draft","02  Read context","03  Rewrite"]);
  s+=box(54,115,1172,529)+R(54,115,260,529,"#151e2b",14)+L(314,115,314,644)+
    T(78,153,"Project files",22,K.ink,700)+L(78,169,290,169);
  ["src","  search.ts","  results.ts","  index.ts"].forEach((label,i)=>{
    const y=208+i*48, selected=i===1?at(t,2.15,2.7):0;
    s+=R(68,y-27,232,40,selected>0?"#293c61":"#151e2b",8)+
      R(82+(i?13:0),y-17,13,17,i?K.blue:"#8192af",3)+T(107+(i?13:0),y,label.trim(),18,K.ink,600,mono);
  });
  s+=L(83,192,83,359,"#354258")+L(98,231,98,351,"#354258")+
    L(78,419,290,419)+T(78,449,"Workspace",16,K.muted,650)+
    O(88,477,5,K.mint)+T(102,483,"Context available",15,K.muted,550)+
    T(78,521,"3 source files",15,"#8293ad",500);
  const contextReady=at(t,2.15,3.15);
  s+=G(R(72,540,226,83,"#1d2b3e",8,K.edge)+T(84,562,"Context window",14,K.muted,600)+
    T(84,587,"search.ts",16,K.ink,600,mono)+R(84,601,198,4,"#354258",2)+
    R(84,601,142*contextReady,4,K.mint,2),`opacity="${contextReady}"`);
  s+=R(315,116,455,528,"#101722",0)+R(315,116,455,48,"#202b3b",0)+
    T(338,147,"search.ts",18,K.ink,650,mono)+L(315,165,770,165);
  const lines=["export function search(","  items, query"," ) {","  const q = query.trim();","  return items.filter(","    item => item.includes(q)", "  );","}"];
  const highlight=at(t,2.15,2.8);
  lines.forEach((line,i)=>{
    const y=201+i*42;
    const selection=at(t,2.15+(i-3)*.19,2.55+(i-3)*.19);
    if(i>=3&&i<=5) s+=R(322,y-25,440,37,"#263d61",4,"none",`opacity="${selection}"`)+
      R(322,y-25,3,37,K.blue,1,"none",`opacity="${selection}"`);
    s+=T(338,y,String(i+1).padStart(2,"0"),15,"#75839b",500,mono);
    const tokens=line.match(/\s+|[A-Za-z]+|[^\sA-Za-z]/g)||[];
    let column=0;
    tokens.forEach(token=>{
      const color=/^(export|function|const|return)$/.test(token)?K.blue:
        /^(query|trim|filter|includes)$/.test(token)?K.mint:"#d8e1ef";
      s+=T(377+column*10.24,y,token,17,color,500,mono);
      column+=token.length;
    });
    if(i===3) s+=R(375+column*10.24,y-17,2,21,K.blue,0,"none",
      `opacity="${highlight*(.55+.45*Math.cos(t*8))}"`);
  });
  const context=at(t,2.2,3.25);
  s+=G(R(328,535,426,55,"#1d2b3e",7,K.edge)+
    O(344,552,4,K.mint)+T(357,557,"Selected context",14,K.muted,650)+
    T(344,580,"search.ts  ·  lines 04–06",15,K.ink,550,mono)+
    R(680,547,58,4,"#344158",2)+R(680,547,58*context,4,K.mint,2),
    `opacity="${context}" transform="translate(0 ${(1-context)*8})"`);
  s+=R(315,599,455,45,"#192334")+L(315,599,770,599)+
    O(337,621,4,K.mint)+T(349,627,"TypeScript",15,K.muted,600)+
    T(748,627,"UTF-8",15,K.muted,550,'text-anchor="end"');
  s+=L(770,115,770,644)+T(796,153,"Prompt assistant",23,K.ink,700)+L(796,169,1198,169);
  s+=T(796,202,"Draft",17,K.muted,650)+R(796,216,402,112,"#0e1622",10,K.edge);
  const draft="Improve search results", d=at(t,.25,1.75);
  s+=T(815,253,typed(draft,d),21,K.ink,600,mono);
  if(d<1) s+=R(815+typed(draft,d).length*12.6,235,2,24,K.blue);
  s+=R(796,345,190,44,K.royal,9)+T(820,374,"Rewrite",20,K.ink,700);
  s+=L(808,349,974,349,"#7285ff",1.5);
  const read=at(t,2.12,3.3), rewrite=at(t,3.3,5.85);
  if(read>0) {
    s+=G(chip(1002,352,"Context read",K.mint),`opacity="${read}"`);
    const dot=read, x=770+26*dot;
    s+=P(`M770 380Q784 380 784 403L${x} 423`,K.blue,3,'stroke-linecap="round"')+O(x,423,4,K.mint);
  }
  s+=T(796,430,"Rewritten prompt",18,K.muted,650)+R(796,444,402,171,"#101e26",10,"#36574f");
  if(rewrite<1) s+=G(T(814,478,"Output appears here",17,K.muted,550)+
    T(814,504,"after rewriting the draft.",16,"#8293ad",500),
    `opacity="${1-rewrite}"`);
  const out="Improve search results in search.ts using the query filter.";
  const count=Math.floor(out.length*rewrite), words=out.slice(0,count).split(" ");
  let row="", y=477;
  words.forEach(word=>{
    if((row+" "+word).length>29){s+=T(814,y,row,19,K.mint,600); y+=27; row=word;}
    else row+=(row?" ":"")+word;
  });
  s+=T(814,y,row,19,K.mint,600);
  if(rewrite>0&&rewrite<1) s+=R(814+row.length*10, y-17,2,21,K.mint);
  if(rewrite>0) s+=G(L(814,566,1180,566,"#345349")+
    O(824,587,4,K.mint)+T(837,593,"Context included",14,K.muted,600),
    `opacity="${rewrite}"`);
  if(rewrite>0) s+=G(T(1180,612,`${out.length} characters`,12,K.muted,550,'text-anchor="end"'),
    `opacity="${rewrite}"`);
  if(rewrite>0) s+=G(T(1080,593,"+ context",12,K.mint,600),
    `opacity="${rewrite}"`);
  if(context>0&&rewrite<1) {
    const q=(t*.8)%1;
    s+=G(P("M740 552H761V412H795",K.blue,2,'stroke-dasharray="4 5"')+
      O(761,552-140*q,3,K.mint),`opacity="${context*(1-rewrite)}"`);
  }
  s+=pointer(t,1.76,2.08,1100,418,865,365);
  return s;
}
function stock(t) {
  let s=base("Stockwise","ILLUSTRATIVE MARKET DATA",t,["01  Load series","02  Inspect price","03  Review trend"],K.mint);
  s+=box(54,115,1172,529)+T(82,154,"Price history",25,K.ink,700)+chip(1028,130,"Sample data",K.mint)+L(82,172,1198,172);
  const vals=[30,34,32,38,36,35,42,40,44,47,43,46,49,48,53,51,55,52,57,60,58,62,64,61,67,65,70,73,69,75,78,74];
  const x0=104, dx=27, top=206, bottom=511;
  for(let i=0;i<6;i++) {
    s+=L(102,top+i*61,970,top+i*61,"#303b4e")+
      T(965,top+i*61-5,(100+(492-(top+i*61))/3.45/2).toFixed(2),13,"#899bb5",500,'text-anchor="end"');
  }
  for(let i=0;i<9;i++) s+=L(104+i*108,top,104+i*108,bottom,"#263145");
  const load=at(t,.35,4.05)*vals.length;
  const bands=vals.map((_,i)=>{
    const sample=vals.slice(Math.max(0,i-4),i+1);
    const mean=sample.reduce((a,b)=>a+b,0)/sample.length;
    const deviation=Math.sqrt(sample.reduce((a,b)=>a+(b-mean)**2,0)/sample.length);
    return [x0+i*dx+8,492-(mean+deviation*1.8)*3.45,492-(mean-deviation*1.8)*3.45];
  });
  const bandCount=Math.min(bands.length,Math.floor(load));
  if(bandCount>1) {
    const upper=bands.slice(0,bandCount).map(([x,y],i)=>`${i?"L":"M"}${x} ${y}`).join(" ");
    const lower=bands.slice(0,bandCount).reverse().map(([x,,y])=>`L${x} ${y}`).join(" ");
    s+=`<path d="${upper} ${lower}Z" fill="#83a9e8" opacity=".13"/>`+
      P(upper,"#6685b8",1,'opacity=".7"')+P("M"+lower.slice(1),"#6685b8",1,'opacity=".7"');
  }
  vals.forEach((v,i)=>{
    const p=clamp(load-i), prev=i?vals[i-1]:28, x=x0+i*dx;
    const y=492-v*3.45, py=492-prev*3.45, color=v>=prev?K.mint:K.blue;
    const mid=(y+py)/2, high=Math.min(y,py)-8, low=Math.max(y,py)+9;
    s+=G(L(x+8,mid+(high-mid)*p,x+8,mid+(low-mid)*p,color,2)+
      R(x,mid+(Math.min(y,py)-mid)*p,16,Math.max(2,Math.abs(y-py)*p),color,3)+
      R(x,585-(15+(v*7)%40)*p,16,(15+(v*7)%40)*p,"#536483",3),`opacity="${p}"`);
  });
  const visible=Math.min(vals.length,Math.floor(load));
  if(visible>1) {
    const average=vals.slice(0,visible).map((_,i)=> {
      const window=vals.slice(Math.max(0,i-4),i+1);
      return [x0+i*dx+8,492-window.reduce((a,b)=>a+b,0)/window.length*3.45];
    });
    s+=P(average.map(([x,y],i)=>`${i?"L":"M"}${x} ${y}`).join(" "),"#edbd78",2.5,
      'stroke-linecap="round" stroke-linejoin="round"');
    const last=average[average.length-1];
    s+=O(last[0],last[1],6+Math.sin(t*5)*1.5,"none",'stroke="#edbd78" stroke-width="1.5"')+
      O(last[0],last[1],3,"#edbd78");
  }
  s+=O(340,151,4,"#edbd78")+T(351,157,"5-bar average",15,K.muted,550)+
    R(500,146,14,11,"#6685b8",2)+T(521,157,"Volatility band",15,K.muted,550);
  ["01","05","10","15","20","25","30"].forEach((label,i)=>{
    s+=T(112+i*137,612,label,13,"#899bb5",550,'text-anchor="middle"');
  });
  s+=L(102,528,970,528)+L(102,587,970,587)+R(105,531,68,18,"#151c29",3)+T(110,545,"Volume",13,K.muted,600);
  const inspect=at(t,4.1,6.8), cx=180+740*inspect;
  if(t>4.05) {
    const opacity=at(t,4.05,4.35);
    const index=Math.min(vals.length-1,Math.max(0,Math.round((cx-x0-8)/dx)));
    const selectedX=x0+index*dx+8;
    let cross=P(`M${selectedX} 201V588`,K.blue,2,'stroke-dasharray="5 5"')+
      O(selectedX,492-vals[index]*3.45,9,"#162438",`stroke="${K.mint}" stroke-width="2"`)+
      O(selectedX,492-vals[index]*3.45,4,K.mint);
    const tx=Math.min(750,Math.max(110,cx-85));
    const close=100+vals[index]/2, open=100+(index?vals[index-1]:28)/2;
    const ohlc=[["O",open],["H",Math.max(open,close)+1.1],["L",Math.min(open,close)-1.2],["C",close]];
    cross+=R(tx+2,208,208,70,"#0b1420",8)+R(tx,205,208,70,"#293a55",8,K.edge)+
      T(tx+10,223,`Bar ${String(index+1).padStart(2,"0")}`,13,K.muted,600);
    ohlc.forEach(([label,value],i)=>{
      cross+=T(tx+10+i*49,243,label,12,K.muted,600)+
        T(tx+10+i*49,263,value.toFixed(2),13,i===3?K.mint:K.ink,650);
    });
    s+=G(cross,`opacity="${opacity}"`);
  }
  s+=R(994,187,208,424,"#111a28",12,K.edge)+T(1014,223,"Analysis",23,K.ink,700)+L(1014,239,1182,239);
  const prices=vals.map(v=>100+v/2);
  const change=(prices[prices.length-1]/114-1)*100;
  const volume=vals.reduce((sum,v)=>sum+15+(v*7)%40,0);
  const spread=Math.max(...prices)-Math.min(...prices);
  const metrics=[`+${change.toFixed(1)}%`,`${volume.toLocaleString("en-US")}`,`$${spread.toFixed(2)}`];
  ["Trend","Volume","Range"].forEach((label,i)=>{
    const y=275+i*74, p=at(t,4.3+i*.38,5.2+i*.38);
    s+=T(1014,y,label,17,K.muted,600)+T(1182,y,p>.9?metrics[i]:"—",15,K.ink,650,'text-anchor="end"')+
      R(1014,y+13,164,7,"#344158",4)+R(1014,y+13,(88+i*22)*p,7,i===1?K.mint:K.blue,4);
  });
  const trend=at(t,5.5,7.1);
  s+=T(1014,524,"Trend view",17,K.ink,650)+P("M1015 582l24-13 20 4 25-22 18 5 24-18 20 6 29-27",K.mint,3,
    `stroke-dasharray="${210*trend} 220" stroke-linecap="round" stroke-linejoin="round"`);
  if(trend>0) s+=G(T(1014,605,"5-bar average",13,K.muted,550),`opacity="${trend}"`);
  return s;
}
function vision(t) {
  let s=base("Vision Guard AI","VIDEO ANALYSIS PREVIEW",t,["01  Play sequence","02  Track objects","03  Review events"]);
  s+=box(54,115,1172,529);
  const x=78,y=143,w=840,h=390;
  s+=R(x,y,w,h,"#162333",12);
  s+=`<clipPath id="viewport"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath>`;
  let road=R(x,y,w,h,"#586b73")+
    `<path d="M78 143H918V276L78 323Z" fill="#657b73"/>
    <path d="M78 325L918 255V455L78 533Z" fill="url(#road)"/>
    <path d="M78 316L918 247V263L78 332Z" fill="#8d9a9e"/>
    <path d="M78 521L918 443V457L78 533Z" fill="#84939a"/>`;
  // Deterministic aggregate and paving joints stay attached to the road surface.
  for(let i=0;i<230;i++){
    const X=78+((i*137.43)%840), Y=329-((X-78)*.084)+((i*47.71)%185);
    road+=O(X,Y,.45+(i%3)*.2,i%2?"#a9b6bd":"#121d28",'opacity=".28"');
  }
  for(let i=0;i<28;i++){
    const X=78+i*31, Y=321-(X-78)*.082;
    road+=L(X,Y-4,X+1,Y+6,"#55656e",1.5)+
      L(X,525-(X-78)*.088,X+1,534-(X-78)*.088,"#51636b",1.5);
  }
  road+=P("M78 343L918 273","#acb7ba",2)+P("M78 512L918 435","#a4b1b5",2);
  for(const [X,Y,dir] of [[210,365,1],[680,319,1],[280,455,-1],[754,410,-1]]) {
    road+=G(`<path d="M0 5H34V0L47 10 34 20V15H0Z" fill="#aab8bb" opacity=".62"/>`,
      `transform="translate(${X} ${Y}) rotate(-5) ${dir<0?"translate(47 20) scale(-1 -1)":""}"`);
  }
  for(let i=0;i<9;i++){
    const X=70+i*105, Y=416-(X-78)*.086;
    road+=L(X,Y,X+50,Y-4.3,"#c7d2d5",4);
  }
  // Crosswalk stripes follow the same road perspective as the lane markings.
  for(let i=0;i<7;i++){
    const X=452+i*3.8, Y=304+i*27;
    road+=`<path d="M${X} ${Y}l35 -3 4 13 -35 3Z" fill="#bdc8c9" opacity=".82"/>`;
  }
  for(let i=0;i<34;i++){
    const X=78+i*25;
    road+=L(X,270-(X-78)*.055,X+18,269-(X-78)*.055,"#82948d",1.2,'opacity=".65"');
  }
  for(let i=0;i<19;i++){
    const X=93+i*45, Y=336-(X-78)*.083;
    road+=R(X+1,Y+2,5,3,"#25323c",1)+R(X,Y,4,2,"#d0cbb4",1);
  }
  for(let i=0;i<7;i++){
    const X=95+i*123;
    const Y=174+(i%2)*12;
    road+=`<ellipse cx="${X+32}" cy="${Y+43}" rx="30" ry="9" fill="#30463e" opacity=".48"/>`+
      R(X+18,Y+13,6,26,"#526050",2)+O(X+21,Y,22,"#526c5d")+
      O(X+15,Y-6,16,"#718a72")+O(X+28,Y-9,11,"#82977d");
    for(let j=0;j<9;j++){
      const a=j*2.4, radius=4+(j%4)*4;
      road+=O(X+20+Math.cos(a)*radius,Y-3+Math.sin(a)*radius,2+j%3,
        j%2?"#92a589":"#49634f",'opacity=".65"');
    }
  }
  for(let i=0;i<4;i++){
    const X=155+i*214, Y=301-(X-78)*.08;
    road+=`<ellipse cx="${X+16}" cy="${Y+3}" rx="22" ry="4" fill="#263832" opacity=".45"/>`+
      P(`M${X} ${Y}v-48q0-8 9-8h15`,"#53616a",3,'stroke-linecap="round"')+
      L(X+14,Y-56,X+27,Y-56,"#a9b8bc",3)+R(X-3,Y-3,7,5,"#58666c",2);
  }
  const travel=at(t,.1,7.3);
  const cars=[{x:105+650*travel, lane:0, color:"#8da8d1",id:"01"},{x:760-530*travel,lane:1,color:"#d0ad7d",id:"02"}];
  cars.forEach(({x:X,lane,color,id},i)=>{
    const Y=lane?440-(X-78)*.086:362-(X-78)*.086;
    const body=`<path d="M5 3Q15 -1 72 1Q84 2 88 9L88 24Q84 31 73 32L10 31Q1 28 0 23L0 10Q1 5 5 3Z" fill="url(#${i?"goldPaint":"bluePaint"})" stroke="#263642" stroke-width="1.5"/>`;
    road+=G(`<ellipse cx="47" cy="27" rx="49" ry="13" fill="#111c26" opacity=".65" filter="url(#softShadow)"/>`+
      R(12,-2,14,5,"#17232d",2)+R(63,-2,14,5,"#17232d",2)+
      R(12,29,14,5,"#17232d",2)+R(63,29,14,5,"#17232d",2)+body+
      R(2,3,83,26,"url(#sheen)",8)+
      `<path d="M19 5L29 4L35 28L21 27Z M57 4L70 6L75 26L59 28Z" fill="url(#glass)" stroke="#40586a"/>`+
      R(33,5,23,22,color,4)+R(35,7,19,18,"url(#sheen)",3)+
      L(9,5,17,4,"#d9e7ef",1.5)+L(9,28,17,29,"#8498a9",1.5)+
      L(81,7,85,10,"#e7f4fb",3)+L(81,25,85,22,"#e7f4fb",3)+
      L(4,9,5,14,"#e4a08b",2.5)+L(4,21,5,26,"#e4a08b",2.5)+
      L(37,2,37,5,"#334555",2)+L(37,27,37,30,"#334555",2),
      `transform="translate(${X} ${Y}) rotate(-5) ${i?"translate(88 32) scale(-1 -1)":""}"`);
    const p=at(t,.8+i*.6,1.5+i*.6);
    if(p>0) road+=G(R(X-6,Y-9,98,53,"none",5,i?K.mint:K.blue,'stroke-width="3"')+
      R(X-6,Y-32,83,22,i?"#357c68":"#435bba",4)+T(X, Y-16,`Track ${id}`,14,K.ink,650),
      `opacity="${p}"`);
  });
  const pan=1.025+Math.sin(t*.7)*.006;
  const scene=G(road,`transform="translate(${(1-pan)*498} ${(1-pan)*338}) scale(${pan})"`);
  s+=G(scene,'clip-path="url(#viewport)"')+R(x,y,w,h,"none",12,K.edge)+
    R(94,157,137,28,"#111b26",6)+O(106,171,4,K.mint)+T(116,176,"Preview",15,K.ink,650)+
    R(756,486,145,30,"#111b26",6)+T(768,507,`00:${String(Math.floor(t)).padStart(2,"0")}.00`,15,K.ink,600,mono);
  s+=T(80,572,"Event timeline",19,K.ink,650)+L(252,578,916,578,"#3b4960",4);
  [0.19,.43,.68,.86].forEach((p,i)=>s+=O(252+664*p,578,5,i%2?K.mint:K.blue));
  for(let i=0;i<=8;i++){
    const X=252+i*83;
    s+=L(X,584,X,591,"#63718a",1)+T(X,620,`0:${String(i).padStart(2,"0")}`,12,K.muted,550,'text-anchor="middle"');
  }
  const cx=252+664*travel;
  s+=L(cx,558,cx,599,K.ink,2)+O(cx,578,5,K.ink);
  s+=R(941,143,261,470,"#111a28",12,K.edge)+T(963,179,"Track events",22,K.ink,700)+L(963,194,1180,194);
  ["Vehicle 01","Vehicle 02","Sequence"].forEach((label,i)=>{
    const p=at(t,1.15+i*1.25,1.85+i*1.25), Y=218+i*112;
    s+=R(958,Y,226,91,"#1e293a",9,K.edge)+O(976,Y+24,5,p>.5?K.mint:"#4a5870")+
      T(990,Y+30,label,18,K.ink,650)+R(975,Y+49,190,7,"#35435a",3)+R(975,Y+49,190*p,7,i?K.mint:K.blue,3)+
      T(975,Y+78,p>.95?(i===2?"Review complete":"Track confirmed"):p>0?"Analyzing":"Waiting",13,K.muted,550)+
      T(1165,Y+78,`${Math.round(p*100)}%`,13,K.ink,650,'text-anchor="end"');
  });
  return s;
}
window.drawWorkFilm = (slug, fraction) => {
  const draw={"career-copilot":career,"prompt-lab":prompt,stockwise:stock,"vision-guard-ai":vision}[slug];
  if(!draw) throw new Error("Unknown motion study");
  const t=clamp(fraction)*8, reset=at(t,7.4,8);
  const svg = (content,opacity=1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" style="position:absolute;inset:0;opacity:${opacity}">${content}</svg>`;
  document.getElementById("frame").innerHTML = svg(draw(t)) + (reset>0?svg(draw(0),reset):"");
};
