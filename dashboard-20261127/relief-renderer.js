/* Orthographic 1 km columns. One shared WebGL context per page, no external tile or data service. */
(() => {
  'use strict';
  const surface = document.createElement('canvas');
  const gl = surface.getContext('webgl2', {alpha:true, antialias:true, premultipliedAlpha:true});
  if (!gl) return;
  const vert = `#version 300 es
    layout(location=0) in vec3 cell;
    layout(location=1) in vec3 color;
    uniform vec4 axes;  // cos/sin of bearing and tilt
    uniform vec4 origin; // focal grid position, canvas offset in CSS pixels
    uniform vec4 factor; // x,y clip units per pixel, grid pitch, column scale
    out vec3 rgb;
    out vec2 uv;
    flat out float lid;
    const vec2 quad[6]=vec2[6](vec2(0,0),vec2(0,1),vec2(1,0),vec2(1,0),vec2(0,1),vec2(1,1));
    void main(){
      int face=gl_VertexID/6;
      vec2 q=quad[gl_VertexID%6];
      vec2 pitch=vec2(axes.y,axes.x);
      vec2 xy=q;
      float z=1., light=1.;
      if(face==1){
        xy=vec2(step(0.,pitch.x),q.x); z=q.y;
        light=(pitch.x<0.?0.80:0.61)+z*0.12;
      }else if(face==2){
        xy=vec2(q.x,step(0.,pitch.y)); z=q.y;
        light=(pitch.y<0.?0.58:0.72)+z*0.13;
      }
      float wide=mix(1.,0.925,smoothstep(1.2,8.,factor.z));
      vec2 map=(cell.xy-origin.xy+(xy-0.5)*wide)*factor.z;
      float height=cell.z*z*factor.w;
      float x=dot(map,vec2(axes.x,-axes.y));
      float farY=dot(map,pitch);
      float y=farY*axes.z-height*axes.w;
      float depth=farY*axes.w+height*axes.z;
      gl_Position=vec4((vec2(x,y)+origin.zw)*factor.xy,-depth/40000.,1.);
      rgb=color*light;
      uv=q; lid=face==0?1.:0.;
    }`;
  const frag=`#version 300 es
    precision highp float;
    in vec3 rgb;
    in vec2 uv;
    flat in float lid;
    out vec4 pixel;
    void main(){
      vec2 inside=min(uv,1.-uv);
      float edge=1.-smoothstep(0.,0.06,min(inside.x,inside.y));
      pixel=vec4(mix(rgb,vec3(1.),lid*edge*.18),1.);
    }`;
  const program=gl.createProgram();
  for (const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(shader));return;
    }
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const loc = k=>gl.getUniformLocation(program,k);
  const axes=loc('axes'),origin=loc('origin'),factor=loc('factor');
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(let i=0;i<2;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);
    gl.vertexAttribDivisor(i,1);
  }
  // Separate dense values on the existing logarithmic colour scales for legibility.
  // No raw counts are inferred from colours. Equal grades have equal height for a given scale.
  function prepare(source, diverging, delta){
    const {levels,rgba,width}=source;
    let count=0;
    for(const level of levels) if(Number.isFinite(level)&&level!==0) count++;
    const cells=new Float32Array(count*6), heights=new Float32Array(levels.length);
    const exponent=diverging?(delta?0.81:1.55):3.65;
    let next=0;
    for(let i=0;i<levels.length;i++){
      const t=levels[i];
      if(!Number.isFinite(t)||t===0)continue;
      const h=Math.pow(Math.abs(t),exponent);
      heights[i]=h;
      cells[next++]=i%width+0.5;
      cells[next++]=Math.floor(i/width)+0.5;
      cells[next++]=h;
      cells[next++]=rgba[4*i]/255;
      cells[next++]=rgba[4*i+1]/255;
      cells[next++]=rgba[4*i+2]/255;
    }
    return {cells,heights,count,levels,width};
  }
  function draw(ctx,mesh,v){
    if(gl.isContextLost()) throw Error('WebGL context lost');
    const {width:w,height:h}=ctx.canvas;
    // Keep the buffer large enough for the largest visible map, avoiding allocations during comparison.
    if(surface.width<w||surface.height<h){
      surface.width=Math.max(w,surface.width);surface.height=Math.max(h,surface.height);
    }
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.cells,gl.STREAM_DRAW);
    gl.uniform4f(axes,v.c,v.s,v.ct,v.st);
    gl.uniform4f(origin,v.x,v.y,v.ox-v.w/2,v.oy-v.h/2);
    gl.uniform4f(factor,2/v.w,-2/v.h,v.k,v.high);
    gl.drawArraysInstanced(gl.TRIANGLES,0,18,mesh.count);
    ctx.drawImage(surface,0,surface.height-h,w,h,0,0,v.w,v.h);
  }
  window.ReliefGL={prepare,draw};
})();
