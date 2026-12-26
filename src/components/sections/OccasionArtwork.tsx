"use client";

import type { OccasionId } from "@/lib/occasion-data";
import type { SolarPhase } from "@/lib/solar";

type Props = { occasion: OccasionId; id: string; phase: SolarPhase };
type ArtProps = { id: string };

function n(i: number) {
  const x = Math.sin(i * 91.73 + 13.4) * 43758.5453;
  return x - Math.floor(x);
}

function Light({ id, x, y, scale = 1 }: ArtProps & { x: number; y: number; scale?: number }) {
  return <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
    <ellipse cy="9" rx="92" ry="26" fill={"url(#" + id + "-pool)"} className="art-light" />
    <path className="art-cast-shadow" d="M-15 5 Q-38 12 -61 22 Q-42 24 4 9Z" fill="#231b19" opacity=".52"
      filter={"url(#" + id + "-shadow)"} />
    {Array.from({ length: 13 }, (_, i) => {
      const width = (3 + n(i + 20) * 12) * (1 - i / 18);
      const dx = (n(i + 7) - .5) * 7;
      return <path key={i} d={"M" + (dx - width) + " " + (12 + i * 2.8) + " h" + width * 2}
        stroke={i % 3 ? "#e99a46" : "#ffdc9c"} strokeOpacity={.44 * (1 - i / 14)}
        strokeWidth={.7 + n(i + 40) * .8} strokeLinecap="round" className="art-light" />;
    })}
    <ellipse cx="0" cy="-13" rx="49" ry="44" fill={"url(#" + id + "-glow)"} opacity=".9" className="art-light" />
    <ellipse cx="2" cy="7" rx="22" ry="5" fill="#251a17" opacity=".65" />
    <path d="M-19 -2 Q-13 10 0 9 Q14 9 20 -2Z" fill={"url(#" + id + "-clay)"} />
    <path d="M-13 4 Q0 11 14 4" fill="none" stroke="#e7ab6a" strokeOpacity=".6" strokeWidth="1.1" />
    <ellipse cy="-2" rx="19" ry="4" fill="#855133" stroke="#dca56c" />
    <ellipse cy="-2.5" rx="13" ry="2.1" fill="#482b1d" />
    <path d="M0 -2 l2 -5" stroke="#453025" strokeWidth="1.6" />
    <g className="seasonal-flame"><path d="M-2 -3 Q-8 -10 0 -24 Q1 -16 5 -13 Q8 -7 2 -3Z" fill="#f5a54e" />
      <path d="M-1 -4 Q-4 -10 1 -17 Q5 -9 2 -4Z" fill="#fff0c3" /></g>
  </g>;
}

function Flower({ x, y, color, scale = 1, petals = 8 }: { x: number; y: number; color: string; scale?: number; petals?: number }) {
  return <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
    {Array.from({ length: petals }, (_, i) => <ellipse key={i} cy="-8" rx="4" ry="9"
      transform={"rotate(" + i * 360 / petals + ")"} fill={color} stroke="#e2ba86" strokeOpacity=".25" strokeWidth=".7" />)}
    <circle r="4.5" fill="#c39249" /><circle r="2" fill="#74502c" />
  </g>;
}

function Garland({ id, color }: ArtProps & { color: string }) {
  return <g className="art-hang">
    <path d="M700 235 Q844 343 1000 222" fill="none" stroke="#95775c" strokeWidth="2" />
    {Array.from({ length: 15 }, (_, i) => {
      const x = 704 + i * 20, t = i / 14, y = 236 + 52 * Math.sin(t * Math.PI) - t * 12;
      return <Flower key={i} x={x} y={y} color={color} scale={.5 + n(i) * .18} />;
    })}
    <path d="M850 287 v28" stroke="#ac8e63" /><Flower x={850} y={320} color={color} scale={.7} />
    <circle cx="850" cy="320" r="20" fill={"url(#" + id + "-pool)"} opacity=".25" />
  </g>;
}

