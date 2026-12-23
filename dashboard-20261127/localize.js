/* Translate rendered labels only. The source map IDs, values, region codes, and Korean
   strings used for data lookups never change. Cache originals for a lossless switch back. */
(() => {
  'use strict';
  const names=new Map(), words=new Map(), rules=[];
  const originals=new WeakMap();
  const attrs=['aria-label','aria-valuetext','aria-description','title','alt','placeholder'];
  const korean=/[가-힣]/;
  let nested=false;
  let language=new URLSearchParams(location.search).get('lang')==='en'?'en':'ko';
  try {
    if(parent!==window && parent.MapI18n){nested=true;language=parent.MapI18n.language}
  }catch{}
  const lex=s=>s.trim().replace(/\s+/g,' ');
  const place=s=>s.replace(/세종·청주·공주 통합분석권역/g,'Sejong–Cheongju–Gongju (combined region)')
    .replace(/[가-힣]+/g,token=>names.get(token)||token);
  function translate(s){
    if(!s||!korean.test(s))return s;
    if(words.has(s))return words.get(s);
    const a=s.indexOf(' 3D. 화살표로');
    if(a>=0)return '3D · '+translate(s.slice(0,a))+'. Arrow keys rotate and tilt, + and − zoom, and Home resets the view.';
    const d=/^(.+) · (증가|감소|순유입|순유출)$/.exec(s);
    if(d)return place(d[1])+' · '+translate(d[2]);
    for(const fn of rules){
      const translated=fn(s,place);
      if(translated!==s)return translated;
    }
    return place(s);
  }
  function label(s){return language==='en'&&s?translate(lex(s)):s}
  function original(el,key){
    const current=key ? el.getAttribute(key):el.data, saved=originals.get(el)?.get(key);
    return saved&&saved.en===current?saved.ko:current;
  }
  function apply(el,key){
    const value=key ? el.getAttribute(key):el.data;
    if(!value)return;
    const saved=originals.get(el)?.get(key);
    if(saved && value===saved.en){
      if(language==='ko'){
        if(key)el.setAttribute(key,saved.ko);else el.data=saved.ko;
        originals.get(el).delete(key);
      }
      return;
    }
    if(language!=='en'||!korean.test(value))return;
    const en=value.replace(/\S(?:[\s\S]*\S)?/,text=>translate(lex(text)));
    if(en===value)return;
    if(!originals.has(el))originals.set(el,new Map());
    originals.get(el).set(key,{ko:value,en});
    if(key)el.setAttribute(key,en);else el.data=en;
  }
  function walk(root){
    if(root.nodeType===3){apply(root,'');return}
    if(root.nodeType!==1||['script','style','noscript'].includes(root.localName))return;
    if(nested&&root.id==='national-interpretation')return; // moved to the parent before display
    for(const key of attrs)if(root.hasAttribute(key))apply(root,key);
    for(const child of root.childNodes)walk(child);
  }
  // Watch only localized fields. Map frames and 3D controls update independently.
  const observer=new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='attributes')apply(r.target,r.attributeName);
      else if(r.type==='characterData')apply(r.target,'');
      else for(const n of r.addedNodes)walk(n);
    }
  });
  function setLanguage(next,initial=false){
    language=next==='en'?'en':'ko';
    observer.disconnect();
    document.documentElement.lang=language;
    document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
    if(!initial||language==='en'){
      walk(document.querySelector('title'));
      walk(document.body);
    }
    if(language==='en')observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
    document.dispatchEvent(new Event('maplanguagechange'));
    for(const f of document.querySelectorAll('iframe')){
      try{f.contentWindow?.MapI18n?.setLanguage(language)}catch{}
    }
  }
  window.MapI18n={
    register(dict,fn){
      for(const [k,v] of Object.entries(dict))words.set(lex(k),v);
      if(fn)rules.push(fn);
    },
    places(dict){for(const [k,v] of Object.entries(dict))names.set(k,v)},
    get language(){return language},label,original,setLanguage
  };
  document.documentElement.lang=language;
  document.addEventListener('DOMContentLoaded',()=>{
    for(const b of document.querySelectorAll('[data-language]')){
      b.addEventListener('click',()=>{
        const next=b.dataset.language, u=new URL(location.href);
        if(next==='en')u.searchParams.set('lang','en');
        else u.searchParams.delete('lang');
        history.replaceState(null,'',u);
        setLanguage(next);
      });
    }
    if(nested)language=parent.MapI18n.language;
    setLanguage(language,true);
  },{once:true});
})();
