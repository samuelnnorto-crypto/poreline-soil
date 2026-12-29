import {cases,limits,reading,parseState,profileCSV} from './model.mjs';
import {section,chart,exportSection} from './section.mjs';
const $=id=>document.getElementById(id);
let zh=new URLSearchParams(location.search).get('lang')==='zh';
let state=parseState(location.search),timer;
const t=(a,b)=>zh?b:a,dx=x=>Number(x.toFixed(5)),fix=x=>x.toFixed(2);
const scenarioButtons=Array.from(document.querySelectorAll('[data-case]'));
function paint(){
  const {z,q,wt,ru}=state;
  const r=reading(state);
  const percent=Math.round(100*(1-r.ratio));
  for(const key of Object.keys(limits)){
    const el=$(key);
    const display=key==='ru'?(r.enabled?ru+'%':t('Off','停用')):key==='q'?q+' kPa':state[key].toFixed(1)+' m';
    el.value=state[key];
    el.setAttribute('aria-valuetext',display);
    el.previousElementSibling.value=display;
  }
  $('ru').disabled=!r.enabled;
  for(const [i,btn] of scenarioButtons.entries())btn.setAttribute('aria-pressed',Object.keys(limits).every(k=>state[k]===cases[i][k]));
  $('scene').innerHTML=section(state,zh);
  $('scene').setAttribute('aria-label',t('Sand section. Water table at '+wt+' m, probe at '+z+' m.','砂土剖面，地下水位埋深 '+wt+' 米，测点深度 '+z+' 米。'));
  $('chart').innerHTML=chart(state);
  $('answer').textContent=fix(r.effective);
  $('retained').textContent=percent+t('% of initial stress remains','% 初始有效应力保留');
  [r.effective,r.hydro,r.excess].forEach((v,i)=>$('bar').children[i].style.width=100*v/r.total+'%');
  $('bar').setAttribute('aria-label',t('Effective, hydrostatic and excess pressures in kPa. ','有效应力、静水压力和超孔压，单位千帕。')+[r.effective,r.hydro,r.excess].map(fix).join(', '));
  $('hint').textContent=!r.enabled?t('The probe is at or above the water table. Excess pressure is off. Move it deeper or raise the water table.','测点位于水位线上或以上，超孔压已停用。请加深测点或抬高水位。'):
    t('The ratio is an input at the probe. A smaller water table depth means higher groundwater.','超孔压比是测点处的设定值。水位埋深越小，地下水位越高。');
  $('steps').innerHTML=[
    [t('Total vertical stress','竖向总应力'),`σᵥ = ${q} + 17 × ${dx(r.moist)} + 20 × ${dx(r.wet)} = ${fix(r.total)} kPa`],
    [t('Hydrostatic pressure','静水压力'),`u₀ = 9.81 × ${dx(r.wet)} = ${fix(r.hydro)} kPa`],
    [t('Initial effective stress','初始有效应力'),`σ′ᵥ₀ = ${dx(r.total)} − ${dx(r.hydro)} = ${dx(r.initial)} kPa`],
    [t('Imposed excess pore pressure','设定的超孔隙水压力'),`Δu = ${dx(r.ratio)} × ${dx(r.initial)} = ${dx(r.excess)} kPa`],
    [t('Remaining effective stress','剩余有效应力'),`σ′ᵥ = ${dx(r.total)} − (${dx(r.hydro)} + ${dx(r.excess)}) = ${fix(r.effective)} kPa`]
  ].map(([heading,formula])=>`<li><b>${heading}</b><code>${formula}</code></li>`).join('');
  const change=$('change');
  if(!r.enabled)change.textContent=t('Suction is ignored. Here the entire vertical load is assigned to the soil skeleton. Set the water table shallower than the probe to explore excess pressure.','本例忽略吸力，当前位置的竖向荷载全部由土骨架承担。把水位抬到测点之上可以试验超孔压。');
  else if(ru===100)change.textContent=t('At the imposed limit, pore pressure equals the total vertical stress. The effective vertical stress falls to zero. This illustrates a mechanism of initial liquefaction in loose saturated sand. It does not establish that a site will liquefy.','在设定的极限状态下，孔压等于竖向总应力，竖向有效应力降至零。这展示了疏松饱和砂土初始液化的一种机制，不能据此判断场地是否会液化。');
  else if(ru===0)change.textContent=t('Only hydrostatic pressure acts. Raising the water table through the sand above the probe adds some weight, but raises water pressure by more. Each metre of rise in that interval reduces effective stress by 6.81 kPa.','现在只有静水压力。水位在测点上方的砂层里上升时，土体总重增加，但水压力增加得更多。在该范围内，水位每上升 1 米，有效应力降低 6.81 千帕。');
  else change.textContent=t(`Keep the overburden fixed at ${fix(r.total)} kPa. An extra ${fix(r.excess)} kPa of pore pressure leaves ${percent}% of the original effective stress. Move the ratio towards 100% to see how the grains can lose contact force.`,`保持竖向总应力 ${fix(r.total)} 千帕不变。额外产生 ${fix(r.excess)} 千帕孔压后，初始有效应力还剩 ${percent}%。将超孔压比推向 100%，观察颗粒之间的传力如何减弱。`);
  $('limit').textContent=r.enabled&&ru===100?t('Remove excess pressure','消除超孔压'):t('Try the limiting case','试试极限状态');
}
function localize(){
  document.documentElement.lang=zh?'zh-CN':'en';
  for(const e of document.querySelectorAll('[data-cn]')){e.dataset.en??=e.textContent;e.textContent=t(e.dataset.en,e.dataset.cn)}
  $('language').textContent=t('中文','English');paint();
}
for(const key of Object.keys(limits)){
  $(key).oninput=()=>{state[key]=Number($(key).value);paint()};
}
for(const [i,btn] of scenarioButtons.entries())btn.onclick=()=>{state={...cases[i]};paint()};
$('scene').onclick=e=>{
  // Mouse clicks may be quantised to a whole pixel by the browser.
  const y=Number.isInteger(e.clientY)?e.clientY+.5:e.clientY;
  const pt=new DOMPoint(e.clientX,y).matrixTransform($('scene').getScreenCTM().inverse());
  if(pt.y<106)return;
  state.z=Math.max(.5,Math.min(10,Math.round((pt.y-108)/3.2)/10));paint();
};
$('language').onclick=()=>{zh=!zh;localize()};
$('limit').onclick=()=>{
  const atLimit=reading(state).ratio===1;
  if(state.z<=state.wt)state.wt=+(state.z/2).toFixed(1);
  state.ru=atLimit?0:100;
  paint();
};
function save(data,extension,mime){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:mime}));
  a.href=url;a.download='Poreline-'+state.z+'m.'+extension;a.click();setTimeout(()=>URL.revokeObjectURL(url),25000);
}
$('csv').onclick=()=>save(profileCSV(state),'csv','text/csv;charset=utf-8');
$('picture').onclick=()=>save(exportSection(state,zh),'svg','image/svg+xml');
$('share').onclick=async()=>{
  const url=new URL(location.href);
  url.search=new URLSearchParams({...state,lang:zh?'zh':'en'});url.hash='';
  try{await navigator.clipboard.writeText(url.href);clearTimeout(timer);$('status').textContent=t('Scenario link copied','情景链接已复制');timer=setTimeout(()=>$('status').textContent='',2400)}
  catch{window.prompt(t('Copy this link','请复制这个链接'),url.href)}
};
localize();
