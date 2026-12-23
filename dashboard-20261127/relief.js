/* The camera, administrative layers and interaction use the same raster space as the 2D maps.
   Screen y increases to the south. Each step in the source is one kilometre. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const grid=!!$('view-overview'), fields=grid?'[data-view]':'[data-tab]';
  const nav=document.querySelector(fields).parentElement;
  const deg=Math.PI/180, clamp=(x,l,r)=>Math.max(l,Math.min(r,x));
  const make=(type,cls,parent,text)=>{
    const node=document.createElement(type);
    node.className=cls; if(text)node.textContent=text;
    if(parent)parent.appendChild(node);
    return node;
  };
  const icons={
    plus:'M5 12h14M12 5v14',minus:'M5 12h14',
    reset:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5',
    focus:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
    pan:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
    plane:'M4 4h16v16H4zM4 12h16M12 4v16',
    cube:'M12 2 2.8 7v10L12 22l9.2-5V7L12 2ZM3 7l9 5 9-5M12 12v10'
  };
  const icon=k=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
  const bar=make('div','relief-bar');
  bar.setAttribute('role','group');bar.setAttribute('aria-label','지도 표현 방식');
  bar.innerHTML='<div class="relief-switch"><button type="button" data-dimension="2">'+icon('plane')+'2D</button><button type="button" data-dimension="3">'+icon('cube')+'3D</button></div>'+
    '<label class="relief-size">높이 <input type="range" min="25" max="250" step="5" value="100" aria-label="기둥 높이 배율"><output>100%</output></label>'+
    '<div class="relief-info"></div><span class="relief-hint">드래그 회전 · 휠 확대 · Shift + 드래그 이동</span>';
  nav.after(bar);
  const height=bar.querySelector('input'),info=bar.querySelector('.relief-info');
  const supported=!!(window.ReliefGL&&window.ReliefPalette);
  const states=new Map(),views=[];
  let enabled=false,requested=0,failed=false;
  function updateKey(){
    const signed=views.some(v=>!v.panel.hidden&&v.diverging);
    const flow=views.some(v=>!v.panel.hidden&&!v.diverging);
    const net=views.some(v=>!v.panel.hidden&&v.diverging&&!v.delta);
    const change=views.some(v=>!v.panel.hidden&&v.delta);
    const diff=net?(change?'순유출·감소':'순유출'):'감소',plus=net?(change?'순유입·증가':'순유입'):'증가';
    const key=[signed,flow,net,change].join('/');
    if(info.dataset.key===key)return;
    info.dataset.key=key;
    info.innerHTML=(signed?'<span class="relief-key"><i style="background:#2979ae"></i>'+diff+' <i style="background:#ce3f40;margin-left:5px"></i>'+plus+'</span>':'')+
     (flow?'<span class="relief-key"><i style="background:linear-gradient(90deg,#440154,#20958d,#fde725);width:32px;border-radius:2px"></i>낮음 → 높음</span>':'')+
     '<span>높이 · 색상 등급별 상대 크기</span>';
  }
  function setMode(use){
    enabled=use&&supported&&!failed;
    document.body.classList.toggle('relief-on',enabled);
    for(const b of bar.querySelectorAll('[data-dimension]')){
      const three=b.dataset.dimension==='3';
      b.setAttribute('aria-pressed',String(three===enabled));
      b.disabled=three&&(!supported||failed);
    }
    bar.querySelector('.relief-size').hidden=!enabled;
    info.hidden=!enabled;
    const hint=bar.querySelector('.relief-hint');
    hint.hidden=!enabled&&supported&&!failed;
    if(!supported||failed)hint.textContent='3D를 표시할 수 없어 2D 지도를 사용합니다. 브라우저의 그래픽 가속을 확인해 주세요.';
    for(const v of views) v.stage.hidden=!enabled;
    refresh();
  }
  function freshCamera(){return {angle:-11*deg,tilt:38*deg,zoom:1,dx:0,dy:0,pan:false}}
  function refresh(){
    if(!enabled||requested)return;
    requested=requestAnimationFrame(()=>{
      requested=0;if(!enabled)return;
      try{
        for(const v of views)if(!v.panel.hidden&&v.stage.clientWidth)render(v);
        updateKey();
      }catch(err){
        console.warn('3D 지도 전환',err); failed=true;setMode(false);
      }
    });
  }
  const checked=id=>!!$(id)?.checked;
  const paths=new WeakMap();
  function shape(f){
    if(!paths.has(f)){
      const p=new Path2D();
      for(const ring of f.paths){
        if(!ring.length)continue;
        p.moveTo(...ring[0]);
        for(let i=1;i<ring.length;i++)p.lineTo(...ring[i]);
        p.closePath();
      }
      paths.set(f,p);
    }
    return paths.get(f);
  }
  const national={box:[0,0,642,604],provinces:displaySido.features,cities:[]};
  function scope(item){
    if(!item)return national;
    const city=item.kind==='municipal';
    const cities=displayBoundaries.features.filter(f=>city?f.code===item.code:f.province===item.code);
    const provincename=displayCatalog.items.find(f=>f.kind==='province'&&f.code===(city?item.province:item.code))?.name;
    const provinces=displaySido.features.filter(f=>f.name===provincename);
    const box=item.bbox.slice();
    for(const f of cities) for(let j=0;j<4;j++)box[j]=(j<2?Math.min:Math.max)(box[j],f.bbox[j]);
    return {box,cities,provinces,provincename,city};
  }
  // Cache a high resolution cutout. Panning and rotating do not rebuild all coastal paths.
  function landTexture(v){
    const {area,config}=v;
    const prov=checked(config.prov),mun=checked(config.mun);
    const key=[prov,mun].join('/');
    if(area.texture?.key===key)return area.texture;
    const [x0,y0,x1,y1]=area.box;
    const pad=3,sz=Math.min(55,2250/Math.max(x1-x0+2*pad,y1-y0+2*pad));
    const atlas=document.createElement('canvas');
    atlas.width=Math.ceil((x1-x0+2*pad)*sz);atlas.height=Math.ceil((y1-y0+2*pad)*sz);
    const ctx=atlas.getContext('2d');
    ctx.setTransform(sz,0,0,sz,(pad-x0)*sz,(pad-y0)*sz);
    ctx.lineJoin='round';ctx.fillStyle='#fdfefd';
    const land=area.city||!area.provinces.length?area.cities:area.provinces;
    for(const f of land)ctx.fill(shape(f),'evenodd');
    // Keep the administrative reference lines visible over dense columns.
    let lines=null;
    if(mun||prov){
      lines=document.createElement('canvas');
      lines.width=atlas.width;lines.height=atlas.height;
      const pen=lines.getContext('2d');
      pen.setTransform(ctx.getTransform());pen.lineJoin='round';
      const outline=(list,size)=>{
        for(const [width,color] of [[size+3,'#ffffff90'],[size,'#14374ac9']]){
          pen.strokeStyle=color;pen.lineWidth=width/sz;
          for(const f of list)pen.stroke(shape(f));
        }
      };
      if(mun)outline(area.cities,2.5);
      if(prov)outline(area.provinces,3.6);
    }
    return area.texture={atlas,lines,key,args:[x0-pad,y0-pad,atlas.width/sz,atlas.height/sz]};
  }
  // Retain the two horizontal extremes of each 1 km row, including the offshore islands.
  // Fit the full projected width at the initial zoom for any bearing.
  const edges=new Map();
  for(const f of national.provinces)for(const ring of f.paths)for(const [x,y] of ring){
    const row=Math.floor(y),bounds=edges.get(row);
    if(bounds){bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.max(bounds[1],x)}
    else edges.set(row,[x,x]);
  }
  function nationalWidth(c,s){
    let left=Infinity,right=-Infinity;
    for(const [y,[a,b]] of edges){
      const m=(a-321)*c-(y-302)*s,n=(b-321)*c-(y-302)*s;
      left=Math.min(left,m,n);right=Math.max(right,m,n);
    }
    return {width:right-left+2,center:(right+left)/2};
  }
  function transform(view,w,h){
    const {angle,tilt,zoom,dx,dy}=view.camera;
    const regional=!!view.config.region;
    const [x0,y0,x1,y1]=view.area.box;
    const c=Math.cos(angle),s=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
    const span=regional?null:nationalWidth(c,s);
    const sx=regional?x1-x0:span.width,sy=regional?y1-y0:610;
    const base=Math.min(w*(regional ? .82:.92)/sx,h*(regional ? .98:1.02)/sy);
    const k=base*zoom;
    const high=Math.min(w,h)*(regional ? .235 : .205)*Number(height.value)/100*Math.sqrt(zoom);
    const x=regional?(x1+x0)/2:321+span.center*c,y=regional?(y1+y0)/2:302-span.center*s;
    const ox=w*(.5+dx),oy=h*(.54+dy);
    const point=(px,py,z=0)=>[ox+((px-x)*c-(py-y)*s)*k,oy+((px-x)*s+(py-y)*c)*k*ct-z*high*st];
    const floor=(u,v)=>{const a=(u-ox)/k,b=(v-oy)/(k*ct);return[x+c*a+s*b,y-s*a+c*b]};
    return {w,h,x,y,k,ox,oy,high,c,s,ct,st,point,floor};
  }
  function ground(view,ctx,v){
    const {atlas,args}=landTexture(view);
    const {k,c,s,ct,x,y,w,h,ox,oy}=v;
    ctx.save();
    ctx.translate(ox,oy);ctx.transform(c*k,s*k*ct,-s*k,c*k*ct,0,0);ctx.translate(-x,-y);
    view.plane=ctx.getTransform();
    const step=[.2,.5,1,2,5,10,20,50,100].find(n=>n*k>30)||100;
    const n=Math.max(w,h)*2/(k*ct);
    ctx.beginPath();
    for(let a=Math.floor((x-n)/step)*step;a<x+n;a+=step){ctx.moveTo(a,y-n);ctx.lineTo(a,y+n)}
    for(let b=Math.floor((y-n)/step)*step;b<y+n;b+=step){ctx.moveTo(x-n,b);ctx.lineTo(x+n,b)}
    ctx.lineWidth=.7/k;ctx.strokeStyle='#86b6c338';ctx.stroke();
    ctx.shadowColor='#254e653b';ctx.shadowOffsetY=5;ctx.shadowBlur=12;
    ctx.drawImage(atlas,...args);
    ctx.restore();
    // Horizontal map scale, before the camera's vertical foreshortening.
    const dist=[.05,.1,.2,.5,1,2,5,10,20,50,100,200].filter(t=>t*k<Math.min(78,w*.24)).pop();
    view.scale.hidden=!dist;
    if(dist){
      view.scale.style.width=(dist*k)+'px';
      view.scale.textContent=dist>=1?dist+' km':Math.round(dist*1000)+' m';
    }
  }
  function caption(ctx,name,x,y,size=12,color='#1c394c'){
    if (name!=='독도 Dokdo')name=window.MapI18n.label(name);
    ctx.font='bold '+size+'px "Malgun Gothic",sans-serif';
    ctx.textBaseline='middle';ctx.textAlign='center';
    const half=ctx.measureText(name).width/2+4;
    const w=ctx.canvas.clientWidth;
    if(x<-2||y<0||x>w+2||y>ctx.canvas.clientHeight)return;
    x=clamp(x,half,w-half);
    ctx.strokeStyle='#ffffffef';ctx.lineWidth=3;ctx.lineJoin='round';
    ctx.strokeText(name,x,y);ctx.fillStyle=color;ctx.fillText(name,x,y);
  }
  function annotations(view,ctx,v){
    const {area,config}=view;
    // Pin the actual eastern island of Dokdo in the public Ulleung-gun geometry.
    // At national scale the two island outlines occupy about one raster cell together.
    if(!config.region||view.item?.code==='47'||view.item?.code==='47940'){
      const [dx,dy]=v.point(641.677,137.373);
      if(dx>0&&dx<v.w&&dy>0&&dy<v.h){
        const dir=dx>v.w/2?-1:1;
        // Keep the label clear of Ulleungdo as the view rotates.
        const [,uy]=v.point(550.998,111.955);
        const lift=dy<60||dy>=uy&&dy<v.h-75?1:-1;
        const sz=clamp(v.w*.026,11,23);
        const tx=dx+dir*sz*2.7,ty=dy+lift*sz*1.85;
        ctx.save();
        ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(tx-dir*sz,ty-lift*sz*.65);
        ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke();
        ctx.strokeStyle='#1d4b67';ctx.lineWidth=1.5;ctx.stroke();
        ctx.beginPath();ctx.arc(dx,dy,sz*.21,0,Math.PI*2);
        ctx.fillStyle='#143f5a';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();
        caption(ctx,'독도 Dokdo',tx,ty,sz,'#123c54');
        ctx.restore();
      }
    }
    if(checked(config.munNames)){
      for(const f of area.cities)caption(ctx,f.name,...v.point(...f.label),11);
    }
    if(checked(config.names)){
      for(const f of area.provinces){
        const pos=area.city?area.cities[0]?.label:f.label;
        if(!pos)continue;
        const [x,y]=v.point(...pos);
        caption(ctx,f.name,x,y-(checked(config.munNames)?18:0),v.w<510?10:13,'#124b60');
      }
    }
    if(config.origins){
      const data=window.ReliefOrigins?.routes();
      if(!data)return;
      const {destination:dest,origins}=data;
      const [x,y]=v.point(dest.x,dest.y);
      const dot=(a,b,r,color)=>{
        ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);
        ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();
      };
      const r=clamp(v.w/690,1,1.6);
      const points=origins.map(o=>({...o,xy:v.point(o.x,o.y)}))
        .sort((a,b)=>a.xy[0]-b.xy[0]);
      for(const [j,o] of points.entries()){
        const [u,t]=o.xy;
        const dist=Math.hypot(x-u,y-t);
        const rise=Math.min(v.h*.28,24+dist*.32);
        const spread=(j-(points.length-1)/2)*Math.min(v.w*.027,dist*.047);
        const cx=(u+x)/2+spread,cy=(t+y)/2-rise*2;
        const weight=r*clamp(1.6+Math.sqrt(o.share)*.36,1.6,3.7);
        ctx.beginPath();ctx.moveTo(u,t);ctx.quadraticCurveTo(cx,cy,x,y);
        ctx.lineWidth=weight+2*r;ctx.strokeStyle='#ffffffc9';ctx.stroke();
        ctx.lineWidth=weight;ctx.strokeStyle='#005c65ef';ctx.stroke();
      }
      for(const o of points)dot(...o.xy,r*4.1,'#00747c');
      dot(x,y,7*r,'#ea591c');
      const sy=y>v.h-50?y-21*r:y+19*r;
      caption(ctx,dest.name,x,sy,14*r);
    }
  }
  function render(view){
    const {stage,canvas,mesh}=view;
    if(!mesh||!view.message.hidden)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(2.25,Math.max(1.5,window.devicePixelRatio||1),2400/Math.max(w,h));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    const ctx=canvas.getContext('2d');
    ctx.setTransform(width/w,0,0,height/h,0,0);ctx.clearRect(0,0,w,h);
    const v=view.pose=transform(view,w,h);
    ground(view,ctx,v);
    ReliefGL.draw(ctx,mesh,v);
    const {lines,args}=view.area.texture;
    if(lines){
      ctx.save();ctx.setTransform(view.plane);ctx.drawImage(lines,...args);ctx.restore();
    }
    annotations(view,ctx,v);
    view.north.style.transform='rotate('+Math.atan2(v.s,v.c*v.ct)+'rad)';
    view.pan.setAttribute('aria-pressed',String(view.camera.pan));
    canvas.dataset.ready='true';
  }
  function setPixels(view,image,mask,item){
    if(!supported||failed)return;
    const key=image.src+'|'+(mask?.src||'');
    const name=window.MapI18n.original(view.source,'alt')||window.MapI18n.original(view.source,'aria-label')||'격자 지도';
    view.caption.textContent=name;
    view.canvas.setAttribute('aria-label',name+' 3D. 화살표로 회전과 기울기 조절, 더하기와 빼기로 확대·축소, Home 키로 시점 초기화');
    if(key!==view.key||!view.mesh){
      try{
        const diverging=view.config.diff||/(?:_|\/)(?:netflow|inflow_delta|outflow_delta)\.png/.test(image.pathname||image.src)||
          /\/\d{4}_population\.png/.test(image.src);
        view.diverging=diverging;
        view.delta=!!view.config.diff||(!grid&&/\/\d{4}_(?:population|netflow)\.png/.test(image.src));
        const pixels=ReliefPalette.read(image,mask,diverging);
        view.mesh=ReliefGL.prepare(pixels,diverging,view.delta);
        if(item&&view.item!==item){
          view.area=scope(item);view.item=item;
          view.camera.dx=view.camera.dy=0;view.camera.zoom=1;
        }
        view.key=key;
      }catch(err){
        console.warn('3D 격자 지도를 표시할 수 없습니다.',err);failed=true;setMode(false);return;
      }
    }
    view.tip.hidden=true;
    view.message.hidden=true;
    view.canvas.style.visibility='';
    refresh();
  }
  // Find the first intersected column along the camera ray. In empty areas use the floor.
  function at(view,u,t){
    const {pose:v,mesh}=view;
    const floor=v.floor(u,t);
    const range=v.high*v.st/(v.k*v.ct);
    const step=Math.max(.2,range/2600);
    for(let i=range;i>=0;i-=step){
      const x=Math.floor(floor[0]+v.s*i),y=Math.floor(floor[1]+v.c*i);
      if(x<0||x>=mesh.width||y<0||y>=604)continue;
      if(mesh.heights[y*mesh.width+x]*range>=i)return [x+.5,y+.5];
    }
    return floor;
  }
  const hitCtx=document.createElement('canvas').getContext('2d');
  const provNames=new Map(displayCatalog.items.filter(f=>f.kind==='province').map(f=>[f.code,f.name]));
  function hover(view,x,y){
    const {tip,mesh,pose:v}=view;
    if(!mesh||!v||view.moving||!enabled){tip.hidden=true;return}
    const [a,b]=at(view,x,y);
    const f=displayBoundaries.features.find(f=>{
      const r=f.bbox;
      return a>=r[0]&&a<=r[2]&&b>=r[1]&&b<=r[3]&&hitCtx.isPointInPath(shape(f),a,b,'evenodd');
    });
    if(!f||view.item&&(view.area.city?f.code!==view.item.code:f.province!==view.item.code)){
      tip.hidden=true;return;
    }
    const val=(a>=0&&a<mesh.width&&b>=0&&b<604)?mesh.levels[Math.floor(b)*mesh.width+Math.floor(a)]:NaN;
    const nm=[...new Set([provNames.get(f.province),f.name].filter(Boolean))].join(' ');
    const delta=view.delta;
    let dir='';
    if(view.diverging&&val)dir=' · '+(delta?(val>0?'증가':'감소'):(val>0?'순유입':'순유출'));
    tip.textContent=nm+dir;tip.hidden=false;
    tip.style.left=clamp(x+14,4,v.w-tip.offsetWidth-4)+'px';
    tip.style.top=Math.max(4,y-tip.offsetHeight-12)+'px';
  }
  function interact(view){
    const {canvas,stage,tip,camera}=view;
    const buttons=make('div','relief-buttons',stage);
    function tool(parent,k,title,fn,markup){
      const b=make('button','relief-'+k,parent);
      b.type='button';b.innerHTML=markup||icon(k);b.title=title;b.setAttribute('aria-label',title);
      b.addEventListener('click',fn);return b;
    }
    function zoom(by,x,y){
      const old=camera.zoom;
      camera.zoom=clamp(old*by,.65,14);
      if(view.pose&&x!==undefined){
        const v=view.pose, r=camera.zoom/old;
        camera.dx+=(1-r)*(x-v.ox)/v.w;
        camera.dy+=(1-r)*(y-v.oy)/v.h;
      }else{
        camera.dx*=camera.zoom/old;camera.dy*=camera.zoom/old;
      }
      tip.hidden=true;refresh();
    }
    const reset=()=>{Object.assign(camera,freshCamera());refresh()};
    view.north=tool(stage,'north','북쪽을 위로',()=>{camera.angle=0;refresh()},
      '<svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1 5 26 12 21Z" fill="#117c80"/><path d="M12 1 19 26 12 21Z" fill="#193a53"/></svg>');
    view.pan=tool(buttons,'pan','지도 이동 모드',()=>{camera.pan=!camera.pan;refresh()});
    tool(buttons,'minus','축소',()=>zoom(1/1.35));
    tool(buttons,'plus','확대',()=>zoom(1.35));
    tool(buttons,'reset','시점 초기화',reset);
    if(document.fullscreenEnabled){
      const fs=tool(buttons,'focus','전체 화면',async()=>{
        try{
          if(document.fullscreenElement)await document.exitFullscreen();
          else await stage.requestFullscreen();
        }catch{
          fs.title='브라우저에서 전체 화면을 허용해 주세요.';
        }
      });
      document.addEventListener('fullscreenchange',()=>{
        fs.title=document.fullscreenElement===stage?'전체 화면 종료':'전체 화면';
        fs.setAttribute('aria-label',fs.title);refresh()
      });
    }
    canvas.addEventListener('keydown',e=>{
      const step=6*deg;
      switch(e.key){
        case 'ArrowLeft':camera.angle-=step;break;
        case 'ArrowRight':camera.angle+=step;break;
        case 'ArrowUp':camera.tilt=clamp(camera.tilt-step,6*deg,72*deg);break;
        case 'ArrowDown':camera.tilt=clamp(camera.tilt+step,6*deg,72*deg);break;
        case '+':case '=':zoom(1.25);break;
        case '-':zoom(.8);break;
        case 'Home':reset();break;
        default:return;
      }
      e.preventDefault();refresh();
    });
    canvas.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.metaKey)return;
      e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.0016,-.38,.38)),e.offsetX,e.offsetY)
    },{passive:false});
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      tip.hidden=true;canvas.setPointerCapture(e.pointerId);
      view.moving={x:e.clientX,y:e.clientY,...camera,drag:false};
    });
    canvas.addEventListener('pointermove',e=>{
      if(!e.isPrimary)return;
      const m=view.moving;
      if(!m){hover(view,e.offsetX,e.offsetY);return}
      const dx=e.clientX-m.x,dy=e.clientY-m.y;
      if(!m.drag&&Math.hypot(dx,dy)<4)return;
      m.drag=true;
      if(m.pan||e.shiftKey){
        camera.dx=m.dx+dx/canvas.clientWidth;camera.dy=m.dy+dy/canvas.clientHeight;
      }else{
        camera.angle=m.angle+dx*.008;
        camera.tilt=clamp(m.tilt+dy*.006,6*deg,72*deg);
      }
      refresh();
    });
    canvas.addEventListener('pointerleave',()=>{tip.hidden=true});
    canvas.addEventListener('lostpointercapture',()=>{view.moving=null});
    canvas.addEventListener('pointerup',e=>{
      if(!e.isPrimary)return;
      if(view.moving&&!view.moving.drag&&view.pose&&view.mesh&&view.config.origins){
        window.ReliefOrigins?.pick(...at(view,e.offsetX,e.offsetY));
      }
      view.moving=null;
    });
    canvas.addEventListener('dblclick',e=>zoom(1.6,e.offsetX,e.offsetY));
  }
  function register(id,config){
    const source=$(id),panel=source.closest('[role=tabpanel]');
    if(id==='region-map'){
      const box=make('div','relief-wrap');
      source.before(box);box.append(source);
    }
    const stage=make('div','relief-stage',source.parentElement);
    const canvas=make('canvas','relief-scene',stage);
    stage.hidden=true;canvas.tabIndex=0;
    const camera=states.get(panel)||freshCamera();
    states.set(panel,camera);
    const view={source,panel,stage,canvas,config,camera,area:national,
      caption:make('div','relief-caption',stage),tip:make('div','relief-tip',stage),
      scale:make('span','relief-scale',stage),message:make('div','relief-message',stage,'지도 준비 중')};
    view.tip.hidden=true;views.push(view);interact(view);
    const resize=new ResizeObserver(refresh);resize.observe(stage);
    if(!config.region){
      const load=()=>{
        if(!panel.hidden&&source.complete&&source.naturalWidth&&enabled)setPixels(view,source,null,null);
      };
      source.addEventListener('load',load);
      source.addEventListener('error',()=>pending(view,'지도를 불러오지 못했습니다. 연도나 조건을 다시 선택해 주세요.'));
      new MutationObserver(()=>{
        if(!enabled)return;
        if(source.complete&&source.naturalWidth)load();
        else if(view.key!==source.src+'|')pending(view,'지도 준비 중');
      }).observe(source,{attributes:true,attributeFilter:['src']});
      view.sync=load;
    }
  }
  function pending(v,text){
    v.canvas.style.visibility='hidden';
    v.canvas.dataset.ready='false';
    v.message.hidden=false;v.message.textContent=text;v.tip.hidden=true;
  }
  if(grid){
    const overview={prov:'overview-sido-boundary'};
    for(const m of ['inflow','outflow','netflow'])register('overview-'+m,overview);
    register('large-net-map',{...overview,names:'net-sido-names',origins:true});
    for(const id of ['a-map','b-map'])register(id,{prov:'compare-sido-boundary',names:'compare-sido-names'});
    register('region-map',{...overview,names:'net-sido-names',mun:'region-boundary',munNames:'region-labels',region:true});
    document.addEventListener('reliefroutes',refresh);
  }else{
    register('national-image',{prov:'national-boundary',names:'national-names'});
    for(const id of ['cmp-a','cmp-b','cmp-diff'])register(id+'-image',{prov:'cmp-boundary',names:'cmp-names',diff:id==='cmp-diff'});
    for(const side of ['a','b']){
      const id='rc-'+side;
      register(id+'-map',{region:true,mun:id+'-boundary',munNames:id+'-labels'});
    }
  }
  function sync(){
    for(const view of views)if(!view.panel.hidden)view.sync?.();
    refresh();
  }
  window.Relief={
    region(source,image,mask,item){
      const v=views.find(t=>t.source===source);
      v.sync=()=>setPixels(v,image,mask,item);
      if(enabled)v.sync();
    },
    wait(source,error=false){
      const v=views.find(t=>t.source===source);
      v.sync=null;
      pending(v,error?'지역 지도를 불러오지 못했습니다.':'지도 준비 중');
    }
  };
  bar.querySelectorAll('[data-dimension]').forEach(b=>b.addEventListener('click',()=>{
    setMode(b.dataset.dimension==='3');if(enabled)sync();
  }));
  height.addEventListener('input',()=>{
    bar.querySelector('output').textContent=height.value+'%';refresh();
  });
  function stopPlayback(){
    const player=$(grid?'play':'national-play');
    if(player?.getAttribute('aria-pressed')==='true')player.click();
  }
  document.addEventListener('reliefpause',stopPlayback);
  document.querySelectorAll(fields).forEach(b=>b.addEventListener('click',()=>{
    if(grid?['region','compare'].includes(b.dataset.view):b.dataset.tab!=='national')stopPlayback();
    if(enabled)sync();
  }));
  document.addEventListener('change',refresh);
  document.addEventListener('maplanguagechange',()=>{for(const v of views)v.tip.hidden=true;refresh()});
  // The profile link opens the same destination, year, age group and view as its preview.
  document.addEventListener('DOMContentLoaded',()=>{
    if(!grid)return;
    let q=new URLSearchParams(location.search);
    try{if(window.parent!==window&&window.parent.MapI18n)q=new URLSearchParams(parent.location.search)}catch{}
    if(q.get('view')!=='net')return;
    for(const [id,key] of [['year','year'],['group','group'],['origin-region','to']]){
      const e=$(id),val=q.get(key);
      if(val&&Array.from(e.options).some(o=>o.value===val)){
        e.value=val;e.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
    document.querySelector('[data-view="net"]').click();
    if(q.get('viewpoint')==='profile'){
      const net=views.find(v=>v.config.origins);
      net.camera.angle=18*deg;
      net.camera.tilt=35*deg;
      height.value='180';height.dispatchEvent(new Event('input'));
    }
  });
  setMode(true);if(enabled)sync();
})();
