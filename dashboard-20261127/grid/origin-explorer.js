/* Prototype only. Requires verified public aggregate assets; no model inference occurs here. */
(() => {
  'use strict';

  const image = document.getElementById('large-net-map');
  const view = document.getElementById('view-net');
  const year = document.getElementById('year');
  const group = document.getElementById('group');
  if (!image || !view || !year || !group) return;
  const el = (tag, attrs={}, text='') => { const n=document.createElement(tag); for(const [k,v] of Object.entries(attrs)) k==='class'?n.className=v:n.setAttribute(k,String(v)); if(text)n.textContent=text; return n; };
  const root=el('section',{class:'origin-explorer','aria-labelledby':'origin-heading'});
  const heading=el('h3',{id:'origin-heading'},'선택 지점이 속한 권역의 출발지역');
  const note = el('ul', {class:'origin-note'});
  note.append(
    el('li', {}, '지도 지점 또는 지역 목록에서 선택 / 전체 유입 대비 상위 10개 출발 권역 표시 / 나머지 출발 권역 미표시'),
    el('li', {}, '선택 공통 권역 전체의 이동 전망 / 격자 간 이동경로와 구분 / 참고 행정경계와 통합 권역의 범위 차이')
  );
  const controls=el('div',{class:'origin-selection'}), regionLabel=el('label',{for:'origin-region'},'지역 선택'), region=el('select',{id:'origin-region'}), limitLabel=el('label',{for:'origin-limit'},'지도에 표시할 출발 권역'), limit=el('select',{id:'origin-limit'});
  for(const [v,t] of [['10','상위 10개'],['5','상위 5개']]) {const o=el('option',{value:v},t);limit.appendChild(o)}
  region.appendChild(el('option',{value:''},'지역을 선택하세요'));controls.append(regionLabel,region,limitLabel,limit);
  const status=el('p',{class:'origin-status',role:'status','aria-live':'polite'},'권역 간 이동 자료 불러오는 중');
  const summary=el('p',{},''), detail=el('ol',{'aria-label':'출발 권역별 예측 이동량'}), foot=el('p',{class:'origin-overflow'},'');
  root.append(heading,note,controls,status,summary,detail,foot);view.append(root);
  image.classList.add('origin-click-target');image.setAttribute('tabindex','0');image.setAttribute('aria-label','순이동 격자 지도. 마우스로 지점을 선택하거나 아래 지역 선택 목록을 이용하세요.');
  const container=image.closest('.province-map'); if(!container)return;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('class','origin-map-overlay');svg.setAttribute('viewBox','0 0 642 604');svg.setAttribute('preserveAspectRatio','xMidYMid meet');svg.setAttribute('aria-hidden','true');container.append(svg);
  const fmt=x=>Number(x).toLocaleString('ko-KR',{maximumFractionDigits:3});
  let catalog=null, shapes=[], selected=null, result=null, serial=0, observed='';

  function buildShape(feature){const path=new Path2D();for(const ring of feature.paths){ring.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath()}return {feature,path}}
  const context=document.createElement('canvas').getContext('2d');
  // Both projections use the same visible origins, shares and reference positions.
  let routes=null;
  function draw(){
    routes=null;
    try { drawRoutes(); }
    finally { document.dispatchEvent(new CustomEvent('reliefroutes',{detail:routes})); }
  }
  function drawRoutes(){
    svg.replaceChildren();if(!result||!catalog)return;
    const nodes=new Map(catalog.nodes.map(n=>[String(n.id),n]));const dest=nodes.get(String(result.destination));if(!dest||!Array.isArray(dest.anchor))return;
    const n=limit.value==='all'?result.origins.length:Number(limit.value);const shown=result.origins.slice(0,n);
    const point=node=>({x:node.anchor[0],y:node.anchor[1],name:node.name});
    routes={destination:point(dest),origins:[]};
    for(const entry of shown){
      const node=nodes.get(String(entry.origin));
      if(Array.isArray(node?.anchor))routes.origins.push({...point(node),share:entry.share});
    }
    const def=document.createElementNS(ns,'defs'),mark=document.createElementNS(ns,'marker');mark.setAttribute('id','origin-arrowhead');mark.setAttribute('viewBox','0 0 10 10');mark.setAttribute('refX','8');mark.setAttribute('refY','5');mark.setAttribute('markerWidth','5');mark.setAttribute('markerHeight','5');mark.setAttribute('orient','auto-start-reverse');const tip=document.createElementNS(ns,'path');tip.setAttribute('d','M 0 0 L 10 5 L 0 10 z');tip.setAttribute('fill','#007e83');mark.append(tip);def.append(mark);svg.append(def);
    for(const entry of shown){const node=nodes.get(String(entry.origin));if(!node||!Array.isArray(node.anchor))continue;const [x,y]=node.anchor,[dx,dy]=dest.anchor;const line=document.createElementNS(ns,'line');line.setAttribute('x1',x);line.setAttribute('y1',y);line.setAttribute('x2',dx);line.setAttribute('y2',dy);line.setAttribute('marker-end','url(#origin-arrowhead)');line.setAttribute('class','origin-path');svg.append(line);const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','2.6');dot.setAttribute('class','origin-dot');svg.append(dot)}
    const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',dest.anchor[0]);dot.setAttribute('cy',dest.anchor[1]);dot.setAttribute('r','4');dot.setAttribute('class','origin-destination');svg.append(dot);
    detail.replaceChildren();for(const item of shown){const node=nodes.get(String(item.origin));detail.append(el('li',{},`${node?.name||'권역 '+item.origin}: ${fmt(item.share)}%`))}foot.textContent=`• 표시: 상위 ${result.origins.length}개 출발 권역 중 ${shown.length}개 / 비율: 선택 권역 전체 예측 유입 대비 비중 / 나머지 권역 미표시 / 점: 권역 참고 위치`;
  }
  function refresh(){
    try { update(); } finally { draw(); }
  }
  function update(){
    observed=String(year.value)+'|'+String(group.value);const ticket=++serial;result=null;detail.replaceChildren();summary.textContent='';foot.textContent='';
    if(!catalog){status.textContent='권역 간 이동 자료를 불러올 수 없음';return}
    if(!selected){status.textContent='지도 지점 또는 지역 목록에서 선택';return}
    const destination=catalog.county_to_node[selected.code];if(destination===undefined||destination===null){status.textContent='선택 지역에 대응하는 공통 권역 없음';return}
    const y=String(year.value),g=String(group.value);if(!/^20\d\d$/.test(y)||!['total','young','senior','age20','age30'].includes(g)){status.textContent='선택한 연도 또는 집단의 자료 없음';return}
    status.textContent='출발 권역별 전망을 불러오는 중';
    try{const pairs=originDisplay[g]?.[Number(y)-2025]?.[destination];if(ticket!==serial)return;
      if(!Array.isArray(pairs)||pairs.length%2)throw new Error('invalid');
      const entries=[];for(let i=0;i<pairs.length;i+=2)entries.push([pairs[i],pairs[i+1]]);
      const nodes=new Map(catalog.nodes.map(n=>[String(n.id),n]));const origins=entries.map(x=>({origin:x[0],share:x[1]})).filter(x=>nodes.has(String(x.origin))&&Number.isFinite(x.share)&&x.share>=0&&x.share<=100).sort((a,b)=>b.share-a.share);result={destination,origins};const node=nodes.get(String(destination));status.textContent=`${y}년 · ${selected.name} 선택 · 공통 권역 ${node?.name||destination}`;
      summary.textContent=origins.length?'선택 권역 유입 전망에서 비중이 큰 출발 권역':'해당 조건의 양수 유입 전망 없음';
    }catch(_){if(ticket!==serial)return;status.textContent='선택한 연도와 집단의 출발 권역 자료 없음'}
  }
  function choose(feature){selected=feature||null;region.value=selected?selected.code:'';refresh()}
  function pick(x,y){
    if(!catalog||!shapes.length){refresh();return false}
    const matches=shapes.filter(s=>context.isPointInPath(s.path,x,y,'evenodd'));
    if(matches.length===1){choose(matches[0].feature);return true}
    choose(null);
    status.textContent=matches.length?'참고 경계가 겹치는 지점: 아래 지역 목록에서 선택':'참고 경계 안의 지역을 선택';
    return false;
  }
  window.ReliefOrigins={pick,routes:()=>routes};
  image.addEventListener('click',e=>{
    if(!catalog){refresh();return}
    const box=image.getBoundingClientRect();
    pick((e.clientX-box.left)/box.width*catalog.width,(e.clientY-box.top)/box.height*catalog.height);
  });
  region.addEventListener('change',()=>choose(shapes.find(x=>x.feature.code===region.value)?.feature||null));limit.addEventListener('change',draw);year.addEventListener('change',refresh);group.addEventListener('change',refresh);for(const id of ['back','next'])document.getElementById(id)?.addEventListener('click',refresh);setInterval(()=>{if(selected&&observed!==String(year.value)+'|'+String(group.value))refresh()},100);
  Promise.resolve([originCatalog,displayBoundaries]).then(([c,b])=>{
    if(c.width!==642||c.height!==604||!Array.isArray(c.nodes)||!c.county_to_node||!Array.isArray(b.features))throw new Error('invalid');catalog=c;shapes=b.features.map(buildShape);const items=[...b.features].sort((a,z)=>a.name.localeCompare(z.name,'ko'));for(const f of items){if(c.county_to_node[f.code]!==undefined)region.append(el('option',{value:f.code},`${f.name} (${f.code})`))}refresh();
  }).catch(()=>{catalog=null;status.textContent='권역 간 이동 자료를 불러올 수 없음'});
})();
