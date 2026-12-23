/* The two public map projections have different coordinates. Each anchor falls
   inside the eastern island outline in the corresponding Ulleung-gun geometry. */
window.MapI18n.register({'독도':'Dokdo'});
document.addEventListener('DOMContentLoaded',()=>{
  const ns='http://www.w3.org/2000/svg';
  const selector='svg[viewBox="0 0 642 604"]:not(.origin-map-overlay), #before.map, #after.map, #third.map';
  for(const svg of document.querySelectorAll(selector)){
    const national=svg.classList.contains('map')&&['before','after','third'].includes(svg.id);
    const [x,y]=national?[619.78,154.44]:[641.677,137.373];
    const pin=document.createElementNS(ns,'g');
    pin.setAttribute('aria-hidden','true');
    pin.style.pointerEvents='none';
    const add=(tag,props)=>{
      const el=document.createElementNS(ns,tag);
      for(const [key,val] of Object.entries(props))el.setAttribute(key,val);
      pin.appendChild(el);return el;
    };
    add('line',{x1:x,y1:y,x2:x-25,y2:y+22,stroke:'#143f5a','stroke-width':1.6});
    add('circle',{cx:x,cy:y,r:3.5,fill:'#143f5a'});
    add('text',{x:x-33,y:y+40,style:'text-anchor:middle;font:bold 16px sans-serif;fill:#143f5a;stroke:white;stroke-width:3;paint-order:stroke'}).textContent='독도';
    svg.appendChild(pin);
  }
});
