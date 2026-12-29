// Vertical stresses in a level, one-dimensional column. Compression positive.
export const constants=Object.freeze({moist:17,saturated:20,water:9.81,bottom:10});
export const cases=[
  {z:6,wt:4,ru:0,q:0},
  {z:6,wt:1,ru:0,q:0},
  {z:6,wt:1,ru:75,q:0}
];
export const limits={z:[.5,10,.1],wt:[0,10,.1],ru:[0,100,1],q:[0,80,5]};
export function parseState(search){
  const p=new URLSearchParams(search),selected=Number(p.get('case')??2);
  const state={...(Number.isInteger(selected)&&selected>=0&&selected<cases.length?cases[selected]:cases[2])};
  for(const [key,[min,max,step]] of Object.entries(limits)){
    const value=Number(p.get(key));
    if(p.get(key)?.trim() && Number.isFinite(value)&&value>=min&&value<=max)
      state[key]=+(Math.round(value/step)*step).toFixed(2);
  }
  return state;
}
export function staticAt(z,wt,q){
  const wet=Math.max(z-wt,0),moist=Math.min(z,wt);
  const total=q+moist*constants.moist+wet*constants.saturated;
  const hydro=constants.water*wet;
  return {moist,wet,total,hydro,initial:total-hydro};
}
export function reading({z,wt,ru,q}){
  const r=staticAt(z,wt,q);
  const enabled=r.wet>0;
  const ratio=enabled?ru/100:0;
  const excess=ratio*r.initial;
  const pore=r.hydro+excess;
  return {...r,enabled,ratio,excess,pore,effective:r.initial-excess};
}
export function profileCSV(state){
  // The assumed excess ratio is prescribed at the probe only.
  const out=['depth_m,water_table_m,surcharge_kPa,total_kPa,hydrostatic_kPa,initial_effective_kPa,probe,imposed_ru_at_probe,excess_kPa_at_probe,pore_kPa_at_probe,effective_kPa_at_probe'];
  const r=reading(state);
  for(let i=0;i<=100;i++){
    const z=i/10,here=Math.abs(state.z-z)<1e-8,a=staticAt(z,state.wt,state.q);
    const cols=[z,state.wt,state.q,a.total,a.hydro,a.initial,here?1:0,...(here?[r.enabled?r.ratio:'',r.excess,r.pore,r.effective]:['','','',''])];
    out.push(cols.map(x=>typeof x==='number'?+x.toFixed(6):x).join(','));
  }
  return out.join('\r\n')+'\r\n';
}
