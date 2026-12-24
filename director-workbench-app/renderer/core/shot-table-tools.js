/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
window.shotTableTools=(()=>{
  let target=null,changedProject=null,editProject=null,leaving=false;
  const editable=()=>S.slEditMode && S.stage==='03' && S.view==='stage' && !window.__DW_isStageLocked('03',curProject());
  function changed(P){if(editable() && curProject()===P)changedProject=P;}
  function cellTarget(event){
    const cell=event.target.closest('.v31-table td .cell');
    if(!cell || !editable())return;
    const wrap=cell.closest('.v31-table-wrap');
    wrap.querySelector('.shot-current')?.classList.remove('shot-current');
    cell.parentElement.classList.add('shot-current');
    target={project:curProject(),id:cell.dataset.sl,key:cell.dataset.fk};
  }
  document.addEventListener('focusin',cellTarget);
  document.addEventListener('pointerdown',cellTarget);
  ACT.shotFill=function(){
    if(!editable())return;
    const table=document.querySelector('.v31-table');
    const cell=target?.project===curProject() && table?.querySelector('[data-sl="'+CSS.escape(target.id)+'"][data-fk="'+CSS.escape(target.key)+'"]');
    if(!cell)return toast('请先点选要填色的单元格','w');
    const key=target.key,sl=CARDS[target.id]?.shotlist,P=curProject();
    const palette=[['清除',''],['蓝','#5397d6'],['青','#36a996'],['绿','#70a96c'],['黄','#daa843'],['红','#d77171'],['紫','#a882c4']];
    const pop=document.createElement('div');pop.setAttribute('popover','auto');pop.className='shot-fill-palette';pop.setAttribute('aria-label','单元格填色');
    for(const [name,color] of palette){
      const b=document.createElement('button');b.type='button';b.title=name;b.setAttribute('aria-label',name);b.dataset.color=color;
      b.style.setProperty('--swatch',color||'transparent');b.textContent=color?'':'×';pop.append(b);
    }
    pop.onclick=e=>{
      const button=e.target.closest('button');
      if(!button || curProject()!==P || !editable() || !cell.isConnected || !sl)return;
      const color=button.dataset.color;
      if(color){sl.fills={...sl.fills,[key]:color};cell.parentElement.dataset.filled='true';cell.parentElement.style.setProperty('--shot-fill',color);}
      else{if(sl.fills)delete sl.fills[key];delete cell.parentElement.dataset.filled;cell.parentElement.style.removeProperty('--shot-fill');}
      markShotTableEdited(P);pop.hidePopover();cell.focus({preventScroll:true});
    };
    pop.addEventListener('toggle',e=>{if(e.newState==='closed')pop.remove();});
    const rect=document.querySelector('.shot-fill-button').getBoundingClientRect();
    document.body.append(pop);pop.showPopover();
    pop.style.left=Math.max(5,Math.min(rect.right-pop.offsetWidth,innerWidth-pop.offsetWidth-5))+'px';
    pop.style.top=Math.min(rect.bottom+4,innerHeight-pop.offsetHeight-5)+'px';
  };

  function dimensions(handle){
    const table=handle.closest('table'),headers=Array.from(table.tHead.rows[0].cells),cols=[...table.querySelector('colgroup').children];
    const widths=headers.map(th=>Math.round(th.getBoundingClientRect().width));
    const index=headers.indexOf(handle.parentElement);
    function apply(value){
      widths[index]=Math.max(40,Math.min(1200,Math.round(value)));
      cols.forEach((col,i)=>col.style.width=widths[i]+'px');
      table.style.minWidth='0';table.style.width=widths.reduce((sum,w)=>sum+w,0)+'px';
      handle.setAttribute('aria-valuenow',widths[index]);
    }
    return {start:widths[index],apply,save:()=>{const P=curProject();P.shotColumnWidths=Object.fromEntries(headers.map((th,i)=>[th.dataset.column,widths[i]]));markShotTableEdited(P);}};
  }
  window.addEventListener('pointerdown',event=>{
    const handle=event.target.closest('.shot-resize');
    if(!handle || event.button!==0 || !editable())return;
    event.preventDefault();event.stopPropagation();
    const P=curProject(),pointer=event.pointerId,x=event.clientX,key=handle.parentElement.dataset.column;
    let live=handle,d=dimensions(live);
    const start=d.start;
    handle.setPointerCapture(pointer);
    function move(e){
      if(e.pointerId!==pointer || P!==curProject() || !editable())return;
      if(!live?.isConnected){
        live=document.querySelector('.v31-table th[data-column="'+key+'"] .shot-resize');
        if(!live)return;
        d=dimensions(live);
      }
      d.apply(start+e.clientX-x);
    }
    function finish(e){
      if(e.pointerId!==pointer)return;
      window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',finish,true);window.removeEventListener('pointercancel',finish,true);
      if(P!==curProject() || !editable())return;
      if(e.type==='pointercancel')d.apply(start);
      else if(Math.abs(e.clientX-x)>=1){move(e);if(live?.isConnected)d.save();}
    }
    window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',finish,true);window.addEventListener('pointercancel',finish,true);
  },true);
  document.addEventListener('keydown',e=>{
    const handle=e.target.closest('.shot-resize');
    if(!handle || !editable() || !['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();
    const d=dimensions(handle);d.apply(d.start+(e.key==='ArrowRight'?8:-8));d.save();
  },true);

  function finishEdit(next,label){
    document.activeElement?.commitShotValue?.();
    const P=curProject();
    function finish(){
      changedProject=null;editProject=null;S.slEditMode=false;target=null;next();
    }
    if(!P || changedProject!==P)return finish();
    if(leaving || document.querySelector('.shot-save-exit'))return;
    const m=modal('保存分镜头脚本','当前处于编辑模式，请保存本次修改。',
      '<button class="btn" data-act="closeModal">继续编辑</button><button class="btn pr shot-save-exit">'+label+'</button>','sm');
    m.querySelector('.shot-save-exit').onclick=async e=>{
      if(leaving || !m.isConnected)return;
      const button=e.currentTarget;button.disabled=true;leaving=true;
      try{
        await window.__DW551_loading?.();
        if(window.dwDesktop?.cardsSave)await window.saveCardSnapshot(P);
        if(m.isConnected && curProject()===P){m.remove();finish();}
      }catch(err){toast('分镜头脚本保存失败：'+err.message,'w');}
      finally{button.disabled=false;leaving=false;}
    };
  }
  const stage=ACT.stage;
  ACT.stage=function(k,...args){
    if(S.stage==='03' && k!=='03' && S.slEditMode && S.view==='stage'){
      return finishEdit(()=>stage.call(this,k,...args),'保存并切换');
    }
    return stage.call(this,k,...args);
  };
  const toggle=ACT.slEditTable;
  ACT.slEditTable=function(...args){
    if(S.slEditMode){
      // “完成编辑”本身就是明确的保存操作。
      document.activeElement?.commitShotValue?.();
      const P=curProject();
      if(changedProject===P && window.dwDesktop?.cardsSave){
        if(leaving)return;
        leaving=true;
        return Promise.resolve(window.__DW551_loading?.()).then(()=>window.saveCardSnapshot(P)).then(()=>{
          if(curProject()===P && S.slEditMode){changedProject=null;editProject=null;target=null;toggle.apply(this,args);}
        }).catch(error=>toast('保存失败：'+error.message,'w')).finally(()=>{leaving=false;});
      }
    }
    const result=toggle.apply(this,args);editProject=S.slEditMode?curProject():null;changedProject=null;target=null;return result;
  };
  function sync(){
    if((editProject || changedProject) && (S.screen!=='main' || S.view!=='stage' || S.stage!=='03' || curProject()!==(editProject||changedProject))){
      S.slEditMode=false;editProject=null;changedProject=null;target=null;
    }
  }
  return {changed,sync};
})();