function Lantern({ id, x, y, color }: ArtProps & { x: number; y: number; color: string }) {
  return <g transform={"translate(" + x + " " + y + ")"}><g className="art-hang">
    <path d="M0 -110 V-19" stroke="#a88d6b" strokeWidth="1.3" />
    <ellipse rx="33" ry="37" fill={"url(#" + id + "-glow)"} opacity=".5" />
    <ellipse rx="15" ry="20" fill={color} stroke="#ad8059" />
    {[-8, 0, 8].map((x) => <path key={x} d={"M" + x * .4 + " -18 Q" + x * 1.7 + " 0 " + x * .4 + " 18"}
      fill="none" stroke="#f5c487" strokeOpacity=".5" />)}
    <path d="M-7 -20 H7 M-7 20 H7 M0 21 v13" stroke="#b88e58" strokeWidth="2" />
  </g></g>;
}

function CandleStand({ id }: ArtProps) {
  return <g transform="translate(890 600)">
    <ellipse cy="9" rx="60" ry="8" fill="#201b22" opacity=".5" />
    <path d="M-46 -38 Q-42 0 0 0 Q42 0 46 -38 M-28 -38 Q-24 -8 0 -8 Q24 -8 28 -38 M0 -38 V10 M-17 10 H17"
      fill="none" stroke="#b28b51" strokeWidth="4" />
    {[-46, -28, -13, 0, 13, 28, 46].map((x) => <g key={x}>
      <rect x={x - 2.5} y="-52" width="5" height="15" rx="1" fill="#d5c5a2" />
      <ellipse cx={x} cy="-58" rx="14" ry="15" fill={"url(#" + id + "-glow)"} />
      <path className="seasonal-flame" d={"M" + x + " -53 q-5 -5 0 -12 q5 7 0 12Z"} fill="#ffcf83" />
    </g>)}
  </g>;
}

function Kite() {
  return <g transform="translate(888 242)"><g className="art-kite">
    <path d="M0 -33 L23 0 L0 31 L-23 0Z" fill="#bd8949" stroke="#795c3c" />
    <path d="M0 -33 L23 0 H0Z" fill="#a25e48" /><path d="M0 -33 V31 M-23 0 H23" stroke="#755c42" />
    <path d="M0 31 Q-19 63 5 78 T12 111" fill="none" stroke="#b9a083" />
    {[52, 75, 96].map((y) => <path key={y} d={"M0 " + y + " l-8 -4 1 8 7 -3 8 -5 -1 8Z"} fill="#ac7054" />)}
  </g></g>;
}

function Pot({ id }: ArtProps) {
  return <g transform="translate(892 608)">
    <ellipse cy="9" rx="38" ry="7" fill="#272321" opacity=".45" />
    <path d="M-19 -45 Q-16 -35 -27 -23 Q-40 5 0 8 Q40 5 27 -23 Q16 -35 19 -45Z" fill={"url(#" + id + "-clay)"} />
    <ellipse cy="-45" rx="21" ry="5" fill="#aa7048" /><ellipse cy="-45" rx="16" ry="3" fill="#66432e" />
    <path d="M-29 -12 Q0 -3 29 -12 M-25 -22 Q0 -14 25 -22" fill="none" stroke="#dfaa6d" strokeWidth="2" />
    <g className="art-drift" fill="#dfd5b9">{Array.from({ length: 12 }, (_, i) =>
      <ellipse key={i} cx={(n(i) - .5) * 29} cy={-48 - n(i + 32) * 14} rx="3" ry="2" />)}</g>
  </g>;
}

function Wheel({ id }: ArtProps) {
  return <g transform="translate(896 570)">
    <path d="M-48 -4 H48 L39 -60 H-39Z M-34 -60 L0 -108 L34 -60Z" fill={"url(#" + id + "-clay)"} stroke="#c69660" />
    <path d="M0 -108 v-24 l28 6 -28 8" fill="#b27e42" stroke="#92724b" />
    {[-31, 31].map((x) => <g key={x} transform={"translate(" + x + " 0)"}>
      <circle r="18" fill="#604735" stroke="#bc925d" strokeWidth="3" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 0 V-16" stroke="#c39a65" transform={"rotate(" + i * 45 + ")"} />)}
      <circle r="3" fill="#cfaa72" />
    </g>)}
  </g>;
}

