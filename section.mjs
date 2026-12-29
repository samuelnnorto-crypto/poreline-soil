import {reading,staticAt} from './model.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
const yAt=z=>108+32*z;
const two=n=>n.toFixed(2);
function fir(x,y,h,fill){
  return `<g transform="translate(${x} ${y}) scale(${h/60})"><path d="M-2 0v-26h4V0" fill="#765b42"/><path d="M0 -61L-12 -36L-7 -36L-17 -20L-11 -20L-19 -7L18 -7L10 -20L16 -20L7 -36L11 -36Z" fill="${fill}"/><path d="M0 -53V-8L15 -8L5 -23L11 -21L4 -37H8Z" fill="#122f39" opacity=".22"/></g>`;
}
const scenery=`
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#cde7ed"/><stop offset="1" stop-color="#fff6d9"/></linearGradient>
 <linearGradient id="wet" x2="0" y2="1"><stop stop-color="#80c3c8"/><stop offset="1" stop-color="#498896"/></linearGradient>
 <pattern id="sand" width="48" height="34" patternUnits="userSpaceOnUse">
 <path d="M3 7l6 -2m27 7l4 2M14 28h6m7-24h3" stroke="#714622" stroke-width="1.5" opacity=".3" stroke-linecap="round"/>
 <g fill="#6c4022" opacity=".45"><circle cx="12" cy="13" r="1.2"/><circle cx="37" cy="24" r="1.5"/><circle cx="23" cy="17" r=".86"/><circle cx="3" cy="25" r=".8"/></g>
 <path d="M24 21l4-2 3 3-5 3zM43 2h2l1 2-5 1z" fill="#ffe9bf" opacity=".6"/></pattern>
 <pattern id="silt" width="45" height="30" patternUnits="userSpaceOnUse">
 <g stroke="#184858" stroke-width="1.3" opacity=".47"><path d="M9 6h4m14 10l5 1m4 7l5-1M4 26l4-1"/><circle cx="19" cy="15" r="1"/><circle cx="34" cy="3" r="1"/></g>
 <path d="M5 15l3-2 3 2-2 3zM19 24h4l-2 2zM24 4l4 1" fill="#d2eee5" opacity=".75"/></pattern>
 <clipPath id="lens"><circle cx="520" cy="261" r="85"/></clipPath>
</defs>
<rect width="680" height="112" fill="url(#sky)"/>
<circle cx="510" cy="46" r="26" fill="#fff6cb"/>
<path fill="#fff" opacity=".8" d="M53 38h123q-6-8-25-6-9-16-27-7-26-26-43 5-15-5-28 8M313 20h72q-6-7-17-4-15-23-31 0-12-3-24 4"/>
<path d="M0 65L63 47 87 53 136 41 201 67 258 51 299 58 367 33 409 54 470 71 526 50 552 54 608 27 648 43 680 39V112H0Z" fill="#a9c8c3"/>
<path d="M0 74L104 58 167 81 236 69 297 80 374 58 413 63 460 82 549 69 584 73 618 61 680 72V112H0Z" fill="#82aca5"/>
${range(35).map(i=>fir(i*22,104,20+(i*1897%25),'#608f83')).join('')}
<path d="M0 91Q100 77 181 88T342 89T515 80T680 84V108H0Z" fill="#a4b975"/>
${[[82,107,53],[103,107,79],[128,109,47],[153,109,30],[558,106,46],[583,109,74],[619,108,94],[647,109,51]].map(([x,y,h],i)=>fir(x,y,h,i%2?'#215a51':'#377565')).join('')}
<path fill="#647f4a" d="M0 104L188 101 222 104 372 102 440 103 550 98 680 102V112H0Z"/>
<path d="M0 108H680" stroke="#334c36" stroke-width="3"/>`;
function grainLens(r,zh){
  const solid=1-r.ratio;
  const water=r.enabled?'#4c9da9':'#ecd4af';
  const nodes=range(7).flatMap(j=>range(7).map(i=>[418+i*32+(j%2)*16,177+j*28]));
  let edges='';
  if(solid>0)for(let i=0;i<nodes.length;i++){
    const [x,y]=nodes[i];
    for(const [u,v] of nodes.slice(i+1)){
      if(Math.hypot(x-u,y-v)<33&&y!==v)edges+=`<path d="M${x+(u-x)*.31} ${y+(v-y)*.31}L${x+(u-x)*.69} ${y+(v-y)*.69}"/>`;
    }
  }
  return `<g>
   <circle cx="520" cy="264" r="94" fill="#163e47" opacity=".25"/>
   <circle cx="520" cy="261" r="93" fill="white" stroke="#264953" stroke-width="2"/>
   <g clip-path="url(#lens)"><rect x="429" y="167" width="184" height="183" fill="${water}"/>
   ${nodes.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="15.6" fill="${['#efc88f','#f8dfae','#e4b879','#f3d4a0','#edc28a'][i%5]}" stroke="#84603f" stroke-width="1.25"/><path d="M${x-9} ${y-3}q2-7 9-7" stroke="#fff1cd" stroke-width="2" fill="none"/>`).join('')}
   <g stroke="#752d21" stroke-width="${1+solid*7}" stroke-linecap="round" opacity="${.22+solid*.78}">${edges}</g>
   </g>
   <rect x="440" y="365" width="160" height="30" rx="15" fill="#153d47"/>
   <text x="520" y="385" text-anchor="middle" fill="white" font-size="14">${zh?'颗粒接触示意':'Grain contacts'}</text>
  </g>`;
}
function label(x,y,w,text,fill){
  return `<g transform="translate(${x} ${y})"><rect width="${w}" height="30" y="-15" rx="6" fill="${fill}"/><text x="${w/2}" y="5" font-size="14" font-weight="650" text-anchor="middle" fill="#fff">${text}</text></g>`;
}
export function section(state,zh=false){
  const r=reading(state),probe=yAt(state.z),water=yAt(state.wt);
  const top=Math.max(124,Math.min(water,410));
  const arrowHeight=22+state.q*.45;
  const arrows=state.q?`<rect x="226" y="99" width="214" height="9" fill="#243c48"/>
    ${range(5).map(i=>`<path d="M${248+42*i} ${94-arrowHeight}v${arrowHeight}m-5 -7 5 7 5 -7" stroke-width="3" stroke="#243c48" fill="none"/>`).join('')}
    ${label(283,Math.max(17,79-arrowHeight),100,state.q+' kPa','#243c48')}`:'';
  return `<g font-family="Manrope, Arial, sans-serif">
  ${scenery}${arrows}
  <rect x="0" y="109" width="680" height="320" fill="#e9bc7e"/>
  <rect y="109" width="680" height="320" fill="url(#sand)"/>
  <rect y="${water}" width="680" height="${428-water}" fill="url(#wet)"/>
  <rect y="${water}" width="680" height="${428-water}" fill="url(#silt)"/>
  <g stroke="#fff" stroke-width="1" opacity=".21">
  ${range(4).map(i=>`<path d="M0 ${172+i*64}H680"/>`).join('')}</g>
  <path d="M0 ${water}H680" stroke="#e9ffff" stroke-width="4"/>
  <path d="M0 ${water}H680" stroke="#116383" stroke-width="2"/>
  <path d="M104 ${water-10}h20l-10 10z" fill="#ecffff" stroke="#125973" stroke-width="1.6"/>
  <rect width="60" height="340" x="0" y="89" fill="#fdfcf4" fill-opacity=".91"/>
  <g fill="#273e43" font-size="14" text-anchor="end">
  ${range(11).map(i=>`<path d="M${i%2?50:43} ${yAt(i)}H60" stroke="#314b4b" stroke-width="1.5"/>${i%2?'':`<text x="37" y="${Math.min(424,yAt(i)+5)}">${i} m</text>`}`).join('')}</g>
  <path d="M60 ${probe}H334L433 261" fill="none" stroke="white" stroke-width="3" stroke-dasharray="6 5"/>
  <path d="M334 104V${probe}" stroke="#193e45" stroke-width="3"/>
  <path d="M330 108v${probe-108}" stroke="white" stroke-width="2"/>
  <circle cx="334" cy="${probe}" r="10" fill="#b94724" stroke="white" stroke-width="4"/>
  ${label(126,top,zh?128:151,(zh?'水位深度 ':'Water table ')+state.wt.toFixed(1)+' m','#115774')}
  ${label(zh?291:285,probe<175?probe+35:probe-35,zh?86:99,(zh?'测点 ':'At ')+state.z.toFixed(1)+' m','#863b26')}
  ${grainLens(r,zh)}</g>`;
}
export function chart(state){
  const max=300,r=reading(state);
  const X=v=>54+v/max*510,Y=d=>44+d*21;
  let curves='';
  for(const [key,color,dash] of [['total','#34434b',''],['hydro','#1166ab','8 4'],['initial','#08735e','3 3']]){
    const points=[0,state.wt,10].map(d=>X(staticAt(d,state.wt,state.q)[key])+','+Y(d));
    curves+=`<polyline points="${points.join(' ')}" stroke="${color}" stroke-width="3.2" stroke-dasharray="${dash}" fill="none"/>`;
  }
  return `<g font-family="Manrope, Arial, sans-serif" font-size="14" fill="#49606a">
  ${range(6).map(i=>`<text x="39" y="${Y(i*2)+5}" text-anchor="end">${i*2} m</text><path d="M54 ${Y(i*2)}H564" stroke="#cbd9d8"/>`).join('')}
  ${range(7).map(i=>`<text x="${X(i*50)}" y="30" text-anchor="middle">${i*50}</text><path d="M${X(i*50)} 44V254" stroke="#cfdfdb"/>`).join('')}
  <text x="580" y="30">kPa</text>${curves}
  <path d="M54 ${Y(state.z)}H564" stroke="#9a573b" stroke-width="1.4" stroke-dasharray="4 3"/>
  <path d="M${X(r.initial)} ${Y(state.z)}H${X(r.effective)}" stroke="#b64119" stroke-width="4"/>
  <circle cx="${X(r.effective)}" cy="${Y(state.z)}" r="7.5" fill="#b64119" stroke="white" stroke-width="2"/>
  <text x="${X(r.effective)+12}" y="${Y(state.z)+(state.z<1?20:-12)}" fill="#87391a" stroke="white" paint-order="stroke" stroke-width="5" font-weight="700">${two(r.effective)} kPa</text>
  </g>`;
}
export function exportSection(state,zh){
  const r=reading(state);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1360" height="1140" viewBox="0 0 680 570">
    <title>Poreline | ${zh?'竖向有效应力':'Vertical effective stress'}</title>
    <rect width="680" height="570" fill="#f8f8f3"/>
    ${section(state,zh)}
    <g font-family="Arial,sans-serif" fill="#153d47">
      <text x="25" y="469" font-size="20" font-weight="bold">${zh?'总应力 − 孔隙水压力 = 有效应力':'Total stress − pore pressure = effective stress'}</text>
      <text x="25" y="497" font-size="21">${two(r.total)} − ${two(r.pore)} = ${two(r.effective)} kPa</text>
      <text x="25" y="524" font-size="15">γ = 17, γsat = 20, γw = 9.81 kN/m³   •   q = ${state.q} kPa   •   Δu = ${two(r.excess)} kPa</text>
      <text x="25" y="550" font-size="13">Poreline · ${zh?'教学示意图，非现场液化预测。':'Teaching illustration only. Values rounded independently. No site prediction.'}</text>
    </g></svg>`;
}
