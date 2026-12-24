/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* Keep in-progress projects and audio graphs alive across appearance changes. */
(() => {
  'use strict';
  const query=new URLSearchParams(location.search);
  let ready=false;
  function apply({theme,lang,expert}) {
    const classes=document.body.classList;
    classes.toggle('light',theme==='light');
    classes.toggle('theme-slate',theme==='slate');
    classes.toggle('expert',expert===true);
    const next=['en','ja','ko'].includes(lang)?lang:'zh-CN';
    document.documentElement.lang=next;
    document.documentElement.style.colorScheme=theme==='light'&&!expert?'light':'dark';
    if(ready) {
      scoreLocale.apply();
      window.dispatchEvent(new Event('score-appearance'));
    }
  }
  apply({theme:query.get('theme'),lang:query.get('lang'),expert:query.get('expert')==='1'});
  window.scoreNative?.onAppearance?.(apply);
  document.addEventListener('DOMContentLoaded',()=>{
    ready=true;
    scoreLocale.start();
  },{once:true});
})();