function Lotus({ x = 890, y = 600 }: { x?: number; y?: number }) {
  return <g transform={"translate(" + x + " " + y + ")"}>
    <ellipse cy="10" rx="49" ry="8" fill="#426b57" opacity=".8" />
    {[-60, -38, -18, 0, 18, 38, 60].map((a, i) => <path key={a} transform={"rotate(" + a + ")"}
      d="M0 0 Q-17 -14 0 -38 Q17 -14 0 0Z" fill={i % 2 ? "#bd8294" : "#d3a0ac"} stroke="#9c6879" strokeWidth=".7" />)}
    <ellipse cy="-2" rx="8" ry="3" fill="#d3a858" />
  </g>;
}

function Mosque({ id, small = false }: ArtProps & { small?: boolean }) {
  return <g transform={"translate(889 478) scale(" + (small ? .82 : 1) + ")"}>
    <path d="M-61 0 V-38 H61 V0Z M-42 -38 Q-41 -63 0 -82 Q41 -63 42 -38Z" fill={"url(#" + id + "-wall)"} />
    {[-62, 62].map((x) => <path key={x} d={"M" + (x - 5) + " 0 V-63 h10 V0Z M" + (x - 8) + " -63 q8 -19 16 0Z"} fill="#776150" />)}
    {[-35, -17, 0, 17, 35].map((x) => <path key={x} d={"M" + (x - 4) + " -3 v-16 q4 -9 8 0 v16Z"} fill="#e1ae6d" opacity=".65" />)}
    <path d="M0 -82 v-11" stroke="#c9a26b" strokeWidth="2" />
  </g>;
}

function Bouquet({ id, color, count = 7 }: ArtProps & { color: string; count?: number }) {
  return <g transform="translate(891 612)">
    <ellipse cy="8" rx="28" ry="5" fill="#28282a" opacity=".35" />
    {Array.from({ length: count }, (_, i) => {
      const x = (n(i + 20) - .5) * 65, y = -38 - n(i + 45) * 39;
      return <g key={i}><path d={"M0 0 Q" + x + " -22 " + x + " " + y} fill="none" stroke="#607650" strokeWidth="2" />
        <Flower x={x} y={y} color={color} scale={.65 + n(i + 8) * .35} /></g>;
    })}
    <path d="M-16 -17 Q0 -12 16 -17 L11 5 Q0 10 -11 5Z" fill={"url(#" + id + "-clay)"} />
  </g>;
}

function Rangoli({ color }: { color: string }) {
  return <g transform="translate(884 617) scale(1 .48)">
    {Array.from({ length: 24 }, (_, i) => <g key={i} transform={"rotate(" + i * 15 + ")"}>
      <ellipse cy="-44" rx="5.5" ry="15" fill={i % 2 ? color : "#bd944f"} />
      <circle cy="-65" r="2.4" fill="#d1aa6e" />
    </g>)}
    <circle r="26" fill="none" stroke={color} strokeWidth="5" /><circle r="14" fill="#ba8754" />
  </g>;
}

function Flag({ id }: ArtProps) {
  return <g transform="translate(889 493)">
    <path d="M0 0 V-160" stroke="#a58b68" strokeWidth="3" />
    <g className="art-flag">
      {["#bf8246", "#d8d5be", "#527b59"].map((color, i) => <path key={color}
        d={"M2 " + (-157 + i * 13) + " q25 -9 55 -1 v13 q-30 -8 -55 1Z"} fill={color} />)}
      <circle cx="28" cy="-141" r="3.2" fill="none" stroke="#475674" strokeWidth="1.2" />
    </g>
    <circle cy="-163" r="4" fill="#b69762" />
    <ellipse cy="2" rx="13" ry="4" fill={"url(#" + id + "-pool)"} opacity=".3" />
  </g>;
}

