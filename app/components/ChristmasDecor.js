"use client";
export function PineGarland({className=""}){
 return <svg className={className} viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="pineNeedle" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#45684b"/><stop offset="1" stopColor="#172f25"/></linearGradient><radialGradient id="bauble"><stop stopColor="#f7d9a0"/><stop offset=".35" stopColor="#a92b35"/><stop offset="1" stopColor="#64131d"/></radialGradient><radialGradient id="goldBauble"><stop stopColor="#fff0c5"/><stop offset=".45" stopColor="#d8b56e"/><stop offset="1" stopColor="#8e672f"/></radialGradient></defs>
  <path d="M-20 8 C190 45 330 25 500 68 S850 100 1220 8" fill="none" stroke="#263f2e" strokeWidth="8"/>
  {Array.from({length:34},(_,i)=>{const x=10+i*36,y=17+Math.sin(i*.45)*16;return <g key={i} transform={`translate(${x} ${y}) rotate(${(i%2?1:-1)*24})`} stroke="url(#pineNeedle)" strokeWidth="3.2" strokeLinecap="round" fill="none"><path d="M0 0 l-18 -24 M0 0 l-25 -12 M0 0 l-28 2 M0 0 l-22 18 M0 0 l-12 27 M0 0 l8 -27 M0 0 l18 -19 M0 0 l27 -9 M0 0 l28 5 M0 0 l20 17 M0 0 l10 27"/></g>})}
  <path d="M20 16 Q200 66 390 50 T780 91 T1180 15" fill="none" stroke="#d6b879" strokeWidth="1.6" strokeDasharray="2 10" opacity=".9"/>
  {Array.from({length:18},(_,i)=>{const x=28+i*67,y=20+Math.sin(i*.45)*17;return <g key={i}><path d={`M${x} ${y} v13`} stroke="#9b7b48" strokeWidth="1.5"/><circle cx={x} cy={y+17} r="5" fill="#ffe6a5" style={{filter:"drop-shadow(0 0 7px #ffd879)"}}/></g>})}
  {[{x:170,y:55,r:13},{x:440,y:69,r:10},{x:760,y:90,r:14},{x:1030,y:55,r:12}].map((b,i)=><g key={i}><path d={`M${b.x} ${b.y-24} v12`} stroke="#b08b50" strokeWidth="2"/><path d={`M${b.x-5} ${b.y-13} q5 -8 10 0`} stroke="#d8bd82" strokeWidth="3" fill="none"/><circle cx={b.x} cy={b.y} r={b.r} fill={i%2?"url(#goldBauble)":"url(#bauble)"} stroke="#e8cf9c" strokeWidth="1.5"/><ellipse cx={b.x-4} cy={b.y-5} rx="3" ry="5" fill="#fff" opacity=".28"/></g>)}
 </svg>
}
export function ChristmasCorner({className=""}){
 return <svg className={className} viewBox="0 0 240 220" aria-hidden="true">
  <defs><linearGradient id="cornerPine" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#547552"/><stop offset="1" stopColor="#183526"/></linearGradient><radialGradient id="cornerRed"><stop stopColor="#f2b5a3"/><stop offset=".35" stopColor="#ad2732"/><stop offset="1" stopColor="#64141e"/></radialGradient><radialGradient id="cornerGold"><stop stopColor="#fff0c6"/><stop offset=".5" stopColor="#d8b56e"/><stop offset="1" stopColor="#8a632d"/></radialGradient></defs>
  <path d="M5 15 Q72 68 218 205" stroke="#294b34" strokeWidth="8" fill="none"/>
  {Array.from({length:17},(_,i)=>{const x=10+i*12,y=20+i*10;return <g key={i} stroke="url(#cornerPine)" strokeWidth="3.5" strokeLinecap="round" fill="none"><path d={`M${x} ${y} l-16 -20 M${x} ${y} l-25 -7 M${x} ${y} l-27 7 M${x} ${y} l-19 18 M${x} ${y} l-7 24 M${x} ${y} l12 -24 M${x} ${y} l24 -16 M${x} ${y} l29 -7 M${x} ${y} l27 8 M${x} ${y} l18 19 M${x} ${y} l7 24`}/></g>})}
  <path d="M34 36 Q94 90 192 184" stroke="#d8b978" strokeWidth="1.5" strokeDasharray="2 8" fill="none"/>
  <g><path d="M95 91 v-27" stroke="#a9874f" strokeWidth="2"/><circle cx="95" cy="104" r="18" fill="url(#cornerRed)" stroke="#e6c98c" strokeWidth="2"/><ellipse cx="89" cy="97" rx="5" ry="8" fill="#fff" opacity=".25"/><path d="M89 84 q6 -9 12 0" fill="none" stroke="#e6c98c" strokeWidth="3"/></g>
  <g><path d="M164 154 v-22" stroke="#a9874f" strokeWidth="2"/><circle cx="164" cy="166" r="13" fill="url(#cornerGold)" stroke="#f4e2b5" strokeWidth="1.5"/></g>
  <path d="M132 116 C108 94 93 119 122 137 C145 117 156 96 132 116Z" fill="#8d1824" stroke="#d8b978" strokeWidth="2"/><path d="M122 137 l-7 25 16 -13 7 20 4 -28" fill="#9c202b" stroke="#d8b978" strokeWidth="1.5"/>
 </svg>
}
