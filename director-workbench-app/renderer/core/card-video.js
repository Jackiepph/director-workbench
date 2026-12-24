/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
(() => {
  function playlist(card) {
    const items=[...(window.cardReviewSources?.(card)||[])];
    const selected=currentTakeSource(card);
    if(selected){
      const previous=items.findIndex(item=>item.index===-1 || item.url===selected);
      const source=previous<0?{}:items.splice(previous,1)[0];
      items.unshift({...source,index:-1,url:selected,name:card.versions?.at(-1)?.media?.name||card.title,video:card.__dwMediaKind298==='video'});
    }
    function add(media,name) {
      if(!media)return;
      let url=media.url||media.fileUrl||(media.path && window.dwDesktop?.pathToFileUrl?.(media.path));
      if(/\.(?:png|jpe?g|gif|bmp|webp)(?:[?#]|$)/i.test(url)){
        if(!/\.(?:webm|mp4|m4v|mov|mkv)$/i.test(media.path||''))return;
        url=window.dwDesktop?.pathToFileUrl?.(media.path);
      }
      if(!url || items.some(s=>s.url===url))return;
      if(media.isVid || media.kind==='video' || /\.(?:webm|mp4|m4v|mov)(?:$|[?#])/i.test(url))items.push({url,name,video:true});
    }
    for(const version of [...(card.versions||[])].reverse())add(version.media||version.previzMedia,version.v+' · '+(version.media?.name||version.file||'视频'));
    add(card.sb?.previz,card.sb?.previzName||'预演');
    return items.filter(s=>s.video || s.index===-1);
  }
  window.detailMediaPreview=(card,fallback)=>{
    const source=currentTakeSource(card);
    if(source && (card.__dwMediaKind298==='audio'||card.versions?.at(-1)?.media?.isAud))return '<div class="bigth"><audio controls data-primary preload="metadata" src="'+esc(source)+'"></audio></div>';
    const items=playlist(card);
    if(items.some(s=>s.video))return '<dw-card-video class="bigth" data-card="'+esc(card.id)+'"></dw-card-video>';
    const primary=items.find(s=>s.index===-1);
    const original=primary?.url||window.__DW1080_resolve?.(card)?.url;
    const image=original && (/^(data:image\/|blob:)/i.test(original)||/\.(png|jpe?g|webp|avif|gif|bmp|svg|tiff?)(?:$|[?#])/i.test(original)||card.versions?.at(-1)?.media?.isImg);
    const markup=image?'<img data-full-resolution data-dw1080="1" draggable="false" src="'+esc(original)+'" alt="'+esc(card.title||'')+'">':fallback.replace(/<img\b/gi,'<img data-full-resolution draggable="false"');
    return '<div class="bigth" data-full-resolution>'+markup+'</div>';
  };
  class CardVideo extends HTMLElement {
    connectedCallback() {
      if(this.shadowRoot)return;
      const card=CARDS[this.dataset.card],items=card && playlist(card);
      if(!items?.length)return;
      const hover=this.hasAttribute('hover');
      const root=this.attachShadow({mode:'open'});
      root.innerHTML='<style>:host{position:relative;display:block;background:#101115;overflow:hidden}:host([hover]){aspect-ratio:16/9;border-radius:6px}video,img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}nav{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:5px;background:#14171be8;color:white;padding:4px;border-radius:6px;max-width:94%}button{font:inherit;color:inherit;background:transparent;border:0;cursor:pointer;min-width:28px;height:26px;border-radius:4px}button:hover,button:focus-visible{background:#334847}button:disabled{opacity:.3;cursor:default}small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:26ch}output{position:absolute;top:6px;left:6px;background:#202327;color:white;font-size:12px}</style><div class="screen"></div><output role="status"></output>';
      const screen=root.querySelector('.screen'),status=root.querySelector('output');
      let index=0,media;
      const nav=document.createElement('nav');
      const button=(label,symbol,fn)=>{
        const b=document.createElement('button');b.type='button';b.title=label;b.setAttribute('aria-label',label);b.textContent=symbol;b.onclick=fn;nav.append(b);return b;
      };
      const neighbour=direction=>{
        const project=curProject();
        if(!project)return;
        const cards=stageCards(project,S.stage),at=cards.indexOf(card);
        if(at<0)return;
        for(let i=at+direction;i>=0 && i<cards.length;i+=direction)if(playlist(cards[i]).some(s=>s.video))return cards[i];
      };
      const neighbours=new Map();
      const move=direction=>{
        const target=index+direction;
        if(items[target]){index=target;show();return;}
        const other=neighbours.get(direction);if(other && CARDS[other.id]===other)openCard(other.id);
      };
      const play=()=>{if(media?.tagName==='VIDEO')media.play().catch(e=>{if(e.name!=='AbortError')status.textContent='当前视频无法播放';});};
      const previous=button('上一素材','❮',()=>move(-1));
      const toggle=button('播放','▶',()=>media.paused?play():media.pause());
      const next=button('下一素材','❯',()=>move(1));
      const caption=document.createElement('small');nav.append(caption);
      if(!hover)root.append(nav);
      function show(){
        media?.pause?.();status.textContent='';
        const item=items[index];
        media=document.createElement(item.video?'video':'img');
        if(item.video){
          media.playsInline=true;media.preload='metadata';media.muted=hover;
          const state=()=>{
            toggle.textContent=media.paused?'▶':'Ⅱ';
            toggle.title=media.paused?'播放':'暂停';toggle.setAttribute('aria-label',toggle.title);
          };
          media.onplay=media.onpause=state;state();
          if(!hover)media.onclick=()=>toggle.click();
        }
        media.onerror=()=>{status.textContent='素材无法读取';};
        if(!item.video){media.draggable=false;media.setAttribute('data-full-resolution','');}
        media.src=item.url;screen.replaceChildren(media);
        toggle.disabled=!item.video;
        if(!hover){
          for(const [b,dir] of [[previous,-1],[next,1]]){
            const other=items[index+dir]||neighbour(dir);
            neighbours.set(dir,items[index+dir]?null:other);
            b.disabled=!other;
            b.title=(dir<0?'上一':'下一')+(items[index+dir]?'素材':'视频卡')+(other?' · '+(other.title||other.name):'');
            b.setAttribute('aria-label',b.title);
          }
          caption.textContent=(index+1)+' / '+items.length+' · '+item.name;
        }
      }
      if(hover){
        this.tabIndex=0;this.title='悬停预览，移开暂停';
        this.onmouseenter=this.onfocus=play;
        this.onmouseleave=this.onblur=()=>media?.pause?.();
      }
      show();
    }
    disconnectedCallback(){this.shadowRoot?.querySelector('video')?.pause();}
  }
  customElements.define('dw-card-video',CardVideo);
})();