function SkyLights({ id, kind }: ArtProps & { kind: "fireworks" | "stars" }) {
  return <g>
    {[[889, 152, 59], [966, 223, 38], [794, 226, 29]].map(([x, y, r], k) =>
      <g key={k} className={kind === "fireworks" ? "art-firework" : "art-twinkle"} style={{ animationDelay: k * -.9 + "s" }}>
        <circle cx={x} cy={y} r={r} fill={"url(#" + id + "-glow)"} opacity=".35" />
        {Array.from({ length: 38 }, (_, i) => {
          const a = i / 38 * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a), d = r * (.7 + n(i + k) * .3);
          return <path key={i} d={"M" + (x + dx * d * .38) + " " + (y + dy * d * .38) + " Q" +
            (x + dx * d * .8) + " " + (y + dy * d * .8) + " " + (x + dx * d) + " " + (y + dy * d + 3)}
            stroke={k % 2 ? "#d3a15d" : "#e1c690"} strokeWidth="1.15" fill="none" opacity={.45 + n(i) * .5} />;
        })}
      </g>)}
  </g>;
}

function Moon({ id }: ArtProps) {
  return <g transform="translate(925 146)">
    <circle r="52" fill={"url(#" + id + "-glow)"} opacity=".6" />
    <path d="M-2 -23 A24 24 0 1 0 22 12 A20 20 0 0 1 -2 -23Z" fill="#e0c895" />
  </g>;
}

function Powder({ id }: ArtProps) {
  return <g filter={"url(#" + id + "-powder)"} className="art-powder">
    {Array.from({ length: 45 }, (_, i) => <ellipse key={i} cx={766 + n(i + 8) * 235}
      cy={425 + n(i + 80) * 114} rx={13 + n(i + 6) * 30} ry={8 + n(i + 9) * 23}
      fill={["#bd6575", "#c79c4f", "#647da1", "#9b709e"][i % 4]} opacity=".27" />)}
  </g>;
}

function Pumpkin({ id }: ArtProps) {
  return <g transform="translate(895 610)">
    <ellipse cy="11" rx="39" ry="7" fill="#231c21" opacity=".6" />
    <path d="M-3 -25 Q-8 -34 3 -39 L7 -35 Q0 -29 4 -25Z" fill="#615039" />
    {[-15, 15, -7, 7, 0].map((x) => <ellipse key={x} cx={x} cy="-10" rx="15" ry="19"
      fill={"url(#" + id + "-clay)"} stroke="#965e38" strokeWidth=".7" />)}
    <path className="art-light" d="M-13 -12 l6 -7 5 7Z M3 -12 l5 -7 6 7Z M-12 -5 Q0 9 13 -5 Q0 1 -12 -5Z" fill="#f3ba66" />
    <ellipse cy="-5" rx="31" ry="25" fill={"url(#" + id + "-glow)"} opacity=".45" />
  </g>;
}

function Wreath({ id }: ArtProps) {
  return <g transform="translate(890 570)">
    <circle r="33" fill="none" stroke="#6d6349" strokeWidth="5" />
    {Array.from({ length: 22 }, (_, i) => <ellipse key={i} cx="0" cy="-33" rx="5" ry="11"
      transform={"rotate(" + i * 360 / 22 + ")"} fill={i % 2 ? "#657950" : "#4d6949"} />)}
    <path d="M0 32 Q-21 18 -23 34 Q-23 42 0 35 Q23 42 23 34 Q21 18 0 32Z" fill="#985445" />
    <circle r="48" fill={"url(#" + id + "-glow)"} opacity=".12" />
  </g>;
}

