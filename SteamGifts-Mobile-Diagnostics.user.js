// ==UserScript==
// @name         SteamGifts Mobile - Action Layout Diagnostics
// @namespace    sg-mobile-layout-diagnostics
// @version      1.0.0
// @author       Theodoros OhYeah (enigma9q) & ChatGPT
// @description  Copy local action-row layout diagnostics for troubleshooting. No account data or network requests.
// @match        https://www.steamgifts.com/*
// @match        https://steamgifts.com/*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==
(() => {
  'use strict';
  const props=['display','position','float','visibility','flex-direction','flex-wrap','flex','order','align-items','align-self','justify-content','grid-column','grid-row','width','min-width','max-width','height','min-height','max-height','overflow','gap','margin','padding','top','left','transform'];
  const cls=e=>Array.from(e.classList).filter(x=>/^(?:sgm-|esgst-|giveaway|featured|sidebar|fa(?:-|$)|is-|hide$|hidden$|btn|button|global__|form__|flex|show|selected|disabled|trigger|icon)/i.test(x)).join('.');
  const round=n=>Math.round(n*10)/10;
  function describe(e,depth,base) {
    const c=getComputedStyle(e), r=e.getBoundingClientRect();
    let css=props.map(p=>p+':'+c.getPropertyValue(p)).filter(t=>!t.endsWith(':auto')&&!t.endsWith(':none')&&!t.endsWith(':normal')&&!t.endsWith(':0px')&&!t.endsWith(':visible')).join('; ');
    const inline=props.map(p=>{const v=e.style?.getPropertyValue(p);return v?p+':'+v+(e.style.getPropertyPriority(p)?' !important':''):'';}).filter(Boolean).join('; ');
    const label=e.tagName.toLowerCase()+(cls(e)?'.'+cls(e):'');
    return ' '.repeat(depth*2)+label+(e.hidden?' [hidden]':'')+' ['+[round(r.x-base.x),round(r.y-base.y),round(r.width),round(r.height)].join(',')+'] '+css+(inline?' | inline: '+inline:'');
  }
  function report() {
    const box=document.querySelector('#sgm-style'), root=document.documentElement;
    const groups=Array.from(document.querySelectorAll('.sgm-card .sgm-enter-actions')).filter(e=>{const r=e.getBoundingClientRect();return r.height>0&&r.bottom>80&&r.top<innerHeight;});
    groups.sort((a,b)=>{
      const score=e=>{const r=e.getBoundingClientRect();return (e.querySelector('.fa-align-left,.sgm-description-control,[class*="description"]')?0:10000)+Math.abs((r.top+r.bottom)/2-innerHeight/2);};
      return score(a)-score(b);
    });
    const group=groups[0];
    if(!group)return 'No visible mobile action row found. Scroll until a broken row is visible and tap Diagnostics again.';
    const card=group.closest('.sgm-card'), base=card.getBoundingClientRect();
    const lines=['SteamGifts Mobile layout diagnostics','Viewport: '+innerWidth+' × '+innerHeight+'; DPR '+devicePixelRatio,'Mobile flags: '+cls(root),'1.3.26 CSS present: '+Boolean(box?.textContent.includes('1.3.26:')),'Coordinates relative to selected card: x,y,width,height',''];
    let chain=[];for(let e=group.parentElement;e&&card.contains(e);e=e.parentElement)chain.unshift(e);
    chain.forEach((e,i)=>lines.push(describe(e,i,base)));
    let count=0;
    function walk(e,depth){if(++count>65||depth>12)return;lines.push(describe(e,depth,base));for(const child of e.children)walk(child,depth+1);}
    walk(group,chain.length);
    // Inspect only the layout-related CSS rules from our own stylesheet.
    lines.push('','Matched mobile CSS display/flow rules:');
    try{
      const nodes=[group,...group.querySelectorAll('*')].slice(0,65), chosen=['display','flex-direction','flex-wrap','flex','order','grid-column','grid-row','width','max-width','height','min-height','max-height'];
      const rules=[];
      function traverse(list){for(const rule of list){if(rule.selectorText&&rule.style&&/quick-entry|enter-actions|description-control|esgst-(gp|elgb)-button/.test(rule.selectorText)){
        let match=false;try{match=nodes.some(n=>n.matches(rule.selectorText));}catch{}
        if(match){const values=chosen.map(p=>{const v=rule.style.getPropertyValue(p);return v?p+':'+v+(rule.style.getPropertyPriority(p)?'!important':''):'';}).filter(Boolean);if(values.length)rules.push(rule.selectorText+' { '+values.join('; ')+' }');}
      }else if(rule.cssRules&&(!rule.conditionText||!rule.media||matchMedia(rule.conditionText).matches))traverse(rule.cssRules);}}
      if(box?.sheet)traverse(box.sheet.cssRules);lines.push(...rules.slice(-35));
    }catch{}
    return lines.join('\n');
  }
  const launcher=document.createElement('button');launcher.textContent='Layout diagnostics';
  launcher.style.cssText='position:fixed;z-index:2147483646;right:12px;bottom:105px;border:1px solid #6b819b;border-radius:8px;padding:10px 12px;color:#fff;background:#23374c;font:600 13px system-ui;box-shadow:0 2px 6px #0005';
  launcher.addEventListener('click',()=>{
    const result=report(), pane=document.createElement('div');
    pane.style.cssText='position:fixed;inset:10px;z-index:2147483647;background:#182331;color:#fff;border:1px solid #6b819b;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;font:14px system-ui';
    const note=document.createElement('div');note.textContent='Only layout classes, geometry and CSS are included. Copy this report and paste it into our chat.';
    const area=document.createElement('textarea');area.value=result;area.readOnly=true;area.style.cssText='flex:1;min-height:0;width:100%;box-sizing:border-box;font:12px monospace;background:#fff;color:#111;resize:none';
    const copy=document.createElement('button');copy.textContent='Copy report';const close=document.createElement('button');close.textContent='Close';
    for(const btn of [copy,close])btn.style.cssText='padding:12px;border:1px solid #8da1bf;border-radius:6px;background:#293f55;color:white;font:600 15px system-ui';
    copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(result);copy.textContent='Copied!';}catch{area.focus();area.select();area.setSelectionRange(0,area.value.length);try{copy.textContent=document.execCommand('copy')?'Copied!':'Select and copy the report';}catch{copy.textContent='Select and copy the report';}}});
    close.addEventListener('click',()=>pane.remove());pane.append(note,area,copy,close);document.body.append(pane);
  });
  document.body.append(launcher);
})();