function FestivalObjects({ occasion, id, phase }: Props) {
  switch (occasion) {
    case "new-year": return <SkyLights id={id} kind="fireworks" />;
    case "republic-day": return <><Flag id={id} /><SkyLights id={id} kind="stars" /></>;
    case "independence-day": return <><Flag id={id} /><Garland id={id} color="#bd894e" /></>;
    case "makar-sankranti": return <Kite />;
    case "pongal": return <><Pot id={id} /><Garland id={id} color="#bd944d" /></>;
    case "vasant-panchami": return <><Bouquet id={id} color="#c9a14e" /><Garland id={id} color="#c9a14e" /></>;
    case "lunar-new-year": return <>{[780, 865, 955].map((x, i) => <Lantern key={x} id={id} x={x} y={150 + i % 2 * 35} color="#a74c38" />)}</>;
    case "valentine": return <g transform="translate(892 601)">
      <ellipse cy="9" rx="32" ry="6" fill="#32252b" opacity=".4" />
      <path d="M0 4 C-13 -6 -33 -19 -26 -33 C-19 -45 -5 -41 0 -31 C8 -44 25 -43 29 -30 C34 -17 13 -1 0 4Z"
        fill="#a96673" stroke="#d19899" strokeWidth="1.5" />
      <path d="M-21 -29 Q-16 -38 -7 -34" stroke="#e0aaa2" fill="none" strokeWidth="2" />
    </g>;
    case "maha-shivaratri": return <><Moon id={id} /><Light id={id} x={892} y={612} scale={1.2} /></>;
    case "ramadan": return <><Moon id={id} /><Lantern id={id} x={894} y={323} color="#94734b" /><Mosque id={id} small /></>;
    case "holi": return <><Powder id={id} /><Rangoli color="#a976a2" /></>;
    case "eid": return <><Moon id={id} /><Mosque id={id} /><Light id={id} x={903} y={622} /></>;
    case "eid-al-adha": return <><Moon id={id} /><Mosque id={id} small /><Garland id={id} color="#bdac76" /></>;
    case "st-patricks-day": return <g transform="translate(891 593)">
      {[0, 1, 2].map((i) => <path key={i} transform={"rotate(" + (i * 120 - 60) + ")"}
        d="M0 0 C-24 -12 -14 -31 0 -19 C14 -31 24 -12 0 0Z" fill="#65845b" stroke="#8b9c6b" />)}
      <path d="M0 0 Q4 17 -7 27" fill="none" stroke="#71875b" strokeWidth="3" />
    </g>;
    case "ugadi": return <><Garland id={id} color="#79905b" /><Pot id={id} /></>;
    case "rama-navami": return <><Garland id={id} color="#c19349" /><Light id={id} x={888} y={613} scale={1.5} /></>;
    case "mahavir-jayanti": return <><Lotus /><Garland id={id} color="#bdac78" /></>;
    case "good-friday": return <g transform="translate(894 548)">
      <path d="M-5 0 V-76 H-27 V-85 H-5 V-105 H5 V-85 H27 V-76 H5 V0Z" fill="#655044" stroke="#8c7561" />
      <ellipse cy="4" rx="26" ry="5" fill="#252b30" opacity=".5" />
    </g>;
    case "easter": return <g transform="translate(891 611)">
      <ellipse cy="8" rx="49" ry="8" fill="#394a37" opacity=".4" />
      {[-27, 0, 27].map((x, i) => <g key={x} transform={"translate(" + x + " 0)"}>
        <path d="M0 -35 C-12 -34 -17 -12 -15 -2 C-12 13 12 13 15 -2 C17 -12 12 -34 0 -35Z" fill={["#9e8497", "#ac995d", "#759b87"][i]} />
        <path d="M-13 -10 Q0 -5 13 -10 M-11 -18 Q0 -13 11 -18" stroke="#dfc9a5" strokeWidth="2" fill="none" />
      </g>)}
    </g>;
    case "vaisakhi": return <><Flag id={id} /><Bouquet id={id} color="#c79a4d" count={5} /></>;
    case "vishu": return <><Bouquet id={id} color="#d5ae4c" count={10} /><Light id={id} x={838} y={621} /></>;
    case "bihu": return <g transform="translate(889 594)">
      <ellipse cy="8" rx="42" ry="7" fill="#292821" opacity=".45" />
      <path d="M-32 -28 Q-39 0 -29 5 H29 Q39 0 32 -28Z" fill="#986746" stroke="#c49260" />
      {[-25, -13, 0, 13, 25].map((x) => <path key={x} d={"M" + x + " -25 l9 28"} stroke="#d6ac75" strokeWidth="1.6" />)}
      <ellipse cy="-28" rx="32" ry="9" fill="#c0a382" stroke="#785a42" strokeWidth="2" />
    </g>;
    case "earth-day": return <g transform="translate(892 570)">
      <circle r="35" fill="#527e91" stroke="#91a9aa" />
      <path d="M-23 -20 L-7 -29 5 -20 2 -8 14 -4 10 8 -2 12 -8 28 -17 16 -17 2 -30 -5Z M17 -24 L29 -13 31 0 20 -4 12 -14Z" fill="#758d62" />
      <path d="M-22 29 Q0 44 23 29" fill="none" stroke="#273e48" strokeWidth="3" />
    </g>;
    case "buddha-purnima": return <><Lotus /><Moon id={id} /></>;
    case "mothers-day": return <Bouquet id={id} color="#b7798a" count={11} />;
    case "fathers-day": return <g transform="translate(893 607)">
      <ellipse cy="7" rx="36" ry="6" fill="#262b2c" opacity=".4" />
      <path d="M-24 -8 Q-8 -13 8 -10 Q24 -6 28 1 Q3 10 -25 3Z M-11 -10 L-6 -30 H10 L17 -10Z" fill="#655346" stroke="#907b61" />
      <path d="M-9 -15 H14" stroke="#b49871" strokeWidth="3" />
    </g>;
    case "rath-yatra": return <Wheel id={id} />;
    case "onam": return <><Rangoli color="#b57879" /><Garland id={id} color="#c4984b" /></>;
    case "raksha-bandhan": return <g transform="translate(892 608)">
      <path d="M-49 5 Q-20 -5 0 0 Q20 5 49 -6" stroke="#a45c48" strokeWidth="4" fill="none" />
      <Flower x={0} y={0} color="#bd8650" scale={1.35} petals={10} />
      <circle r="7" fill="#b45846" stroke="#d6a15e" strokeWidth="2" />
    </g>;
    case "janmashtami": return <g transform="translate(889 591)">
      <path d="M-42 9 L34 -20" stroke="#a67c4f" strokeWidth="7" strokeLinecap="round" />
      {[-20, -6, 8, 22].map((x) => <circle key={x} cx={x} cy={-7 - x * .35} r="2" fill="#654734" />)}
      <path d="M23 -17 Q9 -50 33 -58 Q49 -40 23 -17Z" fill="#557d6b" />
      <ellipse cx="30" cy="-44" rx="6" ry="9" fill="#52718b" /><circle cx="30" cy="-45" r="3" fill="#b28c4e" />
    </g>;
    case "ganesh-chaturthi": return <><Garland id={id} color="#c4984c" /><PlateSweets id={id} /></>;
    case "navratri": return <><Garland id={id} color="#b46d60" />{[840, 900, 960].map((x) => <Light key={x} id={id} x={x} y={620} />)}</>;
    case "dussehra": return <><Garland id={id} color="#b77a41" /><Rangoli color="#b77a41" /></>;
    case "diwali": return <>{[735, 796, 860, 938].map((x, i) => <Light key={x} id={id} x={x} y={550 + i * 20} scale={1.05 + i * .24} />)}</>;
    case "halloween": return <Pumpkin id={id} />;
    case "guru-nanak-jayanti": return <><Garland id={id} color="#bb9055" /><Light id={id} x={895} y={612} scale={1.4} /></>;
    case "thanksgiving": return <><PlateSweets id={id} harvest /><Bouquet id={id} color="#a97644" count={5} /></>;
    case "hanukkah": return <CandleStand id={id} />;
    case "christmas": return <><Wreath id={id} />{phase === "night" && <SkyLights id={id} kind="stars" />}</>;
  }
}

function PlateSweets({ id, harvest = false }: ArtProps & { harvest?: boolean }) {
  return <g transform="translate(891 609)">
    <ellipse cy="6" rx="39" ry="8" fill="#5f5545" stroke="#ab8d61" />
    {Array.from({ length: 7 }, (_, i) => <path key={i}
      transform={"translate(" + ((i % 4) * 15 - 22 + (i > 3 ? 7 : 0)) + " " + (i > 3 ? -9 : 0) + ")"}
      d="M-7 1 Q-8 -9 0 -16 Q8 -9 7 1 Q0 6 -7 1Z" fill={harvest ? "#a76d3c" : "#d1aa71"}
      stroke="#a17a4b" strokeWidth=".8" />)}
    <circle r="42" fill={"url(#" + id + "-glow)"} opacity=".1" />
  </g>;
}

// Small moving details follow the material and setting of each celebration.
type Drift = "spark" | "petal" | "leaf" | "powder" | "glint" | "snow";
const drift: Record<OccasionId, { kind: Drift; color: string }> = {
  "new-year": { kind: "spark", color: "#e4bd78" },
  "republic-day": { kind: "glint", color: "#d8b47c" },
  "independence-day": { kind: "petal", color: "#d09a52" },
  "makar-sankranti": { kind: "glint", color: "#e0bf82" },
  pongal: { kind: "glint", color: "#e4d4a5" },
  "vasant-panchami": { kind: "petal", color: "#d2af54" },
  "lunar-new-year": { kind: "spark", color: "#df9856" },
  valentine: { kind: "petal", color: "#c67e89" },
  "maha-shivaratri": { kind: "glint", color: "#b9c9d1" },
  ramadan: { kind: "spark", color: "#e1b578" },
  holi: { kind: "powder", color: "#bd789e" },
  eid: { kind: "glint", color: "#d5b57c" },
  "eid-al-adha": { kind: "glint", color: "#c6b583" },
  "st-patricks-day": { kind: "leaf", color: "#78a16b" },
  ugadi: { kind: "leaf", color: "#93a460" },
  "rama-navami": { kind: "petal", color: "#d1a75d" },
  "mahavir-jayanti": { kind: "petal", color: "#cda0a7" },
  "good-friday": { kind: "glint", color: "#b9b4a7" },
  easter: { kind: "petal", color: "#b7a2bd" },
  vaisakhi: { kind: "petal", color: "#d4a354" },
  vishu: { kind: "petal", color: "#d9b14b" },
  bihu: { kind: "leaf", color: "#99a46c" },
  "earth-day": { kind: "leaf", color: "#7e9d71" },
  "buddha-purnima": { kind: "petal", color: "#d5a7af" },
  "mothers-day": { kind: "petal", color: "#c18696" },
  "fathers-day": { kind: "glint", color: "#b7c4c3" },
  "rath-yatra": { kind: "glint", color: "#caa76b" },
  onam: { kind: "petal", color: "#d1a35b" },
  "raksha-bandhan": { kind: "spark", color: "#d8a46e" },
  janmashtami: { kind: "glint", color: "#7897ba" },
  "ganesh-chaturthi": { kind: "petal", color: "#d5a552" },
  navratri: { kind: "spark", color: "#c4806c" },
  dussehra: { kind: "petal", color: "#c39350" },
  diwali: { kind: "spark", color: "#e1ae64" },
  halloween: { kind: "leaf", color: "#a47647" },
  "guru-nanak-jayanti": { kind: "glint", color: "#c7ad78" },
  thanksgiving: { kind: "leaf", color: "#a88250" },
  hanukkah: { kind: "spark", color: "#e3bf78" },
  christmas: { kind: "snow", color: "#d1dfe2" },
};

function OccasionDrift({ occasion }: { occasion: OccasionId }) {
  const { kind, color } = drift[occasion];
  return <g aria-hidden="true">
    {Array.from({ length: 18 }, (_, i) => {
      const x = 710 + n(i + 230) * 290, y = 285 + n(i + 260) * 305;
      return <g key={i} transform={"translate(" + x + " " + y + ")"}>
        <g className={"art-particle art-particle-" + kind}
          style={{ animationDelay: -n(i + 30) * 9 + "s", animationDuration: (5 + n(i + 50) * 6) + "s" }}>
          {kind === "leaf" || kind === "petal"
            ? <path d="M0 0 Q-5 -4 0 -8 Q5 -4 0 0Z" fill={color} />
            : <circle r={kind === "powder" ? 1 + n(i) * 2 : .7 + n(i) * 1.4} fill={color} />}
        </g>
      </g>;
    })}
  </g>;
}

export function OccasionArtwork(props: Props) {
  return <><FestivalObjects {...props} /><OccasionDrift occasion={props.occasion} /></>;
}
