// ==UserScript==
// @name         SteamGifts Mobile Layout
// @namespace    sg-mobile-layout
// @version      1.3.27
// @author       Theodoros OhYeah (enigma9q) & ChatGPT
// @description  Mobile layout, black theme, responsive media and optional ESGST/EPIC-GOG integration.
// @match        https://www.steamgifts.com/*
// @match        https://steamgifts.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==
(() => {
  'use strict';
  // Establish the viewport before the first layout, independent of ESGST.
  const earlyKey='sgm.preferences.v1';
  const viewportValue='width=device-width, initial-scale=1';
  const zoomKey='sgm.zoom:'+location.pathname+location.search;
  const historyReturn=performance.getEntriesByType?.('navigation')[0]?.type==='back_forward';
  function rememberedScale(){
    try {const n=Number(sessionStorage.getItem(zoomKey));return n>=0.5&&n<=5?n:null;}catch{return null;}
  }
  const startupScale=historyReturn?rememberedScale():null;
  const startupViewport=startupScale===null?viewportValue:'width=device-width, initial-scale='+startupScale;
  let activeViewport=startupViewport;
  function rememberScale(){
    if(!earlyEnabled||!window.visualViewport)return;
    const scale=window.visualViewport.scale;
    if(Number.isFinite(scale)&&scale>=0.5&&scale<=5)try{sessionStorage.setItem(zoomKey,String(Math.round(scale*1000)/1000));}catch{}
  }
  const viewportOriginals=new Map();
  let earlyViewport=null,earlyStyle=null;
  let earlyEnabled=true;
  try {earlyEnabled=JSON.parse(localStorage.getItem(earlyKey)||'{}').enabled!==false;}catch{}
  function earlySizing(){
    if(!earlyEnabled||!document.head)return;
    if(!earlyStyle){
      earlyStyle=document.createElement('style');earlyStyle.textContent='html,body{width:100%!important;min-width:0!important;max-width:100%!important;margin:0!important;-webkit-text-size-adjust:100%;text-size-adjust:100%}.page__outer-wrap,.page__inner-wrap,.widget-container{width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}';document.head.append(earlyStyle);
    }
    const metas=[...document.head.querySelectorAll('meta[name="viewport"]')];
    const native=metas.filter(m=>m!==earlyViewport);
    if(native.length){
      if(earlyViewport){earlyViewport.remove();earlyViewport=null;}
      for(const m of native){
        if(!viewportOriginals.has(m))viewportOriginals.set(m,m.getAttribute('content'));
        if(m.content!==startupViewport)m.content=startupViewport;
      }
    }else if(!earlyViewport){
      earlyViewport=document.createElement('meta');earlyViewport.name='viewport';earlyViewport.content=startupViewport;document.head.prepend(earlyViewport);
    }
  }
  const earlyObserver=new MutationObserver(earlySizing);
  if(earlyEnabled){earlySizing();earlyObserver.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['content']});}
  function start(){
  earlySizing();earlyObserver.disconnect();
  if (document.getElementById('sgm-style')) return;
  try {
  const KEY = 'sgm.preferences.v1';
  const defaults = { enabled:true, theme:'black', esgst:true, epic:true, giveawayText:16, giveawayIcon:36, giveawayDescription:15, discussionText:15, discussionIcon:22, dealsText:15, dealsIcon:22, messageText:15, messageIcon:22, inlineMedia:true, endingSoon:true, tooltips:false };
  let options = {...defaults};
  try { const saved = JSON.parse(localStorage.getItem(KEY)||'{}'); for (const k of Object.keys(defaults)) if(typeof saved[k]===typeof defaults[k]) options[k]=saved[k]; if(typeof saved.giveawayDescription!=='number')options.giveawayDescription=options.discussionText; } catch {}
  const root = document.documentElement;
  const qs = (s,p=document) => p.querySelector(s);
  const qa = (s,p=document) => [...p.querySelectorAll(s)];
  const el = (tag, cls, txt) => {const e=document.createElement(tag); if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
  const button = (label,txt,cls='sgm-btn') => {const b=el('button',cls,txt);b.type='button';b.setAttribute('aria-label',label);return b;};
  // Manual activation: no screen-size, device or user-agent detection.
  const mobile = { get matches(){ return options.enabled; } };
  const adSelector='ins.adsbygoogle,[data-ad-client],[data-ad-slot],iframe[src*="doubleclick"],iframe[src*="googlesyndication"],[id^="aswift_"],[id^="google_ads"],[aria-label="Advertisement"],[data-ad-format]';
  const isAd = e=> !!(e?.closest?.(adSelector)||e?.querySelector?.(adSelector));
  const nativeHeader=qs('body > header');
  const nativeNav=qs('nav', nativeHeader||document);
  // SteamGifts may define a desktop-width viewport. Replace it only while enabled.
  const originalViewport=qs('meta[name="viewport"]');
  const originalViewportContent=viewportOriginals.has(originalViewport)?viewportOriginals.get(originalViewport):originalViewport?.getAttribute('content');
  let createdViewport=earlyViewport;
  function setViewport(){
    if(options.enabled){
      let m=qs('meta[name="viewport"]');
      if(!m){m=el('meta');m.name='viewport';document.head.append(m);createdViewport=m;}
      const value=activeViewport;
      if(m.getAttribute('content')!==value)m.setAttribute('content',value);
    }else{
      if(createdViewport){createdViewport.remove();createdViewport=null;}
      if(originalViewport&&originalViewport!==earlyViewport){
        if(originalViewportContent===null)originalViewport.removeAttribute('content');
        else originalViewport.setAttribute('content',originalViewportContent);
      }
    }
  }
  setViewport();
  const css = `
html.sgm-mobile{width:100%!important;max-width:100%!important;min-width:0!important;--sgm-bg:#f0f3f7;--sgm-card:#fff;--sgm-border:#d4dbe4;--sgm-ink:#243143;--sgm-muted:#56677c;--sgm-link:#244d88;--sgm-panel:#e8edf4;--sgm-enter:#dcefdc;--sgm-enter-ink:#205b23;--sgm-header:#243447}
html.sgm-mobile.sgm-black{--sgm-bg:#080808;--sgm-card:#151515;--sgm-border:#333;--sgm-ink:#e7e7e7;--sgm-muted:#aaa;--sgm-link:#afc7ef;--sgm-panel:#242424;--sgm-enter:#224f28;--sgm-enter-ink:#a6e797;--sgm-header:#191919}
/* Always show the manual switch, even when the responsive layout is disabled. */
.sgm-ui{display:none!important}
#sgm-mode-toggle{appearance:none;display:inline-flex!important;align-items:center;justify-content:center;min-height:44px;min-width:56px;padding:5px 8px;border:1px solid #ffffff50;border-radius:8px;color:#fff;background:#3c414a;font:600 12px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap;box-sizing:border-box}
.sgm-mobile #sgm-bar .sgm-brand{min-width:0;flex-shrink:1}

.sgm-mobile .sgm-ui{display:block!important;box-sizing:border-box;font:15px/1.45 system-ui,sans-serif;color:var(--sgm-ink)}
.sgm-mobile .sgm-ui[hidden]{display:none!important}
.sgm-mobile body{width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;background:var(--sgm-bg);color:var(--sgm-ink)}
.sgm-mobile .page__outer-wrap,.sgm-mobile .page__inner-wrap{width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box;margin:0 auto!important;padding:0 6px!important}
.sgm-mobile .widget-container{display:flex!important;flex-direction:column!important;min-width:0!important;max-width:100%!important;gap:8px;box-sizing:border-box}
.sgm-mobile .widget-container>:not(.sidebar){min-width:0;max-width:100%;box-sizing:border-box}
.sgm-mobile .widget-container--margin-top{margin-top:16px!important}
.sgm-mobile .page__heading{display:flex;flex-wrap:wrap;gap:5px;align-items:center;min-width:0;max-width:100%;height:auto!important;box-sizing:border-box}
.sgm-mobile .page__heading__breadcrumbs{flex:1 1 50%;min-width:0;overflow-wrap:anywhere;white-space:normal!important}
.sgm-mobile .sgm-btn{appearance:none;box-sizing:border-box;background:var(--sgm-panel);color:var(--sgm-ink);border:1px solid var(--sgm-border);border-radius:8px;min-height:44px;min-width:44px;padding:8px;line-height:1.2;font:inherit;cursor:pointer}
.sgm-mobile #sgm-bar{position:sticky;top:0;z-index:10001;background:var(--sgm-header);color:white;box-shadow:0 2px 6px #0005;padding:6px 8px;display:flex!important;align-items:center;gap:6px;min-height:54px}
.sgm-mobile #sgm-bar .sgm-btn{background:#ffffff18;color:#fff;border-color:#ffffff30;font-size:23px}
.sgm-mobile #sgm-bar .sgm-brand{font-weight:700;color:white;text-decoration:none;flex:1;white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}
.sgm-mobile #sgm-account{font-size:12px;color:#a6e797;white-space:nowrap;max-width:38vw;overflow:hidden;text-overflow:ellipsis}
.sgm-mobile #sgm-backdrop{position:fixed;inset:0;background:#0009;z-index:10002}
.sgm-mobile body>header{position:fixed!important;top:0!important;left:0!important;bottom:0!important;width:min(87vw,380px)!important;height:100dvh!important;max-height:100dvh;z-index:10003!important;transform:translateX(-104%);visibility:hidden;transition:transform .23s ease,visibility .23s;overflow:auto!important;background:var(--sgm-card)!important;color:var(--sgm-ink)!important;box-sizing:border-box}
.sgm-mobile.sgm-drawer-open body>header{transform:translateX(0);visibility:visible}
.sgm-mobile body>header nav,.sgm-mobile body>header .nav__left-container,.sgm-mobile body>header .nav__right-container{display:flex!important;flex-direction:column!important;float:none!important;align-items:stretch!important;width:100%!important;max-width:none!important;height:auto!important;margin:0!important;padding:0!important;gap:4px;box-sizing:border-box}
.sgm-mobile body>header .nav__button-container{position:relative!important;display:flex!important;flex-wrap:wrap!important;width:100%!important;float:none!important;min-height:44px;height:auto!important;margin:0!important;box-sizing:border-box}
.sgm-mobile body>header .nav__button-container>.nav__button:not(.nav__button--is-dropdown-arrow),.sgm-mobile body>header .nav__sits{flex:1 1 60%;min-height:44px;display:flex!important;align-items:center;gap:7px;box-sizing:border-box;margin:0!important;padding:10px 12px!important;color:var(--sgm-ink)!important;background:var(--sgm-card)!important;border:0!important;box-shadow:none!important;text-shadow:none!important;font-size:16px!important;white-space:normal!important}
.sgm-mobile body>header .nav__button--is-dropdown-arrow{min-width:48px;display:grid!important;place-items:center;order:1;background:var(--sgm-panel)!important;color:var(--sgm-ink)!important;cursor:pointer}
.sgm-mobile body>header .nav__relative-dropdown{display:none!important;order:10;position:static!important;flex:1 1 100%;width:100%!important;height:auto!important}
.sgm-mobile body>header .sgm-nav-expanded>.nav__relative-dropdown{display:block!important}
.sgm-mobile body>header .nav__absolute-dropdown{position:static!important;width:100%!important;min-width:0!important;max-width:none!important;display:block!important;box-shadow:none!important;background:var(--sgm-panel)!important}
.sgm-mobile body>header .nav__row{display:flex!important;align-items:center;min-height:44px;gap:8px;padding:8px 14px!important;color:var(--sgm-link)!important;background:var(--sgm-panel)!important;box-sizing:border-box;white-space:normal!important}
.sgm-mobile body>header .nav__row__summary{min-width:0;overflow-wrap:anywhere}
.sgm-mobile #sgm-drawer-heading{display:flex!important;justify-content:space-between;align-items:center;background:var(--sgm-header);color:#fff;padding:10px 12px}
.sgm-mobile .sidebar{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;border:0!important;padding:0!important;margin:0!important;box-sizing:border-box}
.sgm-mobile .sidebar__search-container{width:100%!important;box-sizing:border-box}
.sgm-mobile .sidebar__search-input{width:100%!important;box-sizing:border-box;min-height:44px;font-size:16px!important}
.sgm-mobile .sidebar.sgm-sidebar-collapsed>.sidebar__heading:not(.sgm-ad-safe),.sgm-mobile .sidebar.sgm-sidebar-collapsed>.sidebar__navigation:not(.sgm-ad-safe){display:none!important}
.sgm-mobile .sidebar__navigation__item__link{min-height:42px;padding:8px!important;box-sizing:border-box;white-space:normal!important}
.sgm-mobile #sgm-browse{width:100%;margin:6px 0;text-align:left;display:flex!important;justify-content:space-between;align-items:center}
.sgm-mobile .featured__container{min-width:0!important;width:100%!important;max-width:100%!important;box-sizing:border-box}
.sgm-mobile .featured__container .featured__inner-wrap,.sgm-mobile .featured__container .featured__summary{min-width:0!important;max-width:100%!important;flex-wrap:wrap}
.sgm-mobile .giveaway__row-outer-wrap.sgm-card{box-sizing:border-box;min-width:0!important;margin:6px 0!important;padding:0!important;border:1px solid var(--sgm-border)!important;border-radius:10px;background:var(--sgm-card);font-size:var(--sgm-g-text);color:var(--sgm-ink)}
.sgm-mobile .sgm-card .giveaway__row-inner-wrap{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:7px;padding:10px!important;box-sizing:border-box;min-width:0!important;width:100%!important}
.sgm-mobile .sgm-card .giveaway__summary{display:flex!important;flex-direction:column!important;min-width:0!important;width:100%!important;gap:5px;flex:auto!important}
.sgm-mobile .sgm-card .giveaway__heading{display:flex!important;align-items:center!important;flex-wrap:wrap!important;gap:6px;line-height:1.35!important;margin:0!important;min-width:0!important;font-size:var(--sgm-g-text)!important}
.sgm-mobile .sgm-card .giveaway__heading__name{font-size:1.15em!important;line-height:1.25;color:var(--sgm-link)!important;overflow-wrap:anywhere;white-space:normal!important}
.sgm-mobile .sgm-card .giveaway__heading__thin{font-size:.87em!important;color:var(--sgm-muted)!important;white-space:normal!important}
.sgm-mobile .sgm-card .sgm-actions{display:flex!important;justify-content:space-between;align-items:center;gap:5px;flex-wrap:wrap;width:100%;flex-basis:100%}
.sgm-mobile .sgm-card .sgm-actions>*:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:48px;min-height:50px;box-sizing:border-box;margin:0!important;padding:5px!important;background:var(--sgm-panel);border:1px solid var(--sgm-border);border-radius:9px;font-size:var(--sgm-g-icon)!important;line-height:1!important;cursor:pointer}
.sgm-mobile .sgm-card .sgm-actions .fa{font-size:var(--sgm-g-icon)!important}
.sgm-mobile .sgm-card .sgm-art{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;aspect-ratio:460/215;flex:none!important;background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important;margin:3px 0!important;border-radius:7px}
.sgm-mobile .sgm-card .sgm-rating,.sgm-mobile .sgm-card .sgm-tags{display:flex!important;flex-wrap:wrap;gap:5px;align-items:center;min-width:0;max-width:100%;flex-basis:100%;font-size:.85em;line-height:1.45;overflow-wrap:anywhere}
.sgm-mobile .sgm-card .sgm-tags:not(.sgm-tags-expanded){max-height:2.9em;overflow:hidden}
.sgm-mobile .sgm-card .sgm-rating:empty,.sgm-mobile .sgm-card .sgm-tags:empty,.sgm-mobile .sgm-card .sgm-tag-toggle[hidden]{display:none!important}
.sgm-mobile .sgm-card .sgm-tags>*{max-width:100%;white-space:normal!important}
.sgm-mobile .sgm-card .sgm-tag-toggle{min-height:28px!important;font-size:12px!important}
.sgm-mobile .sgm-card .giveaway__columns{display:flex!important;flex-wrap:wrap!important;gap:4px!important;align-items:center!important;min-width:0!important;font-size:.78em!important;margin:0!important}
.sgm-mobile .sgm-card .giveaway__columns>div{height:auto!important;max-width:100%;flex:0 1 auto!important;white-space:normal!important;overflow-wrap:anywhere;text-align:left!important}
.sgm-mobile .sgm-card .giveaway__column--width-fill{flex:1 1 100%!important}
.sgm-mobile .sgm-card .sgm-creator-avatar{display:inline-block!important;width:24px!important;height:24px!important;min-width:24px!important;background-size:cover!important;background-position:center!important;vertical-align:middle;border-radius:4px;margin:0 3px!important}
.sgm-mobile .sgm-card .sgm-bottom{display:flex!important;align-items:center;gap:5px;min-width:0;flex-wrap:wrap;border-top:1px solid var(--sgm-border);padding-top:3px;margin-top:3px}
.sgm-mobile .sgm-card .sgm-info{flex:1 1 100px;min-width:0;font-size:.76em;display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.sgm-mobile .sgm-card .giveaway__links{display:flex!important;flex-wrap:wrap!important;gap:4px!important;font-size:inherit!important;margin:0!important}
.sgm-mobile .sgm-card .giveaway__links a{margin:0!important;color:var(--sgm-link)!important;white-space:normal!important}
.sgm-mobile .sgm-card .sgm-enter-actions{display:flex!important;align-items:center;justify-content:flex-end;gap:4px;flex-wrap:wrap}
.sgm-mobile .sgm-card .sgm-enter-button:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){min-width:110px!important;min-height:52px!important;max-width:100%!important;box-sizing:border-box!important;align-items:center;justify-content:center;gap:5px;padding:7px!important;font-size:20px!important;font-weight:700;border-radius:8px!important;margin:0!important;white-space:normal!important}
.sgm-mobile .sgm-card .sgm-enter-button.sgm-enter-active{background:var(--sgm-enter)!important;color:var(--sgm-enter-ink)!important;border:1px solid var(--sgm-border)!important}
.sgm-mobile .sgm-card .giveaway__quick-entry-wrap{flex-wrap:wrap;justify-content:end;gap:4px}
.sgm-mobile .sgm-card .giveaway__quick-entry-btn{min-width:44px;min-height:44px}
.sgm-mobile .sgm-card a{overflow-wrap:anywhere}
.sgm-mobile .pagination{display:flex!important;flex-wrap:wrap!important;gap:8px;justify-content:center!important;align-items:center!important}
.sgm-mobile .pagination__navigation{display:flex!important;justify-content:center;flex-wrap:wrap!important;gap:6px;color:var(--sgm-muted)}
.sgm-mobile .pagination__navigation a{min-width:44px;min-height:40px;display:inline-flex!important;align-items:center;justify-content:center}
.sgm-mobile .block_header{display:flex!important;flex-wrap:wrap;align-items:center;gap:6px;background:var(--sgm-card)!important;border-color:var(--sgm-border)!important;color:var(--sgm-ink)!important}
.sgm-mobile .block_header_text{flex:1 1 auto;color:var(--sgm-link)!important}
.sgm-mobile .sgm-widget-collapsed>.table,.sgm-mobile .sgm-widget-collapsed>.sgm-widget-more,.sgm-mobile .sgm-widget-collapsed>.giveaway_box_notification{display:none!important}
.sgm-mobile .sgm-widget-more{width:100%;margin-top:5px}
.sgm-mobile .sgm-widget-limited .sgm-widget-extra{display:none!important}
.sgm-mobile .table{min-width:0!important;max-width:100%!important;width:100%!important;box-sizing:border-box}
.sgm-mobile .table__row-inner-wrap{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:5px!important;min-width:0!important;width:100%!important;box-sizing:border-box;padding:8px!important}
.sgm-mobile .table__column--width-fill{min-width:0!important;flex:1 1 65%!important;max-width:100%;overflow-wrap:anywhere}
.sgm-mobile .table__row-outer-wrap{min-width:0!important;max-width:100%!important;color:var(--sgm-ink);background:var(--sgm-card);border-color:var(--sgm-border)!important}
.sgm-mobile .table__row-outer-wrap h3,.sgm-mobile .homepage_table_column_heading{font-size:var(--sgm-d-text)!important;white-space:normal!important;line-height:1.35!important;color:var(--sgm-link)!important}
.sgm-mobile .table__row-outer-wrap .fa:not(.fa-spin){font-size:var(--sgm-d-icon)!important}
.sgm-mobile.sgm-deals .table__row-outer-wrap h3,.sgm-mobile .sgm-deal-widget .homepage_table_column_heading{font-size:var(--sgm-deal-text)!important}
.sgm-mobile.sgm-deals .table__row-outer-wrap .fa:not(.fa-spin),.sgm-mobile .sgm-deal-widget .table__row-outer-wrap .fa:not(.fa-spin){font-size:var(--sgm-deal-icon)!important}
.sgm-mobile .table__last-comment-icon{min-width:40px;min-height:40px;display:inline-flex;align-items:center;justify-content:center}
.sgm-mobile .table_image_avatar{width:30px!important;height:30px!important;min-width:30px!important;background-size:cover!important}
.sgm-mobile .table__heading{flex-wrap:wrap!important;gap:4px;min-width:0!important}
.sgm-mobile .comment,.sgm-mobile .comment__parent,.sgm-mobile .comment__child,.sgm-mobile .comment__children,.sgm-mobile .comment__summary,.sgm-mobile .comment__description,.sgm-mobile .markdown,.sgm-mobile .markdown-body{min-width:0!important;max-width:100%!important;box-sizing:border-box;overflow-wrap:anywhere}
.sgm-mobile .comment__description,.sgm-mobile .comment__summary{font-size:var(--sgm-d-text)!important;line-height:1.55!important}
.sgm-mobile .comment__actions .fa{font-size:var(--sgm-d-icon)!important}
.sgm-mobile.sgm-deals .comment__description,.sgm-mobile.sgm-deals .comment__summary{font-size:var(--sgm-deal-text)!important}
.sgm-mobile.sgm-deals .comment__actions .fa{font-size:var(--sgm-deal-icon)!important}
.sgm-mobile .page__description,.sgm-mobile .page__content,.sgm-mobile .markdown{max-width:100%!important;min-width:0!important;overflow-wrap:anywhere;line-height:1.55}
.sgm-mobile .comment__children,.sgm-mobile .comment__child{margin-left:7px!important;padding-left:4px!important}
.sgm-mobile .comment__actions{display:flex!important;flex-wrap:wrap!important;gap:6px!important;height:auto!important}
.sgm-mobile .comment__actions a,.sgm-mobile .comment__actions button{min-height:32px;display:inline-flex;align-items:center}
.sgm-mobile .comment__description img:not([data-ad-client]),.sgm-mobile .markdown img:not([data-ad-client]),.sgm-mobile .markdown-body img:not([data-ad-client]){max-width:100%!important;height:auto!important;object-fit:contain}
.sgm-mobile .comment__description video,.sgm-mobile .markdown video,.sgm-mobile .markdown iframe[src*="youtube"],.sgm-mobile .markdown iframe[src*="vimeo"]{max-width:100%!important;width:100%!important;height:auto!important;aspect-ratio:16/9}
.sgm-mobile .markdown pre,.sgm-mobile .comment__description pre{max-width:100%;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}
.sgm-mobile .form__row{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:8px;min-width:0!important;max-width:100%!important;box-sizing:border-box}
.sgm-mobile .form__row__heading,.sgm-mobile .form__row__description,.sgm-mobile .form__row__input,.sgm-mobile .form__row__content{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box}
.sgm-mobile .form__row input:not([type=hidden]):not([type=checkbox]):not([type=radio]),.sgm-mobile .form__row select,.sgm-mobile .form__row textarea,.sgm-mobile .comment textarea{max-width:100%!important;width:100%!important;min-width:0!important;box-sizing:border-box;font-size:16px!important;min-height:44px}
.sgm-mobile .form__submit-button,.sgm-mobile .form__submit-button-container{max-width:100%;min-height:48px;box-sizing:border-box;white-space:normal!important}
.sgm-mobile .form__submit-button{width:100%!important}
.sgm-mobile .lightbox:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;z-index:10020!important;box-sizing:border-box;display:flex!important;flex-direction:column!important;padding:5px!important;overflow:auto!important;background:#080808!important;color:#fff!important}
.sgm-mobile .lightbox-header{display:flex!important;flex-wrap:wrap!important;gap:5px;width:100%!important;min-width:0!important;height:auto!important}
.sgm-mobile .lightbox-header-description{flex:1 1 40%;min-width:0!important;overflow-wrap:anywhere}
.sgm-mobile .lightbox-header-icon{font-size:25px!important;min-width:44px;min-height:44px;display:inline-flex!important;align-items:center;justify-content:center}
.sgm-mobile .lightbox-content{width:100%!important;max-width:100%!important;min-width:0!important;flex:1 1 auto;min-height:0!important;position:relative!important}
.sgm-mobile .lightbox-content-image{max-width:100%!important;width:100%!important;max-height:100%!important;background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important}
.sgm-mobile .lightbox-content-image img,.sgm-mobile .lightbox-content-image video,.sgm-mobile .lightbox-content-image iframe{max-width:100%!important;max-height:65dvh!important;object-fit:contain}
.sgm-mobile .lightbox-content-image iframe{width:100%!important;height:auto!important;aspect-ratio:16/9}
.sgm-mobile .lightbox-content-nav-btn{min-width:44px!important;min-height:44px!important}
.sgm-mobile .lightbox-footer-outer,.sgm-mobile .lightbox-footer-inner{max-width:100%!important;overflow-x:auto!important}
.sgm-mobile .lightbox-thumbnails{display:flex!important;min-width:max-content;max-width:none}
.sgm-mobile.sgm-esgst .esgst-popup,.sgm-mobile.sgm-esgst .esgst-popup-container,.sgm-mobile.sgm-esgst .esgst-popout,.sgm-mobile.sgm-esgst .esgst-modal{max-width:calc(100vw - 12px)!important;max-height:90dvh!important;box-sizing:border-box;overflow:auto!important;overflow-wrap:anywhere}
.sgm-mobile.sgm-esgst .esgst-popup img,.sgm-mobile.sgm-esgst .esgst-popup video,.sgm-mobile.sgm-esgst .esgst-popup iframe:not([src*="doubleclick"]):not([src*="googlesyndication"]){max-width:100%!important}
/* Exact launcher ID from the ownership checker, including late insertion. */
.sgm-mobile .footer_inner_wrap,.sgm-mobile .footer_columns{display:flex!important;flex-direction:column!important;min-width:0!important;width:100%!important;box-sizing:border-box;padding:8px!important}
.sgm-mobile .footer_column{width:100%!important;min-width:0!important}
.sgm-mobile .footer_column_heading{cursor:pointer;min-height:40px}
.sgm-mobile .footer_column.sgm-footer-closed .footer_column_links{display:none!important}
.sgm-mobile .sgm-settings-modal,.sgm-mobile .sgm-image-modal{position:fixed;inset:0;z-index:10030;background:#000a;display:flex!important;align-items:center;justify-content:center;padding:8px}
.sgm-mobile .sgm-settings-dialog{background:var(--sgm-card);border:1px solid var(--sgm-border);border-radius:14px;max-width:480px;width:100%;max-height:90dvh;overflow:auto;padding:16px;box-sizing:border-box;color:var(--sgm-ink)}
.sgm-mobile .sgm-settings-title{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:20px;font-weight:700;position:sticky;top:0;background:var(--sgm-card);z-index:1}
.sgm-mobile .sgm-setting{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid var(--sgm-border)}
.sgm-mobile .sgm-setting label{flex:1;min-width:170px}.sgm-mobile .sgm-setting input[type=range]{width:100%;accent-color:#699ce2}
.sgm-mobile .sgm-setting input[type=checkbox]{width:24px;height:24px;accent-color:#699ce2}
.sgm-mobile .sgm-setting small{flex:1 1 100%;color:var(--sgm-muted)}
.sgm-mobile .sgm-image-modal{background:#000;flex-direction:column;gap:8px;color:#fff}
.sgm-mobile .sgm-image-toolbar{display:flex;gap:8px;align-items:center;width:100%;justify-content:space-between}
.sgm-mobile .sgm-image-toolbar a{color:white;flex:1;text-align:center}
.sgm-mobile .sgm-image-stage{width:100%;flex:1;min-height:0;overflow:hidden;position:relative;display:grid;place-items:center;touch-action:none}
.sgm-mobile .sgm-image-stage img{width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;transform-origin:center;user-select:none;-webkit-user-drag:none}
.sgm-mobile .sgm-gallery-nav{display:flex;justify-content:center;align-items:center;gap:14px}
.sgm-mobile.sgm-black .page__heading,.sgm-mobile.sgm-black .sidebar__heading,.sgm-mobile.sgm-black .sidebar__navigation__item,.sgm-mobile.sgm-black .table__heading,.sgm-mobile.sgm-black .comment__summary,.sgm-mobile.sgm-black .comment__description,.sgm-mobile.sgm-black .form__row,.sgm-mobile.sgm-black .block_header,.sgm-mobile.sgm-black .giveaway__columns>div,.sgm-mobile.sgm-black .giveaway__links,.sgm-mobile.sgm-black .giveaway_box_notification{background:var(--sgm-card)!important;color:var(--sgm-ink)!important;border-color:var(--sgm-border)!important;text-shadow:none!important}
.sgm-mobile.sgm-black .sidebar__navigation a,.sgm-mobile.sgm-black .page__heading a,.sgm-mobile.sgm-black .comment__description a,.sgm-mobile.sgm-black .markdown a,.sgm-mobile.sgm-black .table__row-outer-wrap a{color:var(--sgm-link)!important}
.sgm-mobile.sgm-black .sidebar__search-input,.sgm-mobile.sgm-black .form__row input:not([type=checkbox]):not([type=radio]),.sgm-mobile.sgm-black .form__row select,.sgm-mobile.sgm-black textarea{background:var(--sgm-panel)!important;color:var(--sgm-ink)!important;border-color:var(--sgm-border)!important;color-scheme:dark}
.sgm-mobile.sgm-black footer{background:var(--sgm-card);color:var(--sgm-ink)}
/* Mobile flow corrections: all rules are scoped to active layout. */
html.sgm-mobile{ background:var(--sgm-bg)!important; -webkit-text-size-adjust:100%;text-size-adjust:100%; }
.sgm-mobile .sgm-page-layout{display:flex!important;flex-direction:column!important;align-items:stretch!important;position:relative!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;box-sizing:border-box!important;margin:0!important;padding:0!important;}
.sgm-mobile .sgm-page-layout>.sidebar,.sgm-mobile .sgm-page-layout>.sgm-page-content{position:relative!important;inset:auto!important;float:none!important;flex:0 0 auto!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;margin:0!important;padding:0!important;border-left:0!important;box-sizing:border-box!important;}
.sgm-mobile .sidebar.sgm-sidebar-collapsed .sgm-sidebar-section{display:none!important;}
.sgm-mobile .sidebar .sidebar__heading,.sgm-mobile .sidebar .sidebar__navigation{position:static!important;float:none!important;width:100%!important;height:auto!important;margin:0!important;box-sizing:border-box;}
.sgm-mobile .sidebar__navigation__item{position:relative!important;float:none!important;width:auto!important;min-width:0!important;height:auto!important;box-sizing:border-box;}
.sgm-mobile .sidebar__navigation__item__name{overflow-wrap:anywhere;white-space:normal!important;}
.sgm-mobile .sidebar__search-container{position:relative!important;display:flex!important;align-items:center;margin:4px 0!important;}
.sgm-mobile .sidebar__search-input{flex:1;min-width:0!important;}
.sgm-mobile body>header{height:100vh!important;height:100dvh!important;max-height:100dvh!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain;right:auto!important;margin:0!important;padding:0!important;}
.sgm-mobile #sgm-drawer-heading{position:sticky!important;top:0!important;z-index:20!important;flex:none!important;min-height:56px;box-sizing:border-box;}
.sgm-mobile #sgm-drawer-heading>button{flex:none!important;}
.sgm-mobile.sgm-drawer-open body{overflow:hidden;}
.sgm-mobile body>header .nav__button-container{min-height:44px!important;}
.sgm-mobile body>header .nav__button--is-dropdown-arrow{flex:0 0 48px!important;}
.sgm-mobile .featured__outer-wrap,.sgm-mobile .featured__inner-wrap,.sgm-mobile .featured__container{width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;box-sizing:border-box!important;}
.sgm-mobile .featured__inner-wrap{display:flex!important;flex-direction:column!important;align-items:stretch!important;padding:8px!important;gap:8px;}
.sgm-mobile .featured__inner-wrap .global__image-outer-wrap--game-xlarge{width:100%!important;height:auto!important;max-width:100%!important;flex:none!important;box-sizing:border-box;}
.sgm-mobile .featured__inner-wrap .global__image-outer-wrap--game-xlarge img{display:block;width:100%!important;height:auto!important;max-width:100%!important;}
.sgm-mobile .featured__summary{width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;flex:none!important;margin:0!important;box-sizing:border-box;}
.sgm-mobile .sgm-card,.sgm-mobile .sgm-card .giveaway__row-inner-wrap,.sgm-mobile .sgm-card .giveaway__summary,.sgm-mobile .sgm-card .giveaway__heading{height:auto!important;min-height:0!important;max-height:none!important;min-width:0!important;max-width:100%!important;position:relative!important;inset:auto!important;}
.sgm-mobile .sgm-card .giveaway__summary,.sgm-mobile .sgm-card .giveaway__heading{width:100%!important;margin:0!important;flex:none!important;box-sizing:border-box;}
.sgm-mobile .sgm-card .sgm-actions{display:flex!important;position:static!important;flex:0 0 100%!important;height:auto!important;min-height:0!important;max-height:none!important;width:100%!important;box-sizing:border-box;justify-content:space-between!important;align-items:center;gap:5px!important;}
.sgm-mobile .sgm-card .sgm-actions>*:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden){position:relative!important;inset:auto!important;float:none!important;flex:1 1 44px!important;max-width:100%!important;height:auto!important;}
.sgm-mobile .sgm-card .sgm-art{position:static!important;inset:auto!important;float:none!important;flex:none!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:184/69!important;background-size:contain!important;}
.sgm-mobile .sgm-discussion-table .table__heading{display:none!important;}
.sgm-mobile .table__row-inner-wrap.sgm-discussion-row{display:grid!important;grid-template-columns:minmax(44px,auto) minmax(0,1fr);align-items:center!important;gap:5px 8px!important;position:relative!important;height:auto!important;padding:8px!important;}
.sgm-mobile .sgm-discussion-row>*{min-width:0!important;max-width:100%!important;float:none!important;position:relative!important;inset:auto!important;height:auto!important;margin:0!important;box-sizing:border-box;}
.sgm-mobile .sgm-discussion-row>.table__column--width-fill{grid-column:2;grid-row:1;width:auto!important;}
.sgm-mobile .sgm-discussion-row>.table__column--width-small{grid-column:1;grid-row:2;width:auto!important;align-self:start;}
.sgm-mobile .sgm-discussion-row>.table__column--last-comment{grid-column:2;grid-row:2;display:flex!important;flex-wrap:wrap!important;gap:4px!important;align-items:center!important;justify-content:flex-end!important;width:auto!important;text-align:right!important;}
.sgm-mobile .sgm-discussion-row>.table__column--last-comment>.table__column--width-fill{flex:1 1 90px!important;width:auto!important;}
.sgm-mobile .sgm-discussion-row p,.sgm-mobile .sgm-discussion-row h3{white-space:normal!important;overflow-wrap:anywhere;margin:2px 0!important;line-height:1.35!important;height:auto!important;}
.sgm-mobile .sgm-discussion-row .table__column--last-comment p{font-size:.85em;line-height:1.35!important;}
.sgm-mobile footer,.sgm-mobile .footer_inner_wrap,.sgm-mobile .footer_columns,.sgm-mobile .footer_column{height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;box-sizing:border-box;}
.sgm-mobile .footer_columns{gap:0!important;padding:0!important;align-items:stretch!important;}
.sgm-mobile .footer_column{padding:0!important;}
.sgm-mobile .footer_column_heading{display:flex!important;align-items:center!important;gap:8px!important;min-height:44px!important;height:auto!important;margin:0!important;padding:8px!important;color:var(--sgm-ink)!important;text-shadow:none!important;}
.sgm-mobile .footer_column_heading:after{content:'▾';margin-left:auto;color:var(--sgm-muted);}
.sgm-mobile .footer_column:not(.sgm-footer-closed) .footer_column_heading:after{content:'▴';}
.sgm-mobile .footer_lower,.sgm-mobile .footer_lower_wrap,.sgm-mobile .footer_bottom{display:flex!important;flex-wrap:wrap!important;height:auto!important;gap:6px;max-width:100%!important;}
.sgm-mobile.sgm-black body,.sgm-mobile.sgm-black .page__outer-wrap,.sgm-mobile.sgm-black .page__inner-wrap,.sgm-mobile.sgm-black .sgm-page-layout,.sgm-mobile.sgm-black .sgm-page-content,.sgm-mobile.sgm-black .pinned-giveaways{background-color:var(--sgm-bg)!important;color:var(--sgm-ink)!important;}
.sgm-mobile.sgm-black .sgm-card,.sgm-mobile.sgm-black .sgm-card .giveaway__row-inner-wrap,.sgm-mobile.sgm-black .sgm-card .giveaway__summary,.sgm-mobile.sgm-black .sgm-card .giveaway__heading,.sgm-mobile.sgm-black .table__row-outer-wrap,.sgm-mobile.sgm-black .table__row-inner-wrap,.sgm-mobile.sgm-black .table__heading,.sgm-mobile.sgm-black .page__heading,.sgm-mobile.sgm-black .footer_column,.sgm-mobile.sgm-black .footer_inner_wrap,.sgm-mobile.sgm-black .sidebar__heading,.sgm-mobile.sgm-black .sidebar__navigation{background-color:var(--sgm-card)!important;background-image:none!important;color:var(--sgm-ink)!important;text-shadow:none!important;border-color:var(--sgm-border)!important;}
.sgm-mobile.sgm-black .sidebar__search-container,.sgm-mobile.sgm-black .sidebar__search-input,.sgm-mobile.sgm-black .page__heading__breadcrumbs,.sgm-mobile.sgm-black .nav__button--is-dropdown-arrow{background-color:var(--sgm-panel)!important;background-image:none!important;color:var(--sgm-ink)!important;text-shadow:none!important;box-shadow:none!important;}
.sgm-mobile.sgm-black .sidebar__navigation__item__name,.sgm-mobile.sgm-black .nav__row__summary__name,.sgm-mobile.sgm-black .table__column__heading,.sgm-mobile.sgm-black .table__column__secondary-link,.sgm-mobile.sgm-black .footer_column a{color:var(--sgm-link)!important;}
.sgm-mobile.sgm-black .nav__row__summary__description,.sgm-mobile.sgm-black .table__row-inner-wrap p{color:var(--sgm-muted)!important;}

@media(max-width:350px){.sgm-mobile #sgm-account{display:none}.sgm-mobile .sgm-card .sgm-actions>*{min-width:42px;min-height:45px}}

/* 1.3 — approved, compact layout. Keep the actual SteamGifts/ESGST controls. */
.sgm-mobile #sgm-bar{gap:7px!important;padding:6px 7px!important}
.sgm-mobile #sgm-bar .sgm-brand-group{display:flex;flex-direction:column;justify-content:center;flex:1 1 0;min-width:0;gap:1px;line-height:1.15}
.sgm-mobile #sgm-bar .sgm-brand{flex:none!important;font-size:14px;max-width:100%}
.sgm-mobile #sgm-bar #sgm-account{display:block;max-width:100%;font-size:10px;line-height:1.2}
.sgm-mobile #sgm-bar #sgm-settings-button,.sgm-mobile #sgm-bar #sgm-theme-button{width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;flex:0 0 46px!important;padding:6px!important;font-size:28px!important;line-height:1!important;display:grid!important;place-items:center}
.sgm-mobile #sgm-bar #sgm-mode-toggle{flex:0 0 auto;min-height:44px;font-size:11px!important;padding:5px 6px}
.sgm-mobile #sgm-bar>button:first-child{width:42px;min-width:42px;flex:none}
@media(max-width:350px){.sgm-mobile #sgm-bar{gap:4px!important;padding:5px!important}.sgm-mobile #sgm-bar .sgm-brand{font-size:12px}.sgm-mobile #sgm-bar #sgm-account{font-size:9px}.sgm-mobile #sgm-bar #sgm-settings-button,.sgm-mobile #sgm-bar #sgm-theme-button{width:44px!important;min-width:44px!important;flex-basis:44px!important}}
/* Ending-soon feature: avoid desktop fixed widths/nowrap even with injected tags. */
.sgm-mobile.sgm-ending-off .sgm-ending-banner{display:none!important}
.sgm-mobile .featured__outer-wrap--home .featured__summary{display:flex!important;flex-direction:column!important;gap:5px;flex:0 0 auto!important;min-width:0!important;max-width:100%!important;width:100%!important;box-sizing:border-box;overflow-wrap:anywhere}
.sgm-mobile .sgm-ending-banner .featured__summary :is(h1,h2,h3,a,span,div){max-width:100%!important;min-width:0!important;box-sizing:border-box;overflow-wrap:anywhere}
.sgm-mobile .featured__outer-wrap--home .featured__heading{display:flex!important;flex-wrap:wrap!important;align-items:flex-start!important;gap:4px!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;line-height:1.3!important;white-space:normal!important;margin:0!important}
.sgm-mobile .featured__outer-wrap--home .featured__heading>*{min-width:0!important;max-width:100%!important;white-space:normal!important;overflow-wrap:anywhere}
.sgm-mobile .featured__outer-wrap--home .featured__heading__name{flex:1 1 0!important;font-size:clamp(16px,5vw,23px)!important;line-height:1.3!important}
.sgm-mobile .featured__outer-wrap--home .featured__heading__thin{flex:0 0 auto!important;white-space:nowrap!important;font-size:14px!important}
.sgm-mobile .featured__outer-wrap--home .featured__columns{display:flex!important;flex-wrap:wrap!important;gap:5px!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;align-items:center!important}
.sgm-mobile .featured__outer-wrap--home .featured__columns>*{max-width:100%!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;height:auto!important;box-sizing:border-box}
.sgm-mobile .featured__outer-wrap--home .featured__columns>div{background:transparent!important;border:0!important;box-shadow:none!important;padding:2px!important}
.sgm-mobile .featured__outer-wrap--home .featured__summary :is(.esgst-gc,.esgst-gg,.esgst-gt,.esgst-gcr){max-width:100%!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere}
.sgm-mobile .featured__outer-wrap--home .featured__inner-wrap>.featured__summary{flex:none!important}
.sgm-mobile .featured__outer-wrap--home .featured__inner-wrap>.featured__summary~*{max-width:100%!important}
.sgm-mobile .sidebar__search-container{display:flex!important;align-items:center!important;gap:4px;box-sizing:border-box!important;min-height:44px!important;width:100%!important;max-width:100%!important;height:auto!important;padding:0 8px!important;margin:4px 0!important;background:var(--sgm-card)!important;border:1px solid var(--sgm-border)!important;border-radius:8px!important;box-shadow:none!important}
.sgm-mobile .sidebar__search-container .sidebar__search-input{display:block!important;position:static!important;flex:1 1 0!important;width:0!important;min-width:0!important;max-width:100%!important;min-height:42px!important;margin:0!important;padding:8px 0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:var(--sgm-ink)!important;font-size:16px!important;box-sizing:border-box}
.sgm-mobile .sidebar__search-container>:is(i,button,a):not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){position:static!important;inset:auto!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 36px!important;min-width:36px!important;min-height:42px!important;margin:0!important;padding:0!important;box-sizing:border-box;color:var(--sgm-muted)!important;background:transparent!important;border:0!important}
.sgm-mobile.sgm-black .sidebar__search-container .sidebar__search-input{background:transparent!important}
/* Name and points stay on the same row, even when the name wraps. */
.sgm-mobile .sgm-card .giveaway__heading{display:grid!important;grid-template-columns:minmax(0,1fr) max-content;align-items:start!important;column-gap:5px!important;row-gap:4px!important}
.sgm-mobile .sgm-card .giveaway__heading__name{grid-column:1;grid-row:1;min-width:0!important;width:auto!important;max-width:100%!important;white-space:normal!important;overflow-wrap:anywhere!important;height:auto!important;margin:0!important}
.sgm-mobile .sgm-card .giveaway__heading>.sgm-points{grid-column:2;grid-row:1;align-self:start;white-space:nowrap!important;padding-top:2px;font-size:.82em!important}
.sgm-mobile .sgm-card .giveaway__heading>.sgm-copies{grid-column:1/-1;font-size:.78em!important;margin:0!important}
.sgm-mobile .sgm-card .giveaway__heading>.sgm-actions{grid-column:1/-1;min-width:0!important;width:100%!important}
.sgm-mobile .sgm-card .giveaway__heading> :not(.giveaway__heading__name):not(.sgm-points):not(.sgm-copies):not(.sgm-actions){grid-column:1/-1;max-width:100%;min-width:0;overflow-wrap:anywhere}
.sgm-mobile .sgm-card .sgm-bottom{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(112px,43%);grid-template-rows:auto auto 1fr;align-items:start!important;gap:4px 8px!important;border-top:1px solid var(--sgm-border);padding-top:4px!important;margin-top:3px!important;min-width:0!important;max-width:100%!important;width:100%!important;height:auto!important;box-sizing:border-box}
.sgm-mobile .sgm-card .sgm-info,.sgm-mobile .sgm-card .sgm-info .giveaway__columns{display:contents!important}
.sgm-mobile .sgm-card .sgm-info .giveaway__columns>*:not(.sgm-restrictions){grid-column:1;max-width:100%!important;min-width:0!important}
.sgm-mobile .sgm-card .sgm-date,.sgm-mobile .sgm-card .sgm-creator{display:block!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:1px 0!important;background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;text-shadow:none!important;color:var(--sgm-muted)!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.5!important;font-size:calc(var(--sgm-g-text)*.78)!important;text-align:left!important}
.sgm-mobile .sgm-card .sgm-date{grid-row:1}.sgm-mobile .sgm-card .sgm-creator{grid-row:2}
.sgm-mobile .sgm-card .sgm-creator-avatar{width:20px!important;height:20px!important;min-width:20px!important;max-width:20px!important;max-height:20px!important;margin:0 3px!important;vertical-align:middle!important;float:none!important;position:static!important}
.sgm-mobile .sgm-card .sgm-creator .giveaway__username{white-space:normal!important;overflow-wrap:anywhere!important}
.sgm-mobile .sgm-card .sgm-restrictions{grid-column:2;grid-row:1/3;display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;align-items:flex-start!important;gap:4px!important;max-width:min(43vw,180px)!important;min-width:0!important;height:auto!important;margin:0!important;align-self:start}
.sgm-mobile .sgm-card .sgm-restrictions:empty{display:none!important}
.sgm-mobile .sgm-card .sgm-restriction:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){position:relative!important;float:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:auto!important;min-width:36px!important;min-height:36px!important;height:36px!important;padding:4px 6px!important;box-sizing:border-box!important;margin:0!important;font-size:12px!important;font-weight:600;white-space:nowrap!important;line-height:1!important;border-radius:6px}
.sgm-mobile .sgm-card .sgm-restriction .fa{font-size:21px!important;line-height:1!important;margin:0!important}
.sgm-mobile .sgm-card .sgm-info .giveaway__links{grid-column:1;grid-row:3;display:flex!important;flex-direction:column!important;align-items:flex-start!important;flex-wrap:nowrap!important;gap:3px!important;height:auto!important;min-height:0!important;max-height:none!important;min-width:0!important;width:100%!important;margin:1px 0 0!important;padding:0!important;font-size:calc(var(--sgm-g-text)*.83)!important;line-height:1.45!important;border:0!important;background:transparent!important}
.sgm-mobile .sgm-card .giveaway__links a{height:auto!important;max-width:100%;white-space:normal!important;overflow-wrap:anywhere!important;margin:0!important}
.sgm-mobile .sgm-card .giveaway__links a.sgm-entry-count::before,.sgm-mobile .sgm-card .giveaway__links a.sgm-comment-count::before{font-family:FontAwesome;font-size:.9em;margin-right:4px;display:inline-block;text-decoration:none}
.sgm-mobile .sgm-card .giveaway__links a.sgm-entry-count::before{content:'\\f0c0'}
.sgm-mobile .sgm-card .giveaway__links a.sgm-comment-count::before{content:'\\f075'}
.sgm-mobile .sgm-card .sgm-enter-actions{grid-column:2;grid-row:3;justify-content:flex-end!important;align-items:center!important;gap:6px!important;max-width:100%!important;min-width:0!important;height:auto!important;flex-wrap:wrap!important;align-self:start}
.sgm-mobile .sgm-card .giveaway__quick-entry-wrap{position:static!important;float:none!important;align-items:center!important;justify-content:flex-end!important;width:auto!important;max-width:100%!important;height:auto!important;min-height:0!important;overflow:visible!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;gap:6px!important;flex-wrap:wrap!important}
.sgm-mobile .sgm-card .giveaway__quick-entry-btn:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]),.sgm-mobile .sgm-card .sgm-enter-button:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){position:relative!important;inset:auto!important;align-items:center!important;justify-content:center!important;float:none!important;flex:0 0 52px!important;width:52px!important;height:52px!important;min-width:52px!important;min-height:52px!important;max-width:52px!important;max-height:52px!important;padding:7px!important;margin:0!important;box-sizing:border-box!important;overflow:hidden!important;border-radius:8px!important;line-height:1!important;font-size:0!important;white-space:nowrap!important;text-shadow:none!important;text-align:center!important}
.sgm-mobile .sgm-card .giveaway__quick-entry-btn .fa,.sgm-mobile .sgm-card .sgm-enter-button .fa{position:static!important;float:none!important;font-size:25px!important;line-height:1!important;width:auto!important;height:auto!important;margin:0!important;vertical-align:middle!important}
.sgm-mobile .sgm-card .giveaway__quick-entry-btn svg,.sgm-mobile .sgm-card .sgm-enter-button svg{width:25px!important;height:25px!important;flex:none!important}
.sgm-mobile .sgm-card .sgm-description-control{order:-1;background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;color:var(--sgm-ink)!important}
.sgm-mobile .sgm-card .sgm-enter-button:not(.sgm-entry-has-icon)::before{content:'−';font:700 29px/1 system-ui,sans-serif}
.sgm-mobile .sgm-card .sgm-enter-button.sgm-enter-active:not(.sgm-entry-has-icon)::before{content:'+'}
.sgm-mobile .sgm-card .sgm-enter-button.sgm-enter-active{background:var(--sgm-enter)!important;color:var(--sgm-enter-ink)!important}
.sgm-mobile .sgm-card .sgm-enter-button :not(.fa):not(svg):not(path){font-size:0!important}
.sgm-mobile .sgm-card .giveaway__quick-entry-btn--description{order:-1}
.sgm-mobile .sgm-card .sgm-enter-button.fa{font-size:25px!important}
.sgm-mobile.sgm-black .sgm-card .sgm-date,.sgm-mobile.sgm-black .sgm-card .sgm-creator,.sgm-mobile.sgm-black .sgm-card .giveaway__links,.sgm-mobile.sgm-black .sgm-card .sgm-restrictions{background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;}
.sgm-mobile .sgm-card .sgm-restrictions{padding:0!important;border:0!important;background:transparent!important;}
.sgm-mobile .sgm-card .sgm-enter-actions:empty{display:none!important}
.sgm-mobile .sgm-card .sgm-bottom:not(:has(.sgm-restriction,.sgm-enter-actions>*)){grid-template-columns:minmax(0,1fr)}
.sgm-mobile .sgm-card .giveaway__quick-entry-wrap>.giveaway__quick-entry-btn--description{order:-1}


/* 1.3.1: native entry state, compact counts and creator identity. */
.sgm-mobile .sgm-card .sgm-creator-id{display:inline-flex!important;align-items:center!important;vertical-align:middle!important;gap:3px!important;max-width:100%!important;min-width:0!important;white-space:nowrap!important;}
.sgm-mobile .sgm-card .sgm-creator-id .sgm-creator-avatar{width:14px!important;height:14px!important;min-width:14px!important;max-width:14px!important;min-height:14px!important;max-height:14px!important;margin:0!important;flex:0 0 14px!important;border-radius:3px!important;}
.sgm-mobile .sgm-card .sgm-creator-id .giveaway__username{max-width:100%!important;min-width:0!important;flex:0 1 auto!important;overflow-wrap:anywhere!important;white-space:normal!important;}
.sgm-mobile .sgm-card .sgm-info .giveaway__links{font-size:clamp(11px,calc(var(--sgm-g-text)*.72),14px)!important;line-height:1.35!important;gap:2px!important;}
.sgm-mobile .sgm-card .sgm-info .giveaway__links a.sgm-entry-count,.sgm-mobile .sgm-card .sgm-info .giveaway__links a.sgm-comment-count,.sgm-mobile .sgm-card .sgm-info .giveaway__links a.sgm-entry-count span,.sgm-mobile .sgm-card .sgm-info .giveaway__links a.sgm-comment-count span{font-size:clamp(11px,calc(var(--sgm-g-text)*.72),14px)!important;line-height:1.35!important;}
.sgm-mobile .sgm-card .sgm-bottom{grid-template-rows:auto auto auto;gap:3px 8px!important;}
.sgm-mobile .sgm-card .giveaway__quick-entry-wrap{flex-wrap:nowrap!important;gap:6px!important;}
.sgm-mobile .sgm-card .giveaway__quick-entry-btn,.sgm-mobile .sgm-card .sgm-enter-button{justify-content:center!important;align-items:center!important;text-align:center!important;}
/* No display override on either native entry button. SteamGifts itself decides
   which of the mutually exclusive actions is rendered after an entry/leave. */
.sgm-mobile .sgm-card .giveaway__quick-entry-btn .fa,.sgm-mobile .sgm-card .sgm-enter-button .fa{vertical-align:middle!important;}
/* Center icons in native block/inline-block buttons without setting display. */
.sgm-mobile .sgm-card .giveaway__quick-entry-btn{line-height:36px!important;}
.sgm-mobile .sgm-ending-banner .featured__columns>div:has(a[href^="/user/"]){text-align:left!important;flex:1 1 110px!important;}
.sgm-mobile .sgm-ending-banner .featured__columns [class*="contributor-level"]{color:#d6edbe!important;font-weight:600!important;}

/* Full-width media overlay, compatible with the native header markup. */
.sgm-mobile .lightbox:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){position:fixed!important;inset:0!important;width:100%!important;max-width:100%!important;min-width:0!important;height:100dvh!important;max-height:100dvh!important;box-sizing:border-box!important;z-index:2147482000!important;margin:0!important;padding:2px!important;overflow:hidden!important;background:#090909!important}
.sgm-mobile.sgm-viewer-open body{overflow:hidden!important}
.sgm-mobile .lightbox .lightbox-header{flex:0 0 auto!important;display:flex!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:space-between!important;gap:5px!important;min-width:0!important;max-width:100%!important;width:100%!important;height:auto!important;padding:5px 3px 5px 5px!important;margin:0!important;box-sizing:border-box!important}
.sgm-mobile .lightbox .lightbox-header-description{display:flex!important;flex:1 1 0!important;flex-direction:column!important;gap:2px!important;min-width:0!important;max-width:100%!important;margin:0!important;padding:0!important;line-height:1.2!important}
.sgm-mobile .lightbox .lightbox-header-description-name{font-size:13px!important;font-weight:600!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.25!important;min-width:0!important;max-width:100%!important;padding:0!important;margin:0!important}
.sgm-mobile .lightbox .lightbox-header-description-count{font-size:11px!important;line-height:1.2!important;white-space:nowrap!important;max-width:100%!important;width:auto!important;padding:0!important;margin:0!important}
.sgm-mobile .lightbox .lightbox-header-icons{display:flex!important;flex:0 0 auto!important;align-items:center!important;gap:5px!important;width:auto!important;min-width:0!important;max-width:100%!important;padding:0!important;margin:0!important}
.sgm-mobile .lightbox .lightbox-header-icon{display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:5px!important;margin:0!important;font-size:26px!important;line-height:1!important;border-radius:6px;background:#ffffff0b}
.sgm-mobile .lightbox .lightbox-content{flex:1 1 0!important;position:relative!important;width:100%!important;min-width:0!important;max-width:100%!important;min-height:0!important;height:auto!important;box-sizing:border-box!important;margin:0!important;padding:0!important;overflow:hidden!important}
.sgm-mobile .lightbox .lightbox-content-image{position:absolute!important;inset:0!important;width:100%!important;max-width:100%!important;height:100%!important;max-height:100%!important;margin:0!important;box-sizing:border-box!important;background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important}
.sgm-mobile .lightbox .lightbox-content-image img,.sgm-mobile .lightbox .lightbox-content-image video,.sgm-mobile .lightbox .lightbox-content-image iframe{max-width:100%!important;max-height:100%!important;object-fit:contain!important}
.sgm-mobile .lightbox .lightbox-content-nav{position:absolute!important;inset:0!important;z-index:1!important;pointer-events:none}
.sgm-mobile .lightbox .lightbox-content-nav-btn{pointer-events:auto!important;min-width:44px!important;min-height:44px!important;box-sizing:border-box!important}
.sgm-mobile .lightbox .lightbox-content-nav-btn-icon{font-size:28px!important}
.sgm-mobile .lightbox .lightbox-footer-outer,.sgm-mobile .lightbox .lightbox-footer-inner{flex:0 0 auto!important;max-width:100%!important;min-width:0!important;width:100%!important;margin:0!important;padding:2px!important;box-sizing:border-box!important;overflow-x:auto!important;overflow-y:hidden!important}
.sgm-mobile .lightbox .lightbox-thumbnails{display:flex!important;flex-wrap:nowrap!important;gap:5px!important;min-width:max-content!important;max-width:none!important}
.sgm-mobile.sgm-viewer-open #steamgifts-ownership-launcher,.sgm-mobile:has(.sgm-image-modal:not([hidden])) #steamgifts-ownership-launcher{visibility:hidden!important}


/* 1.3.2: mobile typography, pagination, widgets and giveaway detail. */
.sgm-mobile .sgm-card .sgm-date,.sgm-mobile .sgm-card .sgm-creator{font-size:clamp(10px,calc(var(--sgm-g-text)*.70),16px)!important;line-height:1.4!important}
.sgm-mobile .sgm-card .sgm-creator .giveaway__username{font-size:inherit!important}
.sgm-mobile .sgm-card .sgm-info .giveaway__links,.sgm-mobile .sgm-card .sgm-info .giveaway__links a.sgm-entry-count,.sgm-mobile .sgm-card .sgm-info .giveaway__links a.sgm-comment-count,.sgm-mobile .sgm-card .sgm-info .giveaway__links a.sgm-entry-count span,.sgm-mobile .sgm-card .sgm-info .giveaway__links a.sgm-comment-count span{font-size:clamp(12px,calc(var(--sgm-g-text)*.86),20px)!important;line-height:1.4!important}
.sgm-mobile .pagination{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box;flex-direction:column!important;gap:7px!important;margin:12px 0!important;padding:8px 0!important;border-color:var(--sgm-border)!important}
.sgm-mobile .pagination__results{width:100%!important;text-align:center!important;float:none!important;margin:0!important;color:var(--sgm-muted)!important}
.sgm-mobile .pagination__navigation{display:flex!important;flex-wrap:wrap!important;gap:4px!important;align-items:center!important;justify-content:center!important;float:none!important;width:100%!important;margin:0!important;min-width:0!important}
.sgm-mobile .pagination__navigation>a,.sgm-mobile .pagination__navigation>span,.sgm-mobile .pagination__navigation>div{box-sizing:border-box;min-width:36px!important;min-height:40px!important;padding:6px!important;margin:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;border-radius:6px!important;color:var(--sgm-link)!important;font-size:14px!important;font-weight:600;text-shadow:none!important;text-decoration:none!important}
.sgm-mobile .pagination__navigation :is(.is-selected,[aria-current="page"]){background:var(--sgm-header)!important;color:white!important;border-color:var(--sgm-header)!important}
.sgm-mobile .pagination__navigation .fa{color:inherit!important;opacity:1!important}
.sgm-mobile .sgm-discussion-widget,.sgm-mobile .sgm-discussion-widget-wrap{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;margin-left:0!important;padding-left:0!important;border-left:0!important;float:none!important}
.sgm-mobile .sgm-discussion-widget-wrap::before,.sgm-mobile .sgm-discussion-widget-wrap::after{border-left:0!important}
.sgm-mobile .footer_inner_wrap,.sgm-mobile .footer_columns{background:var(--sgm-bg)!important;color:var(--sgm-ink)!important}
.sgm-mobile .footer_column_heading,.sgm-mobile .footer_column_heading *:not(.fa),.sgm-mobile .footer_column_links a,.sgm-mobile :is(.footer_lower,.footer_lower_wrap,.footer_bottom),.sgm-mobile :is(.footer_lower,.footer_lower_wrap,.footer_bottom) a{color:var(--sgm-ink)!important;text-shadow:none!important;opacity:1!important}
.sgm-mobile .footer_column_heading .fa{color:var(--sgm-link)!important;opacity:1!important}
.sgm-mobile .footer_column_heading{background:var(--sgm-panel)!important;border-radius:6px!important;margin-bottom:4px!important}
.sgm-mobile.sgm-giveaway-detail .featured__outer-wrap:not(.featured__outer-wrap--home){background:var(--sgm-card)!important;background-image:none!important;color:var(--sgm-ink)!important;border-bottom:1px solid var(--sgm-border)!important}
.sgm-mobile.sgm-giveaway-detail .featured__outer-wrap:not(.featured__outer-wrap--home) :is(.featured__container,.featured__inner-wrap,.featured__summary){background:transparent!important;background-image:none!important;box-shadow:none!important;color:var(--sgm-ink)!important;text-shadow:none!important}
.sgm-mobile.sgm-giveaway-detail .featured__inner-wrap{padding:10px!important;gap:8px!important;align-items:stretch!important}
.sgm-mobile.sgm-giveaway-detail .featured__inner-wrap .global__image-outer-wrap--game-xlarge{display:block!important;position:relative!important;aspect-ratio:460/215!important;width:100%!important;min-height:0!important;height:auto!important;max-width:100%!important;background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important;margin:0!important;border-radius:7px!important;overflow:hidden!important;padding:0!important}
.sgm-mobile.sgm-giveaway-detail .featured__inner-wrap .global__image-outer-wrap--game-xlarge img{width:100%!important;height:100%!important;object-fit:contain!important}
.sgm-mobile.sgm-giveaway-detail .featured__summary{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:8px!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading{display:flex!important;flex-wrap:wrap!important;gap:5px!important;align-items:center!important;width:100%!important;height:auto!important;margin:0!important;padding:0!important;white-space:normal!important;line-height:1.35!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading__name{font-size:calc(var(--sgm-g-text)*1.15)!important;color:var(--sgm-link)!important;white-space:normal!important;overflow-wrap:anywhere!important;flex:1 1 0!important;min-width:0!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading__thin{color:var(--sgm-muted)!important;font-size:var(--sgm-g-text)!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions{display:flex!important;flex:0 0 100%!important;width:100%!important;gap:5px!important;justify-content:space-between!important;align-items:center!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions:empty{display:none!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions>*:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden){position:relative!important;flex:1 1 40px!important;display:inline-flex!important;justify-content:center!important;align-items:center!important;min-height:48px!important;min-width:0!important;margin:0!important;padding:6px!important;background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;border-radius:7px!important;box-sizing:border-box;color:var(--sgm-muted)!important;text-shadow:none!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions :is(.fa,.giveaway__icon){font-size:var(--sgm-g-icon)!important;color:inherit!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:5px!important;min-width:0!important;width:100%!important;height:auto!important;margin:0!important;padding:0!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>*{position:relative!important;float:none!important;min-width:0!important;max-width:100%!important;width:auto!important;height:auto!important;max-height:none!important;margin:0!important;box-sizing:border-box!important;white-space:normal!important;overflow-wrap:anywhere!important;text-align:left!important;font-size:clamp(11px,calc(var(--sgm-g-text)*.75),17px)!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>*:not(:has(a[href*="/groups"])):not(a[href*="/groups"]):not([class*="group"]){color:var(--sgm-muted)!important;text-shadow:none!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns a{white-space:normal!important;overflow-wrap:anywhere!important;max-width:100%!important}
/* 1.3.3: retain the native SteamGifts group button, using only a compact label. */
.sgm-mobile.sgm-giveaway-detail .featured__columns > :is(a[href*="/groups"],.featured__column--group,:has(a[href*="/groups"])){align-self:flex-start!important;width:auto!important;max-width:100%!important}
.sgm-mobile.sgm-giveaway-detail :is(.sidebar__entry-insert,.sidebar__entry-delete,.sidebar__entry-loading,.sidebar__entry-error):not(.hide):not(.is-hidden):not([hidden]){min-height:48px!important;height:auto!important;line-height:1.4!important;padding:12px 8px!important;max-width:100%!important;box-sizing:border-box!important;font-size:18px!important;white-space:normal!important;border-radius:7px!important;text-align:center!important}
.sgm-mobile.sgm-giveaway-detail :is(.sidebar__entry-insert,.sidebar__entry-delete) .fa{font-size:18px!important}
/* 1.3.4: individual giveaway, matching homepage title → shortcuts → artwork. */
.sgm-mobile.sgm-giveaway-detail .featured__outer-wrap:not(.featured__outer-wrap--home){padding:0!important;margin:6px 0!important;min-height:0!important;height:auto!important;border-radius:10px!important;border:1px solid var(--sgm-border)!important;box-sizing:border-box!important;overflow:visible!important}
.sgm-mobile.sgm-giveaway-detail .featured__outer-wrap:not(.featured__outer-wrap--home) :is(.featured__container,.featured__inner-wrap,.featured__summary){min-height:0!important;max-height:none!important;height:auto!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important;position:relative!important;inset:auto!important;margin:0!important}
.sgm-mobile.sgm-giveaway-detail .featured__outer-wrap:not(.featured__outer-wrap--home) :is(.featured__container,.featured__summary){padding:0!important}
.sgm-mobile.sgm-giveaway-detail .featured__inner-wrap{padding:10px!important;gap:6px!important}
.sgm-mobile.sgm-giveaway-detail .featured__summary{gap:7px!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading{display:flex!important;flex-wrap:wrap!important;gap:5px!important;align-items:flex-start!important;justify-content:space-between!important;color:var(--sgm-link)!important;font-size:calc(var(--sgm-g-text)*1.15)!important;min-height:0!important;text-shadow:none!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading :is(.featured__heading__name,.featured__heading__medium,.featured__heading__large),.sgm-mobile.sgm-giveaway-detail .featured__heading > :not(.sgm-detail-actions):not(.featured__heading__thin):not(.sgm-detail-points){color:var(--sgm-link)!important;text-shadow:none!important;line-height:1.3!important;white-space:normal!important;overflow-wrap:anywhere!important;max-width:100%!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading :is(.featured__heading__name,.featured__heading__medium,.featured__heading__large){font-size:calc(var(--sgm-g-text)*1.15)!important;font-weight:700!important;flex:1 1 0!important;min-width:0!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading :is(.featured__heading__thin,.sgm-detail-points){color:var(--sgm-muted)!important;text-shadow:none!important;font-size:calc(var(--sgm-g-text)*.82)!important;flex:0 0 auto!important;white-space:nowrap!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions{box-sizing:border-box!important;min-width:0!important;max-width:100%!important;flex:0 0 100%!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-art-source:not(:has(*)){display:none!important}
.sgm-mobile.sgm-giveaway-detail .featured__inner-wrap .sgm-detail-art{display:block!important;position:relative!important;inset:auto!important;float:none!important;flex:none!important;min-width:0!important;width:100%!important;max-width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:460/215!important;box-sizing:border-box!important;margin:0!important;padding:0!important;border:0!important;border-radius:7px!important;background-color:transparent!important;background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important;box-shadow:none!important;overflow:hidden!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-art [class*="global__image-inner-wrap"]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;transform:none!important;border:0!important;border-radius:7px!important;background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important;box-shadow:none!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-art img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;max-width:100%!important;max-height:100%!important;margin:0!important;box-shadow:none!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns{display:grid!important;grid-template-columns:minmax(0,1fr) max-content;gap:4px 8px!important;align-items:start!important;margin:0!important;padding:6px 0 0!important;border-top:1px solid var(--sgm-border)!important;box-sizing:border-box!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>*{grid-column:1/-1}
.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-date{grid-column:1;grid-row:1;min-width:0!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-creator{grid-column:1;grid-row:2;min-width:0!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-group{grid-column:2;grid-row:1 / span 2;justify-self:end!important;align-self:start!important;white-space:nowrap!important;width:auto!important;max-width:100%!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-creator a{color:var(--sgm-link)!important;text-shadow:none!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-date .fa{color:var(--sgm-muted)!important;text-shadow:none!important}

/* 1.3.5: native GA image, compact restriction badges and tooltip placement. */
.sgm-mobile .widget-container.sgm-discussion-widget-wrap{width:100%!important;max-width:100%!important;min-width:0!important;flex:0 0 auto!important;margin:0!important;padding:0!important;border:0!important;box-sizing:border-box!important}
.sgm-mobile.sgm-giveaway-detail .featured__inner-wrap .sgm-detail-art{background:none!important;box-shadow:none!important;border:0!important;margin:0!important;padding:0!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-art img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:contain!important;border-radius:7px!important;box-shadow:none!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading .featured__heading__small{color:var(--sgm-muted)!important;text-shadow:none!important;font-size:calc(var(--sgm-g-text)*.82)!important;white-space:nowrap!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns{grid-template-columns:minmax(0,1fr) minmax(0,43%)!important;gap:4px 8px!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns:not(:has(.sgm-detail-restriction)){grid-template-columns:minmax(0,1fr)!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-restrictions{grid-column:2;grid-row:1/3;display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;align-items:flex-start!important;gap:4px!important;max-width:min(43vw,180px)!important;width:100%!important;min-width:0!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;align-self:start!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-restrictions:empty{display:none!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-restriction:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){position:relative!important;float:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:36px!important;min-height:36px!important;width:auto!important;height:36px!important;padding:4px 6px!important;margin:0!important;box-sizing:border-box!important;font-size:12px!important;font-weight:600;white-space:nowrap!important;line-height:1!important;border-radius:6px!important;max-width:100%!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-restriction .fa{font-size:21px!important;line-height:1!important;margin:0!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-restriction.sgm-detail-group{font-size:0!important;gap:0!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-restriction.sgm-detail-group .fa{font-size:21px!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-date,.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-creator{font-size:clamp(10px,calc(var(--sgm-g-text)*.70),16px)!important;line-height:1.4!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:1px 0!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-creator .featured_giveaway_image_avatar{display:inline-block!important;width:14px!important;height:14px!important;min-width:14px!important;max-width:14px!important;min-height:14px!important;margin:0 3px!important;position:static!important;float:none!important;vertical-align:middle!important;background-size:cover!important;background-position:center!important;border-radius:3px!important}
.sgm-mobile .ui-tooltip[role="tooltip"].sgm-tooltip-positioned{position:fixed!important;top:var(--sgm-tip-top)!important;left:var(--sgm-tip-left)!important;max-width:calc(100vw - 16px)!important;max-height:calc(100dvh - 16px)!important;box-sizing:border-box!important;z-index:10020!important;overflow:auto!important}

/* 1.3.9: compact navigation, aligned actions and live size previews. */
#sgm-bar .sgm-mode-group{display:flex!important;flex-direction:column;align-items:center;justify-content:center;flex:0 0 auto;gap:2px;box-sizing:border-box}
#sgm-bar .sgm-mode-label{font:600 9px/1 system-ui,sans-serif;letter-spacing:.3px;color:#dce7f1}
#sgm-bar #sgm-mode-toggle{display:flex!important;align-items:center;justify-content:center;min-width:44px!important;width:44px!important;height:40px!important;min-height:40px!important;padding:3px!important;font-size:23px!important;line-height:1!important;box-sizing:border-box}
.sgm-mobile #sgm-bar .sgm-brand{font-size:clamp(15px,4.7vw,19px)!important}
.sgm-mobile #sgm-bar #sgm-account{display:block!important;font-size:clamp(10px,3.3vw,13px)!important;line-height:1.2!important}
.sgm-mobile #sgm-browse{font-size:16px!important;font-weight:600!important;min-height:46px!important}
.sgm-mobile .sidebar .sidebar__navigation__item__link,.sgm-mobile .sidebar .sidebar__navigation__item__name,.sgm-mobile .sidebar .sidebar__navigation__item__value{font-size:16px!important;line-height:1.4!important}
.sgm-mobile .sidebar .sidebar__heading{font-size:16px!important}
.sgm-mobile .sgm-card .sgm-actions,.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:0!important;padding:0!important;align-self:stretch!important;justify-content:space-between!important;gap:5px!important}
.sgm-mobile .sgm-card .sgm-actions>*:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden),.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions>*:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden){flex:1 1 0!important;min-width:0!important;width:0!important;min-height:44px!important;height:max(44px,calc(var(--sgm-g-icon) + 14px))!important;max-height:none!important;margin:0!important;padding:5px!important;box-sizing:border-box!important;line-height:1!important;font-size:var(--sgm-g-icon)!important;inset:auto!important;float:none!important}
.sgm-mobile .sgm-card .sgm-actions .fa,.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions .fa{font-size:var(--sgm-g-icon)!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-restriction:is(.sgm-detail-group,.featured__column--whitelist,.featured__column--region-restricted):not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){font-size:0!important;gap:0!important}
.sgm-mobile.sgm-giveaway-detail .sgm-detail-restriction:is(.sgm-detail-group,.featured__column--whitelist,.featured__column--region-restricted) .fa{font-size:21px!important}
.sgm-mobile.sgm-giveaway-detail .page__description,.sgm-mobile .giveaway__description-panel{font-size:var(--sgm-g-desc)!important;line-height:1.55!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;overflow-wrap:anywhere!important}
.sgm-mobile .giveaway__description-panel{width:100%!important;margin:0!important;padding:10px!important}
.sgm-mobile.sgm-giveaway-detail .page__description :is(.markdown,.markdown-body,.page__description__display-state),.sgm-mobile .giveaway__description-panel :is(.markdown,.markdown-body){font-size:var(--sgm-g-desc)!important;line-height:1.55!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
.sgm-mobile :is(.markdown,.markdown-body) img:not([data-ad-client]):not([class*="emoji"]):not([class*="emoticon"]):not([hidden]):not(.hide):not(.is-hidden):not([style*="display:none"]):not([style*="display: none"]){display:block!important;width:auto!important;max-width:100%!important;height:auto!important;box-sizing:border-box!important;margin-left:auto!important;margin-right:auto!important;object-fit:contain!important}
.sgm-mobile :is(.markdown,.markdown-body) :is(a,div):has(>img):not([hidden]):not(.hide):not(.is-hidden){max-width:100%!important;box-sizing:border-box!important;margin-left:auto!important;margin-right:auto!important}
.sgm-mobile .sgm-image-stage{display:flex!important;align-items:center!important;justify-content:center!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
.sgm-mobile .sgm-image-stage img{display:block!important;margin:auto!important;max-width:100%!important;max-height:100%!important}
.sgm-mobile .sgm-settings-dialog{padding:12px!important}
.sgm-mobile .sgm-settings-dialog .sgm-setting{gap:6px;align-items:center}
.sgm-mobile .sgm-settings-dialog .sgm-setting label{min-width:0!important;flex:1 1 115px!important;font-size:14px!important}
.sgm-mobile .sgm-stepper{display:flex;align-items:center;gap:4px;flex:none;margin-left:auto}
.sgm-mobile .sgm-stepper .sgm-btn{min-width:40px!important;width:40px!important;min-height:40px!important;padding:4px!important;font-size:20px!important;font-weight:600}
.sgm-mobile .sgm-stepper .sgm-btn:disabled{opacity:.42;cursor:default}
.sgm-mobile .sgm-step-value{font-size:13px;font-variant-numeric:tabular-nums;min-width:48px;text-align:center}
.sgm-mobile .sgm-reset-settings{width:100%;margin:6px 0 8px;color:var(--sgm-link);font-weight:600}
.sgm-mobile .sgm-preview-heading{font-size:17px;margin:12px 0 5px;color:var(--sgm-link);font-weight:700}
.sgm-mobile .sgm-setting-preview{background:var(--sgm-card);border:1px solid var(--sgm-border);border-radius:8px;padding:8px;box-sizing:border-box;overflow-wrap:anywhere;display:flex;flex-direction:column;gap:7px}
.sgm-mobile .sgm-preview-game-title{display:flex;justify-content:space-between;align-items:start;gap:6px;font-size:calc(var(--sgm-g-text)*1.15);font-weight:700;color:var(--sgm-link);line-height:1.25}
.sgm-mobile .sgm-preview-game-title span{font-size:calc(var(--sgm-g-text)*.82);font-weight:400;color:var(--sgm-muted);white-space:nowrap}
.sgm-mobile .sgm-preview-icons{display:flex;gap:5px;max-width:100%}
.sgm-mobile .sgm-preview-action{min-width:0;flex:1 1 0;height:max(44px,calc(var(--sgm-g-icon) + 14px));display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:1px solid var(--sgm-border);border-radius:7px;background:var(--sgm-panel);font-size:var(--sgm-g-icon);color:var(--sgm-muted)}
.sgm-mobile .sgm-preview-action .fa{font-size:inherit!important}
.sgm-mobile .sgm-preview-description{font-size:var(--sgm-g-desc);line-height:1.55;color:var(--sgm-ink)}
.sgm-mobile .sgm-preview-row{display:flex;align-items:center;gap:9px}
.sgm-mobile .sgm-preview-row .sgm-preview-copy{min-width:0;flex:1;line-height:1.4}
.sgm-mobile .sgm-preview-row strong{color:var(--sgm-link)}
.sgm-mobile .sgm-preview-deals .sgm-preview-copy{font-size:var(--sgm-deal-text)}
.sgm-mobile .sgm-preview-deals .fa{font-size:var(--sgm-deal-icon)}
.sgm-mobile .sgm-preview-discussion .sgm-preview-copy{font-size:var(--sgm-d-text)}
.sgm-mobile .sgm-preview-discussion .fa{font-size:var(--sgm-d-icon)}


/* 1.3.9: independent desktop activation and aligned native/ESGST components. */
html:not(.sgm-mobile) #sgm-bar{display:none!important}
#sgm-activate{display:none!important}
html:not(.sgm-mobile) #sgm-activate{appearance:none;display:grid!important;place-items:center;position:fixed!important;top:48px;left:8px;z-index:2147482000;width:176px;height:176px;max-width:45vw;max-height:45vh;min-width:0;min-height:0;padding:12px;box-sizing:border-box;border:1px solid #ffffff50;border-radius:24px;background:#243447;color:white;font:96px/1 system-ui,sans-serif;font-size:min(96px,25vw);box-shadow:0 2px 6px #0005;cursor:pointer}
.sgm-mobile #sgm-bar #sgm-mode-toggle{width:46px!important;min-width:46px!important;height:46px!important;min-height:46px!important;flex:0 0 46px!important;padding:6px!important;background:#ffffff18!important;color:#fff!important;border-color:#ffffff30!important;border-radius:8px!important;font-size:25px!important}
.sgm-mobile #sgm-mode-toggle .fa{font-size:inherit!important;line-height:1!important}
@media(max-width:350px){.sgm-mobile #sgm-bar #sgm-mode-toggle{width:44px!important;min-width:44px!important;flex-basis:44px!important}}

/* Drawer: same card surfaces and typography, no mismatched half-row arrow boxes. */
.sgm-mobile body>header{background:var(--sgm-bg)!important}
.sgm-mobile body>header nav{padding:8px!important;gap:7px!important}
.sgm-mobile body>header :is(.nav__left-container,.nav__right-container){gap:7px!important}
.sgm-mobile body>header .nav__button-container{border:1px solid var(--sgm-border)!important;border-radius:8px!important;background:var(--sgm-card)!important;box-shadow:none!important;overflow:hidden!important;align-items:stretch!important;gap:0!important}
.sgm-mobile body>header .nav__button-container>.nav__button:not(.nav__button--is-dropdown-arrow){background:transparent!important;flex:1 1 0!important;min-width:0!important;min-height:48px!important;padding:10px 12px!important;color:var(--sgm-link)!important;font-size:16px!important;line-height:1.3!important;font-weight:650!important}
html.sgm-mobile body>header .nav__button-container>.nav__button--is-dropdown-arrow{display:grid!important;place-items:center!important;flex:0 0 44px!important;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important;align-self:center!important;box-sizing:border-box!important;margin:4px 6px 4px 0!important;padding:0!important;background:#dce7f3!important;border:1px solid #9db2c9!important;border-radius:8px!important;color:#294c73!important;box-shadow:none!important;text-shadow:none!important;line-height:1!important;cursor:pointer}
html.sgm-mobile body>header .nav__button-container>.nav__button--is-dropdown-arrow .fa{position:static!important;inset:auto!important;margin:0!important;padding:0!important;font-size:19px!important;line-height:1!important;color:inherit!important}
html.sgm-mobile body>header .sgm-nav-expanded>.nav__button--is-dropdown-arrow{background:#cedff0!important;border-color:#7896b5!important}
html.sgm-mobile.sgm-black body>header .nav__button-container>.nav__button--is-dropdown-arrow{background:#303943!important;border-color:#66788c!important;color:#dce9f7!important}
html.sgm-mobile.sgm-black body>header .sgm-nav-expanded>.nav__button--is-dropdown-arrow{background:#3a495b!important;border-color:#8ba3bc!important}
html.sgm-mobile body>header .nav__button-container>.nav__button--is-dropdown-arrow:focus-visible{outline:2px solid var(--sgm-link)!important;outline-offset:2px}
.sgm-mobile body>header .sgm-nav-expanded>.nav__button--is-dropdown-arrow .fa{transform:rotate(180deg)}
.sgm-mobile body>header .nav__absolute-dropdown{padding:0!important;border:0!important;border-top:1px solid var(--sgm-border)!important;border-radius:0!important;background:var(--sgm-panel)!important;box-sizing:border-box!important}
.sgm-mobile body>header .nav__row{min-height:54px!important;padding:8px 12px!important;gap:11px!important;border:0!important;border-bottom:1px solid var(--sgm-border)!important;border-radius:0!important;box-shadow:none!important;text-shadow:none!important}
.sgm-mobile body>header .nav__row:last-child{border-bottom:0!important}
.sgm-mobile body>header .nav__row>i{position:static!important;float:none!important;flex:0 0 28px!important;width:28px!important;height:auto!important;line-height:1!important;text-align:center!important;font-size:23px!important;margin:0!important}
.sgm-mobile body>header .nav__row__summary{position:static!important;float:none!important;flex:1 1 0!important;min-width:0!important;padding:0!important;margin:0!important}
.sgm-mobile body>header .nav__row__summary__name{font-size:14px!important;font-weight:650!important;color:var(--sgm-link)!important;line-height:1.3!important;margin:0!important}
.sgm-mobile body>header .nav__row__summary__description{font-size:12px!important;color:var(--sgm-muted)!important;line-height:1.35!important;margin:2px 0 0!important}
.sgm-mobile #sgm-drawer-heading>button{color:white!important;background:#ffffff18!important;border-color:#ffffff30!important;font-size:24px!important;padding:4px!important}
.sgm-mobile body>header .nav__button-container--notification .nav__button{justify-content:flex-start!important;gap:8px!important}
.sgm-mobile body>header .nav__button-container--notification .nav__button>.fa{font-size:20px!important}
.sgm-mobile body>header .nav__button-container--notification .nav__button[title]:not([title=""])::after{content:attr(title);font-size:14px;font-weight:600;white-space:normal;overflow-wrap:anywhere}
.sgm-mobile body>header .nav__notification{position:static!important;inset:auto!important;margin:0!important;flex:none!important}

/* Extra ESGST information stays intact; it should not make new grid rows randomly. */
.sgm-mobile.sgm-esgst .sgm-card .giveaway__heading:has(>.esgst-egh-button){grid-template-columns:max-content minmax(0,1fr) max-content!important}
.sgm-mobile.sgm-esgst .sgm-card .giveaway__heading:has(>.esgst-egh-button)>.giveaway__heading__name{grid-column:2!important;grid-row:1!important}
.sgm-mobile.sgm-esgst .sgm-card .giveaway__heading:has(>.esgst-egh-button)>.sgm-points{grid-column:3!important}
.sgm-mobile.sgm-esgst .sgm-card .giveaway__heading>.esgst-egh-button:not(.giveaway__heading__name):not(.sgm-points):not(.sgm-copies):not(.sgm-actions){grid-column:1!important;grid-row:1!important;align-self:start!important}
.sgm-mobile.sgm-esgst :is(.sgm-card .giveaway__heading,.featured__heading)>.esgst-egh-button{display:inline-flex!important;align-items:center!important;gap:3px!important;font-size:12px!important;font-weight:600!important;line-height:1!important;min-height:25px!important;padding:3px 6px!important;box-sizing:border-box!important;background:var(--sgm-panel)!important;color:var(--sgm-link)!important;border:1px solid var(--sgm-border)!important;border-radius:5px!important;margin:0!important;white-space:nowrap!important;text-shadow:none!important}
.sgm-mobile.sgm-esgst :is(.sgm-card .giveaway__heading,.featured__heading)>.esgst-egh-button .fa{font-size:14px!important;color:inherit!important}
.sgm-mobile.sgm-esgst .featured__heading>.esgst-egh-button{order:-1!important;flex:0 0 auto!important;align-self:start!important}
.sgm-mobile.sgm-esgst .featured__heading>.sgm-detail-points{order:2}
.sgm-mobile.sgm-esgst .featured__heading>.sgm-detail-actions{order:3}
.sgm-mobile.sgm-esgst :is(.sgm-card,.featured__outer-wrap) .esgst-gc-panel:not(.esgst-hidden):not(.hide):not(.is-hidden):not([hidden]){display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:0!important;padding:2px 0!important;text-align:left!important;font-size:12px!important;line-height:1.4!important;background:transparent!important}
.sgm-mobile.sgm-esgst :is(.sgm-card,.featured__outer-wrap) .esgst-gc-panel>*{max-width:100%!important;min-width:0!important;margin:0!important;box-sizing:border-box!important}
.sgm-mobile.sgm-esgst :is(.sgm-card,.featured__outer-wrap) .esgst-gc-panel>.esgst-gc-genres{flex:1 1 120px!important;white-space:normal!important;overflow-wrap:anywhere!important;height:auto!important;color:var(--sgm-link)!important;text-overflow:clip!important}
.sgm-mobile.sgm-esgst :is(.sgm-card,.featured__outer-wrap) .esgst-gc-panel>.esgst-gc{border-radius:5px!important;line-height:1.4!important}
.sgm-mobile.sgm-esgst .sgm-card .esgst-panel-flexbox{width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;margin:0!important;padding:0!important}
.sgm-mobile.sgm-esgst :is(.sgm-card,.featured__outer-wrap) .esgst-giveaway-panel:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden){display:flex!important;flex-wrap:wrap!important;gap:5px!important;align-items:center!important;justify-content:flex-start!important;max-width:100%!important;min-width:0!important;width:100%!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;box-sizing:border-box!important}
.sgm-mobile.sgm-esgst :is(.sgm-card,.featured__outer-wrap) :is(.esgst-panel-flexbox,.esgst-giveaway-panel):not(:has(>*)):not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden){display:none!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions :is(.esgst-gp-button,.esgst-elgb-button){position:relative!important;inset:auto!important;float:none!important;flex:0 0 48px!important;width:48px!important;min-width:48px!important;max-width:48px!important;height:48px!important;min-height:48px!important;box-sizing:border-box!important;margin:0!important;padding:0!important;border-radius:8px!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions .esgst-gp-button{order:-2;background:var(--sgm-panel)!important;color:var(--sgm-muted)!important;border:1px solid var(--sgm-border)!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions :is(.esgst-gp-button,.esgst-elgb-button)>:not([hidden]):not(.is-hidden):not(.esgst-hidden):not(.hide){width:100%!important;min-width:0!important;max-width:100%!important;height:100%!important;min-height:0!important;margin:0!important;padding:0!important;box-sizing:border-box!important;line-height:1!important;display:flex!important;align-items:center!important;justify-content:center!important;border-radius:7px!important;font-size:0!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions :is(.esgst-gp-button,.esgst-elgb-button) .fa{font-size:23px!important;line-height:1!important;margin:0!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions .esgst-gp-button>*{background:transparent!important;color:inherit!important;border:0!important;box-shadow:none!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-info .esgst-giveaway-panel{grid-column:1/-1!important;grid-row:auto!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-bottom{grid-template-columns:minmax(0,1fr) max-content!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-bottom:not(:has(.sgm-restriction,.sgm-enter-actions>*)){grid-template-columns:minmax(0,1fr)!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions{max-width:min(42vw,160px)!important}
.sgm-mobile.sgm-esgst .sgm-card .sgm-restrictions{max-width:min(42vw,160px)!important}

.sgm-mobile.sgm-esgst .sgm-card .sgm-actions>*:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden){background:var(--sgm-panel)!important;border-color:var(--sgm-border)!important;box-shadow:none!important;text-shadow:none!important;color:var(--sgm-muted)!important}
.sgm-mobile.sgm-esgst :is(.sgm-date,.sgm-creator,.sgm-detail-date,.sgm-detail-creator) .esgst-at{white-space:normal!important;overflow-wrap:anywhere!important;font-size:inherit!important;line-height:inherit!important;color:inherit!important}
 .sgm-mobile.sgm-esgst .sgm-card .esgst-panel-flexbox:not(:has(>:not(.esgst-giveaway-panel))):not(:has(.esgst-giveaway-panel>*)){display:none!important}
/* Native restriction icons also remain compact when another script wraps their text. */
.sgm-mobile :is(.sgm-card .sgm-restriction,.sgm-giveaway-detail .sgm-detail-restriction):is([class*="--group"],[class*="--whitelist"],[class*="--region"],.sgm-detail-group):not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){font-size:0!important;gap:0!important;width:36px!important;min-width:36px!important;padding:4px!important}
.sgm-mobile :is(.sgm-card .sgm-restriction,.sgm-giveaway-detail .sgm-detail-restriction):is([class*="--group"],[class*="--whitelist"],[class*="--region"],.sgm-detail-group) :not(.fa):not(svg):not(path){font-size:0!important}
.sgm-mobile :is(.sgm-card .sgm-restriction,.sgm-giveaway-detail .sgm-detail-restriction) .fa{font-size:21px!important;line-height:1!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns:not(.esgst-giveaway-panel){grid-template-columns:minmax(0,1fr) max-content!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns:not(.esgst-giveaway-panel):not(:has(.sgm-detail-restriction)){grid-template-columns:minmax(0,1fr)!important}
.sgm-mobile.sgm-giveaway-detail .featured__columns>.sgm-detail-restrictions{width:auto!important;max-width:min(42vw,160px)!important}
.sgm-mobile.sgm-giveaway-detail .featured__heading,.sgm-mobile.sgm-giveaway-detail .sgm-detail-actions{box-sizing:border-box!important;margin:0!important;padding:0!important;inset:auto!important}


/* 1.3.9: account giveaway tables, full discussion listings and mobile-safe keys. */
.sgm-mobile .sgm-account-table>.table__heading{display:none!important}
.sgm-mobile .sgm-account-table .sgm-account-card,.sgm-mobile .sgm-discussion-table .sgm-discussion-card{border:1px solid var(--sgm-border)!important;border-radius:10px!important;background:var(--sgm-card)!important;margin:6px 0!important;overflow:hidden!important;box-sizing:border-box!important}
.sgm-mobile .sgm-account-card>.sgm-account-row{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));align-items:center!important;gap:8px!important;padding:10px!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;box-sizing:border-box!important;font-size:var(--sgm-g-text)!important}
.sgm-mobile .sgm-account-row>*{grid-column:1/-1;min-width:0!important;width:auto!important;max-width:100%!important;height:auto!important;position:relative!important;inset:auto!important;margin:0!important;padding:0!important;float:none!important;box-sizing:border-box!important;white-space:normal!important;overflow-wrap:anywhere!important;text-align:left!important}
.sgm-mobile .sgm-account-row>.sgm-at-art{grid-column:1/3;grid-row:1;align-self:start!important}
.sgm-mobile .sgm-account-row>.sgm-at-title{grid-column:3/-1;grid-row:1;align-self:start!important}
.sgm-mobile .sgm-account-row :is(.table_image_thumbnail,.table_image_thumbnail_missing){display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;aspect-ratio:184/69!important;background-size:contain!important;background-repeat:no-repeat!important;background-position:center!important;border-radius:5px!important}
.sgm-mobile .sgm-account-row .table__column__heading{font-size:var(--sgm-g-text)!important;line-height:1.3!important;font-weight:700!important;white-space:normal!important;overflow-wrap:anywhere!important;color:var(--sgm-link)!important}
.sgm-mobile .sgm-account-row>.sgm-at-title p{margin:0 0 3px!important;font-size:clamp(11px,calc(var(--sgm-g-text)*.78),18px)!important;line-height:1.35!important;color:var(--sgm-muted)!important;white-space:normal!important}
.sgm-mobile .sgm-account-row :is(.sgm-at-entries,.sgm-at-date){font-size:clamp(12px,calc(var(--sgm-g-text)*.86),20px)!important;color:var(--sgm-muted)!important;line-height:1.35!important}
.sgm-mobile .sgm-account-row .sgm-at-entries::before{font-family:FontAwesome;content:'\\f0c0';margin-right:5px;color:var(--sgm-link)}
.sgm-mobile .sgm-account-row .sgm-at-entries[data-sgm-numeric="true"]::after{content:' entries';color:var(--sgm-link)}
.sgm-mobile .sgm-account-row>.sgm-at-entries{color:var(--sgm-link)!important}
.sgm-mobile .sgm-account-row .sgm-at-entries a{color:var(--sgm-link)!important}
.sgm-mobile .sgm-account-row>.sgm-at-date::before{content:'Entered ';color:var(--sgm-muted)}
.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-entries{grid-column:1/4;grid-row:2}
.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-keys{grid-column:4/-1;grid-row:2;justify-self:end}
.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-sent{grid-column:1/4;grid-row:3}
.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-received{grid-column:4/-1;grid-row:3}
.sgm-mobile .sgm-account-row.sgm-at-entered>.sgm-at-date{grid-column:1/4;grid-row:2}
.sgm-mobile .sgm-account-row.sgm-at-entered>.sgm-at-entries{grid-column:1/4;grid-row:3}
.sgm-mobile .sgm-account-row.sgm-at-entered>.sgm-at-remove{grid-column:4/-1;grid-row:2/4;justify-self:end}
.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-keys{grid-row:2;grid-column:1/-1}
.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-verified{grid-row:3;grid-column:1/-1;justify-self:center;text-align:center!important}
.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-received{grid-row:4;grid-column:1/4}
.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-not-received{grid-row:4;grid-column:4/-1}
.sgm-mobile .sgm-account-row :is(.sgm-at-keys,.sgm-at-remove,.sgm-at-sent,.sgm-at-received,.sgm-at-not-received,.sgm-at-verified){font-size:clamp(12px,calc(var(--sgm-g-text)*.83),20px)!important;line-height:1.35!important}
.sgm-mobile .sgm-account-row .sgm-at-keys a:not(.table__column__key__redeem):not(.hide):not(.esgst-hidden):not(.is-hidden):not([hidden]){display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;padding:8px!important;min-height:36px!important;max-width:100%!important;box-sizing:border-box!important;background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;border-radius:7px!important;text-decoration:none!important;white-space:normal!important}
.sgm-mobile .sgm-account-row :is(.sgm-at-remove,.sgm-at-keys,.sgm-at-sent,.sgm-at-received,.sgm-at-not-received,.sgm-at-verified) .fa:not(.fa-spin){font-size:clamp(16px,calc(var(--sgm-g-icon)*.65),30px)!important;line-height:1!important;vertical-align:middle!important}
/* Entered: style the actual native remove control, whether a link, div or button. */
html.sgm-mobile .sgm-at-entered .sgm-at-remove{--sgm-remove-bg:#f9e5e5;--sgm-remove-border:#dba7a7;--sgm-remove-ink:#a63a3a}
html.sgm-mobile.sgm-black .sgm-at-entered .sgm-at-remove{--sgm-remove-bg:#382527;--sgm-remove-border:#885052;--sgm-remove-ink:#f3aaaa}
html.sgm-mobile .sgm-at-entered .sgm-at-remove-action:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;min-height:44px!important;height:auto!important;max-width:100%!important;padding:7px 10px!important;box-sizing:border-box!important;border:1px solid var(--sgm-remove-border)!important;border-radius:8px!important;background:var(--sgm-remove-bg)!important;color:var(--sgm-remove-ink)!important;text-shadow:none!important;text-decoration:none!important;box-shadow:none!important;font-size:clamp(12px,calc(var(--sgm-g-text)*.9),20px)!important;font-weight:600!important;line-height:1.3!important;white-space:normal!important;text-align:center!important}
html.sgm-mobile .sgm-at-entered .sgm-at-remove-action :is(a,span,.table__column__secondary-link){color:inherit!important;text-decoration:none!important;border-bottom:0!important;box-shadow:none!important;font-size:inherit!important}
html.sgm-mobile .sgm-at-entered .sgm-at-remove-action .fa:not(.fa-spin){color:inherit!important;margin:0!important;font-size:clamp(16px,calc(var(--sgm-g-icon)*.65),28px)!important;line-height:1!important;flex:none!important}
.sgm-mobile .sgm-account-row.sgm-at-won .sgm-at-keys{display:flex!important;flex-wrap:wrap!important;gap:6px!important;align-items:center!important;padding:8px!important;background:var(--sgm-panel)!important;border-radius:7px!important}
.sgm-mobile .sgm-account-row.sgm-at-won .sgm-at-keys>*{min-width:0!important;max-width:100%!important;overflow-wrap:anywhere!important;white-space:normal!important}
.sgm-mobile .sgm-account-row.sgm-at-won .sgm-at-keys .table__column__key__redeem:not(.is-hidden):not(.hide):not(.esgst-hidden):not([hidden]){flex:1 1 100%!important;order:2!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;width:100%!important;min-height:44px!important;height:auto!important;box-sizing:border-box!important;margin:0!important;padding:8px!important;border-radius:7px!important;background:var(--sgm-enter)!important;color:var(--sgm-enter-ink)!important;text-align:center!important}
.sgm-mobile .sgm-account-row .sgm-at-copy{font-size:12px!important;margin-left:auto!important;padding:4px 8px!important;min-height:34px!important;min-width:34px!important;order:0}
.sgm-mobile .sgm-account-row .sgm-at-verified::after{content:'Verified';margin-left:5px;color:var(--sgm-muted)}
.sgm-mobile .sgm-account-row .sgm-at-verified[data-sgm-has-label="true"]::after{content:none}
.sgm-mobile .sgm-account-row :is(.sgm-at-sent,.sgm-at-verified,.sgm-at-received,.sgm-at-not-received){display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;min-height:32px!important}
.sgm-mobile .sgm-account-row .table__column--gift-feedback{min-width:0!important;text-align:center!important;white-space:normal!important}
.sgm-mobile .sgm-account-row .table__column--gift-feedback>*:not(.is-hidden):not(.hide):not(.esgst-hidden):not([hidden]){white-space:normal!important;max-width:100%!important;color:var(--sgm-muted)!important}
.sgm-mobile .sgm-account-row .sgm-at-received:has(.table__gift-feedback-received:not(.is-hidden):not(.hide):not([hidden])),.sgm-mobile .sgm-account-row .sgm-at-received:has(.icon-green:not(.is-hidden):not(.hide):not([hidden])),.sgm-mobile .sgm-account-row .sgm-at-received :is(.table__gift-feedback-received:not(.is-hidden),.icon-green){color:#18864c!important}
.sgm-mobile .sgm-account-row .sgm-at-not-received:has(.table__gift-feedback-not-received:not(.is-hidden):not(.hide):not([hidden])),.sgm-mobile .sgm-account-row .sgm-at-not-received :is(.table__gift-feedback-not-received:not(.is-hidden),.icon-red){color:#c23d43!important}
.sgm-mobile.sgm-black .sgm-account-row .sgm-at-received :is(.table__gift-feedback-received:not(.is-hidden),.icon-green),.sgm-mobile.sgm-black .sgm-account-row .sgm-at-sent .icon-green,.sgm-mobile.sgm-black .sgm-account-row .sgm-at-verified .icon-green{color:#77e6ac!important}
.sgm-mobile.sgm-black .sgm-account-row .sgm-at-not-received :is(.table__gift-feedback-not-received:not(.is-hidden),.icon-red){color:#ef7777!important}
.sgm-mobile .sgm-account-row :is(.sgm-at-received,.sgm-at-not-received) :is(.table__gift-feedback-received,.table__gift-feedback-not-received):not(.is-hidden):not(.hide):not([hidden]){color:inherit!important}
.sgm-mobile .sgm-account-row .sgm-at-extra::before{content:attr(data-sgm-column) ': ';color:var(--sgm-muted);font-weight:600}
.sgm-mobile .sgm-account-row .sgm-at-extra{font-size:.82em!important}

/* Apply the native feedback state to the whole visible option, including its text. */
.sgm-mobile .sgm-account-row .table__column--gift-feedback{--sgm-feedback-yes:#18864c;--sgm-feedback-no:#c23d43;--sgm-feedback-color:var(--sgm-muted)}
.sgm-mobile.sgm-black .sgm-account-row .table__column--gift-feedback{--sgm-feedback-yes:#77e6ac;--sgm-feedback-no:#ef7777}
.sgm-mobile .sgm-account-row .sgm-at-received.table__column--gift-feedback:has(.table__gift-feedback-received:not(.is-hidden):not(.hide):not(.esgst-hidden):not([hidden])),.sgm-mobile .sgm-account-row .sgm-at-received.table__column--gift-feedback:has(> .icon-green){--sgm-feedback-color:var(--sgm-feedback-yes)}
.sgm-mobile .sgm-account-row .sgm-at-not-received.table__column--gift-feedback:has(.table__gift-feedback-not-received:not(.is-hidden):not(.hide):not(.esgst-hidden):not([hidden])),.sgm-mobile .sgm-account-row .sgm-at-not-received.table__column--gift-feedback:has(> .icon-red){--sgm-feedback-color:var(--sgm-feedback-no)}
/* Static feedback markup (older/native read-only rows) may only have a coloured icon. */
.sgm-mobile .sgm-account-row .sgm-at-received.table__column--gift-feedback:not(:has(.table__gift-feedback-received,.table__gift-feedback-not-received)):has(.icon-green){--sgm-feedback-color:var(--sgm-feedback-yes)}
.sgm-mobile .sgm-account-row .sgm-at-not-received.table__column--gift-feedback:not(:has(.table__gift-feedback-received,.table__gift-feedback-not-received)):has(.icon-red){--sgm-feedback-color:var(--sgm-feedback-no)}
.sgm-mobile .sgm-account-row .table__column--gift-feedback,.sgm-mobile .sgm-account-row .table__column--gift-feedback>*:not(.is-hidden):not(.hide):not(.esgst-hidden):not([hidden]),.sgm-mobile .sgm-account-row .table__column--gift-feedback :is(.fa,.table__column__secondary-link):not(.is-hidden):not(.hide):not([hidden]){color:var(--sgm-feedback-color)!important}
/* Native key dialogs: retain the original form, links and close controls. */
.sgm-mobile :is(.popup--keys,.popup:has(.popup__keys__list),.popup:has(.popup__keys__heading)){position:fixed!important;top:50%!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;width:min(560px,calc(100vw - 20px))!important;max-width:calc(100vw - 20px)!important;min-width:0!important;max-height:calc(100dvh - 24px)!important;height:auto!important;margin:0!important;box-sizing:border-box!important;overflow:auto!important;overscroll-behavior:contain}
.sgm-mobile :is(.popup__keys__list,.popup__keys__heading){width:auto!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;white-space:normal!important;overflow-wrap:anywhere!important}
.sgm-mobile .popup__keys__list *{max-width:100%!important;min-width:0!important;box-sizing:border-box!important;white-space:normal!important;overflow-wrap:anywhere!important}
.sgm-mobile .popup__keys__list{overflow-x:auto!important}
.sgm-mobile.sgm-black :is(.popup--keys,.popup:has(.popup__keys__list),.popup:has(.popup__keys__heading)){background:var(--sgm-card)!important;color:var(--sgm-ink)!important;border-color:var(--sgm-border)!important;text-shadow:none!important}

/* Dedicated discussion cards use the same user settings as the homepage sections. */
.sgm-mobile .sgm-discussion-table{--sgm-thread-text:var(--sgm-d-text);--sgm-thread-icon:var(--sgm-d-icon)}
.sgm-mobile.sgm-deals .sgm-discussion-table,.sgm-mobile .sgm-deal-widget .sgm-discussion-table{--sgm-thread-text:var(--sgm-deal-text);--sgm-thread-icon:var(--sgm-deal-icon)}
.sgm-mobile .sgm-discussion-table .sgm-thread-row{display:grid!important;grid-template-columns:minmax(30px,min(15%,calc(var(--sgm-thread-icon) + 10px))) minmax(0,1fr);grid-template-rows:auto auto auto;align-items:start!important;gap:5px 8px!important;padding:10px!important;font-size:var(--sgm-thread-text)!important}
.sgm-mobile .sgm-thread-row>.sgm-thread-avatar{grid-column:1;grid-row:1;align-self:start!important}
.sgm-mobile .sgm-thread-row>.sgm-thread-title{grid-column:2;grid-row:1}
.sgm-mobile .sgm-thread-row>.sgm-thread-count{grid-column:2;grid-row:2;text-align:left!important;align-self:start!important}
.sgm-mobile .sgm-thread-row>.sgm-thread-count::before{content:'\\f075';font-family:FontAwesome;color:var(--sgm-link);font-size:calc(var(--sgm-thread-icon)*.72)!important;margin-right:5px}
.sgm-mobile .sgm-thread-row>.sgm-thread-count[data-sgm-numeric="true"]::after{content:' comments';color:var(--sgm-link)}
.sgm-mobile .sgm-thread-row>.table__column--last-comment{grid-column:1/-1;grid-row:3;display:flex!important;justify-content:space-between!important;align-items:center!important;gap:6px!important;flex-wrap:nowrap!important;padding:8px 0 0!important;border-top:1px solid var(--sgm-border)!important;text-align:left!important}
.sgm-mobile .sgm-thread-row>.table__column--last-comment>*{position:static!important;float:none!important;min-width:0!important;max-width:100%!important;height:auto!important;margin:0!important;padding:0!important;box-sizing:border-box!important;white-space:normal!important}
.sgm-mobile .sgm-thread-row>.table__column--last-comment>*:first-child{flex:1 1 0!important;text-align:left!important}
.sgm-mobile .sgm-thread-row>.table__column--last-comment p{display:flex!important;align-items:center!important;flex-wrap:wrap!important;justify-content:flex-start!important;gap:4px!important;text-align:left!important;font-size:calc(var(--sgm-thread-text)*.82)!important}
.sgm-mobile .sgm-thread-row .table__last-comment-icon{position:static!important;float:none!important;margin:0 0 0 auto!important;flex:none!important;min-width:max(30px,calc(var(--sgm-thread-icon) + 10px))!important;min-height:max(30px,calc(var(--sgm-thread-icon) + 10px))!important;background:var(--sgm-panel)!important;border-radius:7px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}
.sgm-mobile .sgm-thread-row :is(.table__column__heading,.homepage_table_column_heading,h3){font-size:var(--sgm-thread-text)!important;color:var(--sgm-link)!important;line-height:1.35!important;font-weight:700!important;white-space:normal!important;overflow-wrap:anywhere!important}
.sgm-mobile .sgm-thread-row .fa:not(.fa-spin){font-size:var(--sgm-thread-icon)!important;line-height:1!important}
.sgm-mobile .sgm-thread-row>.sgm-thread-title p{font-size:calc(var(--sgm-thread-text)*.82)!important;line-height:1.4!important;margin:2px 0!important}
.sgm-mobile .sgm-thread-row>.sgm-thread-avatar :is(a,div,img)[class*="avatar"],.sgm-mobile .sgm-thread-row>.table__column--last-comment :is(a,div,img)[class*="avatar"]{width:calc(var(--sgm-thread-icon) + 10px)!important;height:calc(var(--sgm-thread-icon) + 10px)!important;max-width:100%!important;min-width:0!important;min-height:0!important;box-sizing:border-box!important;background-size:cover!important;background-position:center!important;border-radius:5px!important}
.sgm-mobile .sgm-discussion-widget .homepage_table_column_heading,.sgm-mobile .sgm-discussion-widget .table__row-inner-wrap p{font-size:var(--sgm-d-text)!important;line-height:1.4!important}
.sgm-mobile .sgm-deal-widget .homepage_table_column_heading,.sgm-mobile .sgm-deal-widget .table__row-inner-wrap p{font-size:var(--sgm-deal-text)!important;line-height:1.4!important}
.sgm-mobile :is(.sgm-discussion-widget,.sgm-deal-widget) .table__row-inner-wrap{height:auto!important;min-height:0!important}

/* New Discussion: icon and text share a baseline/center, and the control grows with both. */
.sgm-mobile .sgm-new-discussion{--sgm-new-text:var(--sgm-d-text);--sgm-new-icon:var(--sgm-d-icon);display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;min-height:max(44px,calc(var(--sgm-new-icon) + 16px),calc(var(--sgm-new-text)*1.4 + 16px))!important;height:auto!important;line-height:1.4!important;font-size:var(--sgm-new-text)!important;padding:8px!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;white-space:normal!important;text-align:center!important;border-radius:7px!important}
.sgm-mobile.sgm-deals .sgm-new-discussion{--sgm-new-text:var(--sgm-deal-text);--sgm-new-icon:var(--sgm-deal-icon)}
.sgm-mobile .sgm-new-discussion .fa{position:static!important;float:none!important;flex:none!important;margin:0!important;font-size:var(--sgm-new-icon)!important;line-height:1!important;vertical-align:middle!important}


/* 1.3.9: account status row positioning, title sizing and message settings. */
html.sgm-mobile .sgm-account-card>.sgm-account-row{grid-template-columns:repeat(6,minmax(0,1fr))!important;grid-template-rows:auto!important;grid-auto-rows:auto!important;gap:8px!important;align-content:start!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row>.sgm-at-art{grid-column:1/3!important;grid-row:1!important;align-self:start!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row>.sgm-at-title{grid-column:3/-1!important;grid-row:1!important;align-self:start!important}
html.sgm-mobile .sgm-account-row>.sgm-at-title .table__column__heading{font-size:calc(var(--sgm-g-text)*1.15)!important;line-height:1.3!important;display:inline!important;color:var(--sgm-link)!important}
html.sgm-mobile .sgm-account-row>.sgm-at-title p:first-child{margin:0 0 4px!important;line-height:1.3!important}
html.sgm-mobile .sgm-account-row>.sgm-at-art :is(.table_image_thumbnail,.table_image_thumbnail_missing){margin:0!important;aspect-ratio:184/69!important;max-width:100%!important;border-radius:6px!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-created>.sgm-at-entries{grid-column:1/4!important;grid-row:2!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-created>.sgm-at-keys{grid-column:4/-1!important;grid-row:2!important;justify-self:end!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-created>.sgm-at-sent{grid-column:1/4!important;grid-row:3!important;justify-content:flex-start!important;text-align:left!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-created>.sgm-at-received{grid-column:4/-1!important;grid-row:3!important;justify-content:flex-end!important;text-align:right!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-entered>.sgm-at-date{grid-column:1/4!important;grid-row:2!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-entered>.sgm-at-entries{grid-column:1/4!important;grid-row:3!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-entered>.sgm-at-remove{grid-column:4/-1!important;grid-row:2/4!important;justify-self:end!important}
html.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-entries{padding:7px 0!important;font-size:var(--sgm-g-text)!important}
html.sgm-mobile .sgm-account-row.sgm-at-created .sgm-at-view-key:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]),html.sgm-mobile .sgm-account-row.sgm-at-created .sgm-at-sent a:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;min-height:42px!important;box-sizing:border-box!important;border:1px solid var(--sgm-border)!important;border-radius:7px!important;background:var(--sgm-panel)!important;padding:7px 9px!important;color:var(--sgm-link)!important;text-align:center!important;white-space:normal!important;text-decoration:none!important}
html.sgm-mobile .sgm-account-row .sgm-at-view-key::after{content:' keys'}
html.sgm-mobile .sgm-account-row .sgm-at-view-key[data-sgm-full-label="true"]::after{content:none}
html.sgm-mobile .sgm-account-row.sgm-at-created .sgm-at-sent :is(.icon-green,.fa-check-circle),html.sgm-mobile .sgm-account-row.sgm-at-created .sgm-at-received :is(.icon-green,.fa-check-circle){color:#18864c!important}
html.sgm-mobile.sgm-black .sgm-account-row.sgm-at-created .sgm-at-sent :is(.icon-green,.fa-check-circle),html.sgm-mobile.sgm-black .sgm-account-row.sgm-at-created .sgm-at-received :is(.icon-green,.fa-check-circle){color:#77e6ac!important}
html.sgm-mobile .sgm-account-row.sgm-at-created :is(.sgm-at-sent,.sgm-at-received) :is(.icon-red,.fa-times-circle){color:#c23d43!important}
html.sgm-mobile.sgm-black .sgm-account-row.sgm-at-created :is(.sgm-at-sent,.sgm-at-received) :is(.icon-red,.fa-times-circle){color:#ef7777!important}
html.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-empty{color:var(--sgm-muted)!important;min-height:36px!important;display:flex!important;align-items:center!important;gap:5px!important}
html.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-keys.sgm-at-empty::before{content:'Keys'}
html.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-sent.sgm-at-empty::before{content:'Sent'}
html.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-received.sgm-at-empty::before{content:'Feedback'}
html.sgm-mobile .sgm-account-row.sgm-at-created>.sgm-at-received{color:var(--sgm-muted)!important}

/* Won — full-width native redeem, independent verification, equal feedback columns. */
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-won>.sgm-at-keys{grid-column:1/-1!important;grid-row:2!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-won>.sgm-at-verified{grid-column:1/-1!important;grid-row:3!important;justify-self:stretch!important;justify-content:center!important;align-items:center!important;text-align:center!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-won>.sgm-at-received{grid-column:1/4!important;grid-row:4!important}
html.sgm-mobile .sgm-account-card>.sgm-account-row.sgm-at-won>.sgm-at-not-received{grid-column:4/-1!important;grid-row:4!important}
html.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-keys{display:flex!important;flex-wrap:wrap!important;gap:8px!important;align-items:center!important;justify-content:center!important;background:var(--sgm-panel)!important;padding:8px!important;min-width:0!important;overflow-wrap:anywhere!important}
html.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-keys>div:has(.table__column__key__redeem){display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;gap:8px!important;width:100%!important;min-width:0!important}
html.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-keys .table__column__key__redeem:not(.hide):not(.is-hidden):not(.esgst-hidden):not([hidden]){flex:1 0 100%!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;width:100%!important;min-height:44px!important;height:auto!important;padding:8px!important;margin:0!important;box-sizing:border-box!important;font-weight:650!important;font-size:var(--sgm-g-text)!important;background:var(--sgm-enter)!important;color:var(--sgm-enter-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:7px!important;box-shadow:none!important;text-shadow:none!important}
html.sgm-mobile .sgm-account-row.sgm-at-won :is(.sgm-at-verified,.sgm-at-received,.sgm-at-not-received){min-height:38px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;text-align:center!important}
html.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-verified{border-bottom:1px solid var(--sgm-border)!important;padding-bottom:7px!important}
html.sgm-mobile .sgm-account-row.sgm-at-won>.sgm-at-verified:has(.icon-green)::after{color:#18864c!important}
html.sgm-mobile.sgm-black .sgm-account-row.sgm-at-won>.sgm-at-verified:has(.icon-green)::after{color:#77e6ac!important}
html.sgm-mobile .sgm-account-row.sgm-at-won .table__column--gift-feedback>*:not(.is-hidden):not(.hide):not(.esgst-hidden):not([hidden]){display:inline-flex!important;align-items:center!important;justify-content:center!important;flex-wrap:wrap!important;gap:5px!important;color:var(--sgm-feedback-color)!important;text-align:center!important}
html.sgm-mobile .sgm-account-row.sgm-at-won .table__column--gift-feedback :is(.fa,.table__column__secondary-link):not(.is-hidden):not(.hide):not([hidden]){color:var(--sgm-feedback-color)!important}
/* Preserve full native warning wording, not a shortened replacement. */
html.sgm-mobile.sgm-won-page .notification--warning{font-size:max(15px,var(--sgm-g-text))!important;line-height:1.5!important;padding:12px!important;margin:6px 0!important;max-width:100%!important;box-sizing:border-box!important;border-radius:8px!important;white-space:normal!important;overflow-wrap:anywhere!important}
html.sgm-mobile.sgm-won-page .notification--warning :is(p,span,a){font-size:inherit!important;line-height:inherit!important}
html.sgm-mobile.sgm-black.sgm-won-page .notification--warning{background:#302c1c!important;color:#e5d7a1!important;border:1px solid #62542c!important;text-shadow:none!important}
html.sgm-mobile.sgm-black.sgm-won-page .notification--warning a{color:#e5d7a1!important}

/* Same scoped variables for dedicated and homepage discussion/deal headings. */
html.sgm-mobile .sgm-thread-row,html.sgm-mobile .sgm-discussion-widget .table__row-inner-wrap{--sgm-thread-text:var(--sgm-d-text);--sgm-thread-icon:var(--sgm-d-icon)}
html.sgm-mobile.sgm-deals .sgm-thread-row,html.sgm-mobile .sgm-thread-row.sgm-thread-deals,html.sgm-mobile .sgm-deal-widget .table__row-inner-wrap{--sgm-thread-text:var(--sgm-deal-text);--sgm-thread-icon:var(--sgm-deal-icon)}
html.sgm-mobile .sgm-discussion-table .sgm-thread-row{display:grid!important;grid-template-columns:minmax(30px,min(15%,calc(var(--sgm-thread-icon) + 10px))) minmax(0,1fr)!important;grid-template-rows:auto auto auto!important;align-items:start!important;gap:5px 8px!important;padding:10px!important}
html.sgm-mobile .sgm-thread-row>.sgm-thread-avatar{grid-column:1!important;grid-row:1!important}
html.sgm-mobile .sgm-thread-row>.sgm-thread-title{grid-column:2!important;grid-row:1!important}
html.sgm-mobile .sgm-thread-row>.sgm-thread-count{grid-column:2!important;grid-row:2!important;text-align:left!important}
html.sgm-mobile .sgm-thread-row>.table__column--last-comment{grid-column:1/-1!important;grid-row:3!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;text-align:left!important;min-height:0!important;padding:7px 0 0!important}
html.sgm-mobile .sgm-thread-row>.table__column--last-comment>.table__column--width-fill{flex:1 1 0!important;min-width:0!important;text-align:left!important}
html.sgm-mobile .sgm-thread-row>.table__column--last-comment p{margin:2px 0!important;padding:0!important;justify-content:flex-start!important;text-align:left!important}
html.sgm-mobile .sgm-thread-row :is(.table__column__heading,.homepage_table_column_heading,h3),html.sgm-mobile :is(.sgm-deal-widget,.sgm-discussion-widget) .table__row-inner-wrap :is(.table__column__heading,.homepage_table_column_heading,h3){font-size:var(--sgm-thread-text)!important;line-height:1.35!important}
html.sgm-mobile .sgm-thread-row .fa:not(.fa-spin),html.sgm-mobile :is(.sgm-deal-widget,.sgm-discussion-widget) .table__row-inner-wrap .fa:not(.fa-spin){font-size:var(--sgm-thread-icon)!important;line-height:1!important}
html.sgm-mobile .sgm-thread-row :is(.sgm-thread-count,.sgm-thread-title p,.table__column--last-comment p){font-size:calc(var(--sgm-thread-text)*.82)!important;line-height:1.4!important}
html.sgm-mobile .sgm-thread-row .table__last-comment-icon,html.sgm-mobile :is(.sgm-deal-widget,.sgm-discussion-widget) .table__last-comment-icon{min-width:max(30px,calc(var(--sgm-thread-icon) + 10px))!important;min-height:max(30px,calc(var(--sgm-thread-icon) + 10px))!important;height:auto!important;box-sizing:border-box!important}
html.sgm-mobile .sgm-thread-row .table__column--last-comment .table__last-comment-icon{margin:0 0 0 auto!important}

/* Messages have independent, live settings and matching quote/reply typography. */
html.sgm-mobile.sgm-messages :is(.comment__summary,.comment__description,.comment__display-state,.comment__description.markdown,.comment__description.markdown--resize-body,.comment__description :is(p,li,blockquote),.comment__author,.comment__username){font-size:var(--sgm-m-text)!important;line-height:1.5!important}
html.sgm-mobile.sgm-messages .comment__description p{margin:5px 0!important}
html.sgm-mobile.sgm-messages .comment__username a{font-size:inherit!important;color:var(--sgm-link)!important}
html.sgm-mobile.sgm-messages .comment__summary{flex:1 1 0!important;min-width:0!important;padding:8px!important;border-radius:7px!important;background:var(--sgm-card)!important}
html.sgm-mobile.sgm-messages :is(.comment__parent,.comment__child){gap:8px!important;align-items:flex-start!important}
html.sgm-mobile.sgm-messages :is(.comment__parent,.comment__child)>.global__image-outer-wrap{width:calc(var(--sgm-m-icon) + 12px)!important;height:calc(var(--sgm-m-icon) + 12px)!important;min-width:0!important;max-width:100%!important;flex:0 0 calc(var(--sgm-m-icon) + 12px)!important;box-sizing:border-box!important;border-radius:6px!important}
html.sgm-mobile.sgm-messages :is(.comment__parent,.comment__child)>.global__image-outer-wrap .global__image-inner-wrap{width:100%!important;height:100%!important;background-size:cover!important;background-position:center!important}
html.sgm-mobile.sgm-messages :is(.comment__author,.comment__actions) .fa:not(.fa-spin){font-size:var(--sgm-m-icon)!important;line-height:1!important}
html.sgm-mobile.sgm-messages .comment__actions{align-items:center!important;gap:8px!important;padding:4px 0 0!important;font-size:calc(var(--sgm-m-text)*.82)!important;line-height:1.4!important;color:var(--sgm-muted)!important}
html.sgm-mobile.sgm-messages .comment__actions :is(a,div,span){font-size:inherit!important;line-height:inherit!important;min-height:0!important;margin:0!important}
html.sgm-mobile.sgm-messages .sgm-message-context{background:var(--sgm-panel)!important;color:var(--sgm-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:7px!important;padding:9px!important;margin:8px 0!important;font-size:var(--sgm-m-text)!important;line-height:1.45!important;box-sizing:border-box!important;overflow-wrap:anywhere!important}
html.sgm-mobile.sgm-messages .sgm-message-context :is(a,p,div,span){font-size:inherit!important;line-height:inherit!important;color:inherit!important}
html.sgm-mobile.sgm-black.sgm-messages .sgm-message-mark-read{background:var(--sgm-enter)!important;background-image:none!important;border:1px solid var(--sgm-enter-ink)!important;color:var(--sgm-enter-ink)!important;border-radius:8px!important;text-shadow:none!important;box-shadow:none!important}
html.sgm-mobile.sgm-messages .sgm-message-context a{color:var(--sgm-link)!important;font-weight:650!important}
.sgm-mobile .sgm-message-preview-context{background:var(--sgm-panel);border:1px solid var(--sgm-border);padding:8px;border-radius:7px;font-size:var(--sgm-m-text);line-height:1.45;color:var(--sgm-ink)}
.sgm-mobile .sgm-message-preview-context strong,.sgm-mobile .sgm-message-preview-body strong{color:var(--sgm-link)}
.sgm-mobile .sgm-message-preview-row{display:flex;align-items:flex-start;gap:8px}
.sgm-mobile .sgm-message-preview-avatar{display:grid;place-items:center;flex:0 0 calc(var(--sgm-m-icon) + 12px);height:calc(var(--sgm-m-icon) + 12px);background:var(--sgm-panel);border-radius:6px;color:var(--sgm-muted)}
.sgm-mobile .sgm-message-preview-avatar .fa{font-size:var(--sgm-m-icon)!important}
.sgm-mobile .sgm-message-preview-body{flex:1;min-width:0;font-size:var(--sgm-m-text);line-height:1.5}
.sgm-mobile .sgm-message-preview-body small{display:block;color:var(--sgm-muted);font-size:.82em;margin-top:3px}

/* Flatten the native header for flex ordering; keep original nodes and listeners. */
.sgm-mobile .lightbox .lightbox-header{display:contents!important}
.sgm-mobile .lightbox .lightbox-header-description{order:0!important;flex:0 0 auto!important;text-align:left!important;align-items:flex-start!important;width:100%!important;box-sizing:border-box!important;padding:5px 8px!important}
.sgm-mobile .lightbox .lightbox-header-description-name,.sgm-mobile .lightbox .lightbox-header-description-count{text-align:left!important;align-self:flex-start!important}
.sgm-mobile .lightbox .lightbox-content{order:1!important}
.sgm-mobile .lightbox .lightbox-header-icons{order:2!important;flex:0 0 auto!important;width:100%!important;justify-content:space-around!important;box-sizing:border-box!important;border-top:1px solid #333!important;padding:3px 0!important}
.sgm-mobile .lightbox .lightbox-header-icon{width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;font-size:31px!important}
.sgm-mobile .lightbox .lightbox-header-icon .fa{font-size:inherit!important}
.sgm-mobile .lightbox .lightbox-footer-outer,.sgm-mobile .lightbox .lightbox-footer-inner{order:3!important}


/* 1.3.10: ESGST settings use a touch-friendly single-column layout. */
html.sgm-mobile:not(.sgm-esgst) .sgm-esgst-back{display:none!important}
html.sgm-mobile.sgm-esgst .esgst-popup-layer:has(.esgst-settings-menu){padding:8px!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-esgst .esgst-popup:has(.esgst-settings-menu){width:min(100%,720px)!important;max-width:100%!important;min-width:0!important;max-height:calc(100dvh - 16px)!important;padding:12px!important;box-sizing:border-box!important;overflow:auto!important;overscroll-behavior:contain;background:var(--sgm-card)!important;color:var(--sgm-ink)!important;text-shadow:none!important;border:1px solid var(--sgm-border)!important;border-radius:12px!important;scroll-padding-bottom:50px}
html.sgm-mobile.sgm-esgst .esgst-popup:has(.esgst-settings-menu) > :is(.esgst-popup-description,.esgst-popup-scrollable){flex:0 0 auto!important;min-width:0!important;max-width:100%!important;max-height:none!important;overflow:visible!important}
html.sgm-mobile.sgm-esgst:has(.esgst-popup-layer:not(.esgst-hidden):not(.is-hidden):not([hidden]) .esgst-settings-menu) #sgm-bar{z-index:900!important}
html.sgm-mobile.sgm-esgst:has(.esgst-popup-layer:not(.esgst-hidden):not(.is-hidden):not([hidden]) .esgst-settings-menu) #steamgifts-ownership-launcher{visibility:hidden!important}
html.sgm-mobile.sgm-esgst .esgst-popup:has(.esgst-settings-menu) > .esgst-popup-actions{position:sticky!important;bottom:-12px!important;flex:0 0 auto!important;display:flex!important;justify-content:flex-end!important;padding:8px 0!important;margin:8px 0 0!important;background:var(--sgm-card)!important;border-top:1px solid var(--sgm-border)!important;z-index:2}
html.sgm-mobile.sgm-esgst .esgst-popup:has(.esgst-settings-menu) .esgst-popup-close{display:inline-flex!important;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border:1px solid var(--sgm-border)!important;border-radius:8px;background:var(--sgm-panel)!important;color:var(--sgm-link)!important;box-shadow:none!important;font-weight:600}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls{min-width:0!important;max-width:100%!important;color:var(--sgm-ink)!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .page__heading{display:flex!important;flex-wrap:wrap!important;gap:6px!important;padding:0!important;margin:0 0 8px!important;max-width:100%!important;min-width:0!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .page__heading > .page__heading__breadcrumbs{flex:1 0 100%!important;min-width:0!important;box-sizing:border-box!important;font-size:17px!important;color:var(--sgm-link)!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .page__heading > :is(.esgst-button,.esgst-button-container,.page__heading__button){flex:0 1 auto!important;min-width:0!important;margin:0!important;max-width:100%!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .page__heading > :is(.esgst-button,.esgst-button-container):has(.form__submit-button),html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .page__heading > .form__submit-button{flex:1 0 100%!important;width:100%!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .page__heading .page__heading__button:not(.is-hidden):not(.esgst-hidden):not([hidden]){box-sizing:border-box!important;min-height:42px!important;min-width:42px!important;max-width:100%!important;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:7px!important;margin:0!important;border-radius:7px!important;background:var(--sgm-panel)!important;color:var(--sgm-link)!important;border:1px solid var(--sgm-border)!important;text-shadow:none!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .esgst-button-group{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;margin:8px 0!important;min-width:0!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .esgst-button-group > *{margin:0!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .esgst-button-group :is(.form__submit-button,.form__saving-button){width:100%!important;min-height:42px!important;height:auto!important;padding:8px 4px!important;box-sizing:border-box!important;white-space:normal!important;font-size:13px!important;line-height:1.3!important;border-radius:7px!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .esgst-button-group .form__submit-button{background:var(--sgm-panel)!important;color:var(--sgm-link)!important;border:1px solid var(--sgm-border)!important;box-shadow:none!important;text-shadow:none!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .page__heading .form__submit-button{min-height:44px!important;height:auto!important;padding:8px 12px!important;font-size:15px!important;border-radius:7px!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .sidebar__search-container{margin:8px 0!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-controls > .sidebar__search-container .sidebar__search-input{font-size:15px!important}
html.sgm-mobile.sgm-esgst .esgst-menu-split.sgm-esgst-settings-split{display:block!important;max-width:100%!important;min-width:0!important;overflow:visible!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split > :is(.esgst-settings-menu,.esgst-settings-menu-feature){display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;max-height:none!important;min-height:0!important;position:static!important;overflow:visible!important;box-sizing:border-box!important;margin:0!important;padding:8px!important;border:1px solid var(--sgm-border)!important;border-radius:8px!important;background:var(--sgm-card)!important;color:var(--sgm-ink)!important;overflow-wrap:anywhere!important;font-size:15px!important;line-height:1.45!important;text-shadow:none!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split:not([data-sgm-esgst-detail]) > :is(.esgst-settings-menu-feature,.sgm-esgst-back),html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split[data-sgm-esgst-detail] > .esgst-settings-menu{display:none!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split > .sgm-esgst-back{display:block!important;width:100%!important;min-height:42px!important;margin:0 0 8px!important;text-align:left!important;scroll-margin-top:72px}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split .esgst-sm-feature-name{display:inline-flex!important;align-items:center;flex-wrap:wrap;gap:5px;max-width:100%!important;min-width:0!important;vertical-align:middle}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split .esgst-settings-feature{font-size:15px!important;line-height:1.45!important;display:inline-block!important;padding:5px 0!important;min-width:0!important;max-width:100%!important;white-space:normal!important;overflow-wrap:anywhere!important;color:var(--sgm-link)!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split .esgst-form-row-indent{padding-left:8px!important;margin-left:3px!important;border-color:var(--sgm-border)!important;box-shadow:none!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split :is(.form__row,.form__row__heading,.form__row__description,.form__row__indent,.form__row__content){max-width:100%!important;min-width:0!important;box-sizing:border-box!important;white-space:normal!important;overflow-wrap:anywhere!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split .esgst-settings-menu-feature :is(input:not([type=checkbox]):not([type=radio]),select,textarea,img,table){max-width:100%!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split .esgst-settings-menu-feature a{color:var(--sgm-link)!important}
html.sgm-mobile.sgm-esgst .sgm-esgst-settings-split .esgst-settings-menu-feature .form__row__description{color:var(--sgm-muted)!important}


/* 1.3.11: controls in normal document flow, outside the native ad sidebar. */
html.sgm-mobile .sgm-page-layout > .sgm-sidebar-controls{display:flex!important;flex-direction:column!important;gap:4px!important;flex:0 0 auto!important;position:static!important;inset:auto!important;float:none!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important;box-sizing:border-box!important}
html.sgm-mobile .sgm-sidebar-controls.sgm-sidebar-collapsed .sgm-sidebar-section{display:none!important}
html.sgm-mobile .sgm-sidebar-controls :is(.sidebar__heading,.sidebar__navigation){position:static!important;float:none!important;width:100%!important;height:auto!important;margin:0!important;box-sizing:border-box!important}
html.sgm-mobile .sgm-sidebar-controls :is(.sidebar__navigation__item__link,.sidebar__navigation__item__name,.sidebar__navigation__item__value,.sidebar__heading){font-size:16px!important;line-height:1.4!important}
html.sgm-mobile .sgm-setting .sgm-addon-link{flex:1 1 100%;color:var(--sgm-link)!important;font-size:13px;font-weight:600;line-height:1.5;text-decoration:underline;overflow-wrap:anywhere}
html.sgm-mobile.sgm-black.sgm-esgst .esgst-gc-panel .esgst-gc-genres{background:var(--sgm-panel)!important;color:var(--sgm-link)!important;border-color:var(--sgm-border)!important;text-shadow:none!important;box-shadow:none!important}
html.sgm-mobile.sgm-black.sgm-esgst .esgst-gc-panel .esgst-gc-genres :is(a,span){background-color:transparent!important;color:var(--sgm-link)!important;text-shadow:none!important}

/* 1.3.14 — notification header, responsive ESGST dialogs and entrants. */
html.sgm-mobile #sgm-bar{--sgm-header-button:clamp(34px,10.6vw,46px);gap:clamp(3px,1vw,7px)!important}
html.sgm-mobile #sgm-bar>button:first-child,
html.sgm-mobile #sgm-bar :is(#sgm-messages-button,#sgm-settings-button,#sgm-theme-button,#sgm-mode-toggle){width:var(--sgm-header-button)!important;min-width:var(--sgm-header-button)!important;height:var(--sgm-header-button)!important;min-height:var(--sgm-header-button)!important;flex:0 0 var(--sgm-header-button)!important;padding:4px!important;display:grid!important;place-items:center;box-sizing:border-box;font-size:clamp(19px,5.7vw,25px)!important}
html.sgm-mobile #sgm-bar #sgm-messages-button{position:relative;text-decoration:none;background:#ffffff18;color:#fff;border:1px solid #ffffff30;border-radius:8px}
html.sgm-mobile #sgm-bar .sgm-message-badge{position:absolute;top:-3px;right:-3px;min-width:17px;height:17px;padding:0 3px;box-sizing:border-box;border-radius:12px;background:#d83d46;color:white;font:700 10px/17px system-ui,sans-serif;text-align:center;pointer-events:none}
html.sgm-mobile #sgm-bar .sgm-message-badge[hidden]{display:none!important}
html.sgm-mobile #sgm-bar .sgm-brand{font-size:clamp(13px,4.3vw,19px)!important}
html.sgm-mobile #sgm-account .sgm-account-points{font-size:clamp(12px,3.8vw,16px)!important;font-weight:750;color:#a6e797}
html.sgm-mobile #sgm-account .sgm-account-level{font-weight:400}
html.sgm-mobile :is(.sgm-card .sgm-points,.sgm-detail-points){font-weight:650!important;color:var(--sgm-ink)!important}

/* Layer sizes are relative to the available viewport, not ESGST's default
   50px/25px desktop margins. Keep the results scroll area functional. */
html.sgm-mobile.sgm-esgst .esgst-popup-layer{padding:8px!important;box-sizing:border-box!important;align-items:center!important;justify-content:center!important}
html.sgm-mobile.sgm-esgst .esgst-popup-layer>.esgst-popup{width:min(100%,720px)!important;max-width:100%!important;min-width:0!important;max-height:calc(100dvh - 16px)!important;padding:12px!important;box-sizing:border-box!important;background:var(--sgm-card)!important;color:var(--sgm-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:12px!important;text-shadow:none!important;overflow:auto!important;overscroll-behavior:contain}
html.sgm-mobile.sgm-esgst .esgst-popup>:is(.esgst-popup-heading,.esgst-popup-description,.esgst-popup-actions){flex-shrink:0!important;min-width:0!important;max-width:100%!important}
html.sgm-mobile.sgm-esgst .esgst-popup>.esgst-popup-scrollable{min-height:0!important;min-width:0!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain}
html.sgm-mobile.sgm-esgst .esgst-popup-scrollable>.esgst-text-left{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box}
html.sgm-mobile.sgm-esgst:has(.esgst-popup-layer:not(.esgst-hidden):not(.is-hidden):not([hidden])) #sgm-bar{z-index:900!important}
html.sgm-mobile.sgm-esgst:has(.esgst-popup-layer:not(.esgst-hidden):not(.is-hidden):not([hidden])) #steamgifts-ownership-launcher{visibility:hidden!important}
html.sgm-mobile.sgm-esgst .esgst-popup .esgst-popup-actions{display:flex!important;flex-wrap:wrap!important;gap:8px!important;justify-content:center!important;align-items:center!important;margin-top:8px!important;padding-top:8px!important;border-top:1px solid var(--sgm-border)!important}
html.sgm-mobile.sgm-esgst :is(.esgst-popup-actions,.esgst-popup) :is(a,button).esgst-popup-close:not(.esgst-hidden):not(.is-hidden):not(.hide):not([hidden]),
html.sgm-mobile.sgm-esgst .esgst-popup-actions>a:not(.esgst-hidden):not(.is-hidden):not(.hide):not([hidden]),
html.sgm-mobile :is(.popup,.popup__heading) :is(.b-close,.popup__close):not(.hide):not(.is-hidden):not([hidden]){display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:44px!important;min-width:64px!important;max-width:100%!important;margin:0!important;padding:8px 14px!important;box-sizing:border-box!important;background:var(--sgm-panel)!important;color:var(--sgm-link)!important;border:1px solid var(--sgm-border)!important;border-radius:8px!important;box-shadow:none!important;text-shadow:none!important;text-decoration:none!important;font-weight:650!important;font-size:14px!important;line-height:1.3!important;cursor:pointer}
html.sgm-mobile.sgm-esgst .esgst-popup-actions>.esgst-popup-close{color:var(--sgm-ink)!important}
/* ESGST toggle options are native popouts appended to body. Center the
   options when narrow instead of relying on its desktop anchor offsets. */
html.sgm-mobile.sgm-esgst .esgst-popout:has(>.esgst-toggle-switch-container){position:fixed!important;left:50%!important;right:auto!important;top:max(60px,10dvh)!important;bottom:auto!important;transform:translateX(-50%)!important;width:min(480px,calc(100% - 24px))!important;max-width:calc(100% - 24px)!important;min-width:0!important;height:auto!important;max-height:calc(90dvh - 64px)!important;padding:12px!important;box-sizing:border-box!important;background:var(--sgm-panel)!important;color:var(--sgm-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:10px!important;overflow:auto!important;text-shadow:none!important}
html.sgm-mobile.sgm-esgst .esgst-popout .esgst-toggle-switch-container{display:flex;align-items:center;gap:8px;min-width:0;max-width:100%;margin:8px 0;white-space:normal!important;text-align:left!important}
html.sgm-mobile.sgm-esgst .esgst-popout .esgst-toggle-switch-container>.esgst-toggle-switch{flex:none!important;margin:0!important}
html.sgm-mobile.sgm-esgst .esgst-popout .esgst-toggle-switch-container>span{min-width:0;flex:1 1 0;overflow-wrap:anywhere}

/* ESGST Grid View gives the extractor a fixed-width thumbnail and a hover
   summary. In mobile view the same native nodes become full width cards. */
html.sgm-mobile.sgm-esgst .esgst-popup-scrollable .sgm-extracted-wrapper,
html.sgm-mobile.sgm-esgst .esgst-popup-scrollable .sgm-extracted-card{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:4px 0!important;box-sizing:border-box!important;text-align:left!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card :is(.giveaway__row-inner-wrap,.giveaway__summary,.giveaway__heading,.sgm-art){width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;transform:none!important;scale:none!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .giveaway__summary{position:static!important;inset:auto!important;margin:0!important;padding:0!important;max-height:none!important;overflow:visible!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .esgst-gv-popout{display:flex!important;border:0!important;box-shadow:none!important;background:var(--sgm-card)!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-art{position:static!important;inset:auto!important;height:auto!important;margin:0!important;aspect-ratio:184/69!important;background-size:contain!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-art img{width:100%!important;max-width:100%!important;height:auto!important;object-fit:contain}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .esgst-gv-icons{float:none!important;height:auto!important;margin:0!important;position:static!important;order:2;display:flex!important;flex-wrap:wrap!important;gap:4px!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .esgst-gv-icons .esgst-gv-time{display:none!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-creator-id{display:inline-flex!important;align-items:center!important;gap:4px!important;flex-wrap:wrap!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-bottom{grid-template-columns:minmax(0,1fr) max-content!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-enter-actions{max-width:100%!important;justify-content:flex-end!important;flex-wrap:wrap!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-enter-actions :is(.esgst-gp-button,.esgst-elgb-button,.giveaway__quick-entry-wrap){position:static!important;inset:auto!important;float:none!important;transform:none!important;margin:0!important}
html.sgm-mobile.sgm-esgst :is(.sgm-extracted-card,.featured__outer-wrap) .esgst-gc-panel>.esgst-gc-genres{flex:1 1 100%!important;max-width:100%!important;width:auto!important;white-space:normal!important;overflow-wrap:anywhere!important}
@media(max-width:480px){html.sgm-mobile.sgm-esgst :is(.sgm-card,.featured__outer-wrap) .esgst-gc-panel>.esgst-gc-genres{flex:1 1 100%!important;width:auto!important;max-width:100%!important;white-space:normal!important;overflow-wrap:anywhere!important}}
html.sgm-mobile .sgm-card .giveaway__links a:is(.sgm-entry-count,.sgm-comment-count):has(i.fa,svg)::before{content:none!important;display:none!important}
html.sgm-mobile .sgm-card .giveaway__links a.sgm-entry-count.sgm-count-numeric::after{content:" entries"}
html.sgm-mobile .sgm-card .giveaway__links a.sgm-comment-count.sgm-count-numeric::after{content:" comments"}

/* Entries user statistics — labels come from the original table headers,
   not guesses about the user's values. Keep all original links and nodes. */
html.sgm-mobile .sgm-entrant-table>.table__heading:not(:has(.esgst-ts-sort,.esgst-ts-button,[role=button],button,a)){display:none!important}
html.sgm-mobile .sgm-entrant-table>.table__heading:has(.esgst-ts-button){display:flex!important;flex-wrap:wrap!important;gap:6px!important;padding:8px!important;align-items:center!important}
html.sgm-mobile .sgm-entrant-table>.table__heading:has(.esgst-ts-button)>*{flex:1 1 85px!important;width:auto!important;min-width:0!important;white-space:normal!important;font-size:12px!important;text-align:center!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-card{margin:8px 0!important;border:1px solid var(--sgm-border)!important;background:var(--sgm-card)!important;border-radius:10px!important;overflow:hidden}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-row{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;align-items:start!important;padding:10px!important;min-width:0!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-row>*{width:auto!important;max-width:100%!important;min-width:0!important;height:auto!important;float:none!important;white-space:normal!important;overflow-wrap:anywhere!important;box-sizing:border-box!important;text-align:left!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-name{grid-column:1/-1;min-height:38px!important;display:flex!important;flex-wrap:wrap;align-items:center;gap:5px!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-row:has(>.sgm-entrant-avatar)>.sgm-entrant-name{grid-column:1/-1;grid-row:1;padding-left:calc(var(--sgm-d-icon)*1.3 + 10px)!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-avatar{grid-column:1;grid-row:1;align-self:center;justify-self:start;z-index:1}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-name .table__column__heading,html.sgm-mobile .sgm-entrant-table a.sgm-entrant-name{font-size:var(--sgm-d-text)!important;font-weight:700!important;color:var(--sgm-link)!important;line-height:1.4!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-stat{font-size:calc(var(--sgm-d-text)*.87)!important;line-height:1.4!important;padding:5px 0!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-stat>*{max-width:100%!important;white-space:normal!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-stat::before{content:attr(data-sgm-stat);display:block;font:600 .85em/1.3 system-ui,sans-serif;color:var(--sgm-muted);margin-bottom:3px}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-date{grid-column:1/-1;border-top:1px solid var(--sgm-border)!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-avatar .table_image_avatar{width:calc(var(--sgm-d-icon)*1.3)!important;height:calc(var(--sgm-d-icon)*1.3)!important;min-width:0!important}
html.sgm-mobile .sgm-entrant-table .sgm-entrant-row .fa:not(.fa-spin){font-size:var(--sgm-d-icon)!important}

/* 1.3.15: discussion details, profile statistics and extractor polish. */
html.sgm-mobile #sgm-bar #sgm-messages-button>.fa{font-size:clamp(22px,6.6vw,29px)!important;line-height:1!important;display:block!important;margin:0!important}

/* Discussion breadcrumbs get their own line; the full title is never
   squeezed between native bookmark/hide/status controls. */
html.sgm-mobile.sgm-discussion-detail .page__heading:has(>.page__heading__breadcrumbs h1){display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;min-width:0!important;width:100%!important;max-width:100%!important;height:auto!important;box-sizing:border-box!important;background:transparent!important;padding:0!important}
html.sgm-mobile.sgm-discussion-detail .page__heading:has(>.page__heading__breadcrumbs h1)>.page__heading__breadcrumbs{order:-10!important;display:flex!important;flex:0 0 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;flex-wrap:wrap!important;align-items:center!important;justify-content:flex-start!important;gap:5px!important;padding:8px 10px!important;box-sizing:border-box!important;white-space:normal!important;text-align:left!important;border:1px solid var(--sgm-border)!important;border-radius:8px!important;background:var(--sgm-panel)!important;color:var(--sgm-link)!important}
html.sgm-mobile.sgm-discussion-detail .page__heading__breadcrumbs:has(h1)>:not(h1):not(:has(h1)){flex:0 1 auto!important;min-width:0!important;max-width:100%!important;width:auto!important;white-space:normal!important;overflow-wrap:break-word!important}
html.sgm-mobile.sgm-discussion-detail .page__heading__breadcrumbs:has(h1)>:is(h1,a:has(h1)){display:block!important;flex:0 0 100%!important;width:100%!important;max-width:100%!important;min-width:0!important;height:auto!important;margin:2px 0 0!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;font-size:calc(var(--sgm-d-text)*1.18)!important;font-weight:700!important;line-height:1.35!important;overflow-wrap:anywhere!important;color:var(--sgm-link)!important}
html.sgm-mobile.sgm-discussion-detail.sgm-deals .page__heading__breadcrumbs:has(h1)>:is(h1,a:has(h1)){font-size:calc(var(--sgm-deal-text)*1.18)!important}
html.sgm-mobile.sgm-discussion-detail .page__heading__breadcrumbs a>h1{display:block!important;max-width:100%!important;width:100%!important;min-width:0!important;margin:0!important;font-size:inherit!important;line-height:inherit!important;white-space:normal!important;overflow-wrap:anywhere!important;text-overflow:clip!important;overflow:visible!important}
html.sgm-mobile.sgm-discussion-detail .page__heading__breadcrumbs h1>a{font-size:inherit!important;line-height:inherit!important;color:inherit!important;white-space:normal!important;overflow:visible!important;max-width:100%!important;overflow-wrap:anywhere!important}
html.sgm-mobile.sgm-discussion-detail .page__heading:has(>.page__heading__breadcrumbs h1)>:not(.page__heading__breadcrumbs){flex:0 1 auto!important;min-width:0!important;max-width:100%!important;margin:0!important}
html.sgm-mobile.sgm-discussion-detail .page__heading:has(>.page__heading__breadcrumbs h1)>:is(.page__heading__button,.esgst-button-container,.esgst-button){min-height:40px!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-discussion-detail .comment__description a{white-space:normal!important;max-width:100%!important;overflow-wrap:anywhere!important;word-break:normal!important}

/* User profiles: preserve SteamGifts/ESGST's two column groups in the DOM,
   but stack them visually and give every statistic its own labelled row. */
html.sgm-mobile.sgm-profile-page .featured__outer-wrap:has(.featured__table){background:var(--sgm-card)!important;background-image:none!important;color:var(--sgm-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:10px!important;margin:6px 0!important;padding:0!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-profile-page .featured__outer-wrap:has(.featured__table) :is(.featured__container,.featured__inner-wrap,.featured__summary){background:transparent!important;background-image:none!important;box-shadow:none!important;color:var(--sgm-ink)!important;min-width:0!important;max-width:100%!important;min-height:0!important;height:auto!important;text-shadow:none!important}
html.sgm-mobile.sgm-profile-page .featured__outer-wrap:has(.featured__table) .featured__inner-wrap{gap:8px!important;align-items:stretch!important;padding:10px!important}
html.sgm-mobile.sgm-profile-page .featured__outer-wrap:has(.featured__table) .featured__summary{padding:0!important}
html.sgm-mobile.sgm-profile-page .featured__outer-wrap:has(.featured__table) .global__image-outer-wrap--avatar-large{width:clamp(76px,24vw,112px)!important;height:auto!important;aspect-ratio:1!important;min-width:0!important;max-width:100%!important;min-height:0!important;max-height:none!important;margin:0!important;padding:4px!important;box-sizing:border-box!important;flex:none!important;align-self:flex-start;border-radius:10px!important;background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;box-shadow:none!important}
html.sgm-mobile.sgm-profile-page .featured__outer-wrap:has(.featured__table) .global__image-outer-wrap--avatar-large :is(img,.global__image-inner-wrap){display:block!important;width:100%!important;height:100%!important;min-width:0!important;max-width:100%!important;aspect-ratio:1!important;object-fit:cover!important;background-size:cover!important;background-position:center!important;border-radius:6px!important}
html.sgm-mobile.sgm-profile-page .featured__outer-wrap:has(.featured__table) .featured__heading{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px!important;min-width:0!important;max-width:100%!important;height:auto!important;margin:0 0 6px!important;padding:0!important;color:var(--sgm-ink)!important;white-space:normal!important}
html.sgm-mobile.sgm-profile-page .featured__outer-wrap:has(.featured__table) .featured__heading__medium{font-size:calc(var(--sgm-d-text)*1.35)!important;font-weight:700!important;line-height:1.4!important;color:var(--sgm-link)!important;white-space:normal!important;overflow-wrap:anywhere!important;text-shadow:none!important}
html.sgm-mobile.sgm-profile-page .featured__table{display:flex!important;flex-direction:column!important;gap:0!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;margin:0!important;padding:0!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-profile-page .featured__table>*:not([hidden]):not(.is-hidden):not(.esgst-hidden):not(.hide){display:block!important;flex:none!important;float:none!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;margin:0!important;padding:0!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-profile-page .featured__table .featured__table__row:not([hidden]):not(.is-hidden):not(.esgst-hidden):not(.hide){display:grid!important;grid-template-columns:minmax(0,35%) minmax(0,1fr)!important;align-items:center!important;gap:8px!important;width:100%!important;max-width:100%!important;min-width:0!important;min-height:34px!important;height:auto!important;margin:0!important;padding:8px 2px!important;box-sizing:border-box!important;border-top:1px solid var(--sgm-border)!important;background:transparent!important;font-size:calc(var(--sgm-d-text)*.93)!important;line-height:1.45!important;text-shadow:none!important}
html.sgm-mobile.sgm-profile-page .featured__table .featured__table__row>:is(.featured__table__row__left,.featured__table__row__right){display:block!important;float:none!important;min-width:0!important;max-width:100%!important;width:auto!important;height:auto!important;margin:0!important;padding:0!important;box-sizing:border-box!important;font-size:inherit!important;line-height:inherit!important;white-space:normal!important;overflow-wrap:anywhere!important;text-shadow:none!important}
html.sgm-mobile.sgm-profile-page .featured__table .featured__table__row__left{color:var(--sgm-muted)!important;text-align:left!important;font-weight:600!important;opacity:1!important}
html.sgm-mobile.sgm-profile-page .featured__table .featured__table__row__right{color:var(--sgm-ink)!important;text-align:right!important;opacity:1!important}
html.sgm-mobile.sgm-profile-page .featured__table .featured__table__row__right :is(a,span,div){max-width:100%!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere!important;text-shadow:none!important}
html.sgm-mobile.sgm-profile-page .featured__table .featured__table__row__right a:not(.is-hidden):not(.esgst-hidden){color:var(--sgm-link)!important}

/* Extract/Re-Extract/Cancel occupy the whole row under the title and gear.
   Keep the original changing button, including ESGST's busy state. */
html.sgm-mobile.sgm-esgst .page__heading[data-esgst="ge"]>.sgm-extractor-run{order:10!important;flex:0 0 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;margin:0!important;padding:0!important;box-sizing:border-box!important}
html.sgm-mobile.sgm-esgst .page__heading[data-esgst="ge"]>.sgm-extractor-run.esgst-button:not(.esgst-hidden):not(.is-hidden):not([hidden]),
html.sgm-mobile.sgm-esgst .page__heading[data-esgst="ge"]>.sgm-extractor-run .esgst-button:not(.esgst-hidden):not(.is-hidden):not([hidden]){display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:44px!important;margin:0!important;padding:8px 12px!important;box-sizing:border-box!important;border-radius:7px!important;font-size:var(--sgm-d-text)!important;font-weight:700!important;line-height:1.3!important;white-space:normal!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-art{aspect-ratio:460/215!important;background-size:contain!important;border-radius:7px!important}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-actions>*{order:5}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-actions>:is(.fa-steam,:has(.fa-steam)){order:1}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-actions>:is(.fa-camera,:has(.fa-camera)){order:2}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-actions>:is(.fa-search,:has(.fa-search)){order:3}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-actions>:is(.fa-eye,.fa-eye-slash,:has(.fa-eye,.fa-eye-slash)){order:4}
html.sgm-mobile.sgm-esgst .sgm-extracted-card .sgm-creator-id .sgm-creator-avatar{display:inline-block!important;width:14px!important;height:14px!important;min-width:14px!important;max-width:14px!important;min-height:14px!important;max-height:14px!important;aspect-ratio:1!important;flex:0 0 14px!important;position:static!important;float:none!important;margin:0!important;background-size:cover!important;background-position:center!important;vertical-align:middle!important}

/* 1.3.16: never offer an entry action for a confirmed ended extraction result. */
html.sgm-mobile.sgm-esgst .sgm-card.sgm-extracted-card.sgm-extracted-ended :is(.esgst-elgb-button,.sgm-enter-button,.giveaway__quick-entry-btn--enter,.giveaway__quick-entry-btn--leave),
html.sgm-mobile.sgm-esgst .sgm-card.sgm-extracted-card.sgm-extracted-ended .sgm-enter-actions :is(.esgst-elgb-button,.sgm-enter-button,.giveaway__quick-entry-btn--enter,.giveaway__quick-entry-btn--leave){display:none!important}
/* The separate ownership add-on supplies all data, controls and labels. */
html.sgm-mobile.sgm-epic-support .sgm-card .sgm-art,
html.sgm-mobile.sgm-epic-support.sgm-esgst .sgm-extracted-card .sgm-art,
html.sgm-mobile.sgm-epic-support .sgm-ownership-host{position:relative!important;inset:auto!important}
html.sgm-mobile.sgm-epic-support :is(.sgm-art,.sgm-detail-art,.sgm-ownership-host) .sg-ownership-markers{position:absolute!important;left:5px!important;bottom:5px!important;right:auto!important;top:auto!important;display:flex!important;flex-direction:column!important;gap:3px!important;max-width:calc(100% - 10px);z-index:5!important}
html.sgm-mobile.sgm-epic-support #sgm-ownership-menu:not([hidden]){display:flex!important;align-items:center;gap:5px;width:100%;min-height:48px;padding:10px 12px!important;background:var(--sgm-card)!important;color:var(--sgm-link)!important;border:1px solid var(--sgm-border)!important;border-radius:8px;font-size:16px!important;font-weight:700;text-align:left;cursor:pointer}
html.sgm-mobile.sgm-epic-support #sgm-ownership-menu .sgm-ownership-chevron{margin-left:auto;color:var(--sgm-muted)}
html.sgm-mobile.sgm-epic-support:has(#sgm-ownership-menu:not([hidden])) #steamgifts-ownership-launcher{display:none!important}
html.sgm-mobile.sgm-epic-support #steamgifts-ownership-panel{max-width:calc(100vw - 16px);max-height:calc(100dvh - 75px);overflow:auto;box-sizing:border-box}

/* 1.3.17: style the actual ESGST neutral toolbar controls, without changing
   their icon sizes, native action colors, visibility or event handlers. */
html.sgm-mobile.sgm-esgst{--sgm-esgst-control:#e7edf5;--sgm-esgst-control-border:#bdc9d9;--sgm-esgst-control-ink:#315b91;--sgm-esgst-control-selected:#d4e4f6;--sgm-esgst-control-selected-border:#83a4cb;--sgm-esgst-up:#e0e5ec;--sgm-esgst-up-border:#aab8ca;--sgm-esgst-up-ink:#315b91}
html.sgm-mobile.sgm-black.sgm-esgst{--sgm-esgst-control:#242932;--sgm-esgst-control-border:#4b5565;--sgm-esgst-control-ink:#96c4ed;--sgm-esgst-control-selected:#35465c;--sgm-esgst-control-selected-border:#86add2;--sgm-esgst-up:#454a53;--sgm-esgst-up-border:#788391;--sgm-esgst-up-ink:#e0ecf9}
html.sgm-mobile.sgm-esgst .esgst-page-heading > .esgst-button-container,html.sgm-mobile.sgm-esgst .page__heading .esgst-page-heading-buttons{background:none!important;border:0!important;box-shadow:none!important}
html.sgm-mobile.sgm-esgst :is(.page__heading,.esgst-page-heading,.esgst-page-heading-buttons) :is(.esgst-heading-button,.page__heading__button,.esgst-button.form__saving-button),
html.sgm-mobile.sgm-esgst :is(.esgst-button.form__saving-button,.esgst-button.page__heading__button){
  background:var(--sgm-esgst-control)!important;background-image:none!important;
  border:1px solid var(--sgm-esgst-control-border)!important;border-radius:7px!important;
  color:var(--sgm-esgst-control-ink)!important;text-shadow:none!important;box-shadow:none!important;
}
html.sgm-mobile.sgm-esgst :is(.page__heading,.esgst-page-heading,.esgst-page-heading-buttons) :is(.esgst-heading-button,.page__heading__button,.esgst-button.form__saving-button):is(.is-selected,.esgst-selected,.esgst-busy,[aria-pressed="true"],:active),
html.sgm-mobile.sgm-esgst :is(.esgst-button.form__saving-button,.esgst-button.page__heading__button):is(.is-selected,.esgst-selected,.esgst-busy,[aria-pressed="true"],:active){
  background:var(--sgm-esgst-control-selected)!important;border-color:var(--sgm-esgst-control-selected-border)!important;
}
html.sgm-mobile.sgm-esgst :is(.esgst-heading-button,.esgst-button,.page__heading__button,.esgst-sttb-button-fixed):focus-visible{outline:2px solid var(--sgm-esgst-control-ink)!important;outline-offset:2px}
html.sgm-mobile.sgm-esgst .esgst-sttb-button-fixed{
  background:var(--sgm-esgst-up)!important;background-image:none!important;color:var(--sgm-esgst-up-ink)!important;
  border:1px solid var(--sgm-esgst-up-border)!important;border-radius:7px!important;text-shadow:none!important;box-shadow:0 2px 6px #0003!important;
}
/* ESGST renders Cancel with sidebar__error, and only rebuilds it as
   Re-Extract after endless_load finishes. CSS reacts immediately, even
   for rows appended between mutation observer scans. Limit to extractor
   popup or standalone feature context, and never hide the GP external link. */
html.sgm-mobile.sgm-esgst :is(.esgst-popup,[data-esgst-popup="true"]):has(.page__heading[data-esgst="ge"] > .esgst-button.sidebar__error:not(.is-hidden):not(.esgst-hidden):not([hidden]),.page__heading[data-esgst="ge"] > .esgst-button-container:not(.is-hidden):not(.esgst-hidden):not([hidden]) .esgst-button.sidebar__error:not(.is-hidden):not(.esgst-hidden):not([hidden])) .giveaway__row-outer-wrap :is(.esgst-elgb-button,.sgm-enter-button,.giveaway__quick-entry-btn--enter,.giveaway__quick-entry-btn--leave):not(.esgst-gp-button):not(:has(.esgst-gp-button)),
html.sgm-mobile.sgm-esgst :is(.esgst-popup,[data-esgst-popup="true"]):has(.page__heading[data-esgst="ge"] > .esgst-button.sidebar__error:not(.is-hidden):not(.esgst-hidden):not([hidden]),.page__heading[data-esgst="ge"] > .esgst-button-container:not(.is-hidden):not(.esgst-hidden):not([hidden]) .esgst-button.sidebar__error:not(.is-hidden):not(.esgst-hidden):not([hidden])) .giveaway__row-outer-wrap .sgm-enter-actions :is(.esgst-elgb-button,.sgm-enter-button,.giveaway__quick-entry-btn--enter,.giveaway__quick-entry-btn--leave):not(.esgst-gp-button):not(:has(.esgst-gp-button)){
  display:none!important;visibility:hidden!important;pointer-events:none!important;
}


/* 1.3.18: three native notification mirrors and drawer-only layout controls. */
html.sgm-mobile #sgm-bar .sgm-notification-button{
 position:relative;width:var(--sgm-header-button)!important;min-width:var(--sgm-header-button)!important;height:var(--sgm-header-button)!important;min-height:var(--sgm-header-button)!important;flex:0 0 var(--sgm-header-button)!important;
 display:grid!important;place-items:center;box-sizing:border-box;padding:4px!important;text-decoration:none;background:#ffffff18;color:#fff;border:1px solid #ffffff30;border-radius:8px;
}
html.sgm-mobile #sgm-bar .sgm-notification-button>.fa{font-size:clamp(22px,6.6vw,29px)!important;line-height:1!important;display:block!important;margin:0!important}
html.sgm-mobile #sgm-bar #sgm-created-button .sgm-message-badge{background:#b75417;color:#fff}
html.sgm-mobile #sgm-bar #sgm-won-button .sgm-message-badge{background:#a47418;color:#fff}
html.sgm-mobile #sgm-bar #sgm-won-button.sgm-notification-delivered .sgm-message-badge{background:#237748;color:#fff}
html.sgm-mobile #sgm-drawer-heading{gap:6px;justify-content:flex-start!important}
html.sgm-mobile #sgm-drawer-heading>strong{flex:1 1 auto;min-width:0}
html.sgm-mobile #sgm-drawer-heading>button{display:grid!important;place-items:center;min-height:44px!important;height:44px!important;width:44px!important;min-width:44px!important;flex:0 0 44px!important;border-radius:8px}
html.sgm-mobile #sgm-drawer-heading>#sgm-mode-toggle{font-size:24px!important;padding:4px!important;line-height:1!important}

/* Native giveaway notifications (also when ESGST wraps the same dialogs).
   Keep the image, text, gift links and original close handlers. No display
   or visibility override, and no fabricated notification. */
html.sgm-mobile :is(.popup--gift-received,.popup--gift-sent){
 width:min(440px,calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important;min-width:0!important;max-height:calc(100dvh - 24px)!important;height:auto!important;box-sizing:border-box!important;overflow:auto!important;overscroll-behavior:contain;
 background:var(--sgm-card)!important;color:var(--sgm-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:12px!important;text-shadow:none!important;padding:16px!important;font-size:max(15px,var(--sgm-g-text))!important;line-height:1.5!important;overflow-wrap:anywhere!important;
}
html.sgm-mobile :is(.popup--gift-received,.popup--gift-sent):not(.esgst-popup){position:fixed!important;top:50%!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;margin:0!important;z-index:10025!important}
html.sgm-mobile :is(.popup--gift-received,.popup--gift-sent) :is(.popup__heading,.popup__description,.popup__content,.popup__actions,.popup__buttons){max-width:100%!important;min-width:0!important;box-sizing:border-box!important;white-space:normal!important;color:var(--sgm-ink)!important;text-shadow:none!important;background-color:transparent!important}
html.sgm-mobile :is(.popup--gift-received,.popup--gift-sent) img{max-width:100%!important;height:auto!important;object-fit:contain}
html.sgm-mobile :is(.popup--gift-received,.popup--gift-sent) a[href]:not(.form__submit-button):not(.b-close){color:var(--sgm-link)!important;overflow-wrap:anywhere}
html.sgm-mobile :is(.popup--gift-received,.popup--gift-sent) :is(.b-close,.popup__close,.form__saving-button,.form__submit-button){max-width:100%!important;min-height:44px!important;box-sizing:border-box!important;white-space:normal!important;border-radius:7px!important;text-shadow:none!important}
html.sgm-mobile :is(.popup--gift-received,.popup--gift-sent) :is(.form__submit-button,.form__saving-button){padding:8px 12px!important;font-size:inherit!important}
html.sgm-mobile :is(.popup--gift-received,.popup--gift-sent) .form__saving-button{background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;color:var(--sgm-link)!important}

/* Loading detected from the actual Cancel label/progress UI as well as
   ESGST classes. Hide the whole provisional action area except external
   links; this covers unknown/legacy entry controls and icon-only buttons. */
html.sgm-mobile.sgm-esgst .sgm-extractor-loading .giveaway__row-outer-wrap .sgm-enter-actions > :not(.esgst-gp-button):not(:has(.esgst-gp-button)),
html.sgm-mobile.sgm-esgst .sgm-extractor-loading .giveaway__row-outer-wrap :is(.esgst-elgb-button,[data-draggable-id="elgb"],.sgm-enter-button,.giveaway__quick-entry-btn--enter,.giveaway__quick-entry-btn--leave):not(.esgst-gp-button):not(:has(.esgst-gp-button)),
html.sgm-mobile.sgm-esgst .sgm-extractor-loading .giveaway__row-outer-wrap .giveaway__quick-entry-btn:not(.giveaway__quick-entry-btn--description):not(:has(.fa-align-left)),
html.sgm-mobile.sgm-esgst .sgm-extractor-loading .giveaway__row-outer-wrap :is(button,a,[role="button"],.esgst-button):is([title*="enter giveaway" i],[aria-label="Enter giveaway" i],[title*="leave giveaway" i],[aria-label="Leave giveaway" i]):not(.esgst-gp-button),
html.sgm-mobile.sgm-esgst .sgm-extractor-loading .giveaway__row-outer-wrap .sgm-enter-actions :is(a,button,div,[role="button"]):has(>.fa-plus-circle,>.fa-minus-circle):not(.esgst-gp-button):not(:has(.esgst-gp-button)){
 display:none!important;visibility:hidden!important;pointer-events:none!important;
}


/* 1.3.19: inbox thread styling, formatting controls, and winner actions.
   Use native markup and leave the original links/buttons and state intact. */
html.sgm-mobile.sgm-messages .sgm-message-context{background:var(--sgm-panel)!important;background-image:none!important;color:var(--sgm-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:8px!important;box-shadow:none!important;text-shadow:none!important;line-height:1.45!important;padding:10px!important}
html.sgm-mobile.sgm-messages .sgm-message-context a{color:var(--sgm-link)!important;font-size:inherit!important;font-weight:650!important}
html.sgm-mobile.sgm-messages :is(.comment,.comment__children,.comment__parent,.comment__child){background-image:none!important;text-shadow:none!important;box-shadow:none!important}
html.sgm-mobile.sgm-messages :is(.comment,.comment__parent,.comment__children){background-color:transparent!important}
html.sgm-mobile.sgm-messages .comment__children{margin-left:7px!important;padding-left:4px!important;border-left:1px solid var(--sgm-border)!important}
html.sgm-mobile.sgm-messages .comment__child{background:var(--sgm-card)!important;border:1px solid var(--sgm-border)!important;border-left:2px solid var(--sgm-link)!important;border-radius:9px!important;margin:6px 0!important;padding:7px!important}
html.sgm-mobile.sgm-messages :is(.comment__parent,.comment__child){gap:6px!important}
html.sgm-mobile.sgm-messages :is(.comment__parent,.comment__child)>.global__image-outer-wrap{background:var(--sgm-panel)!important;background-image:none!important;border:1px solid var(--sgm-border)!important;box-shadow:none!important;padding:3px!important}
html.sgm-mobile.sgm-messages .comment__envelope{flex:0 0 34px!important;min-width:34px!important;width:34px!important;min-height:44px!important;height:44px!important;box-sizing:border-box!important;background:var(--sgm-panel)!important;background-image:none!important;border:1px solid var(--sgm-border)!important;border-radius:7px!important;color:var(--sgm-link)!important;text-shadow:none!important;box-shadow:none!important;padding:4px!important;text-align:center!important}
html.sgm-mobile.sgm-messages .comment__envelope .fa{color:var(--sgm-link)!important;font-size:calc(var(--sgm-m-icon)*.85)!important}
html.sgm-mobile.sgm-messages .comment__summary{background:var(--sgm-card)!important;background-image:none!important;box-shadow:none!important}
html.sgm-mobile.sgm-messages .comment__username--op{background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;border-radius:5px!important;padding:2px 5px!important;color:var(--sgm-link)!important;text-shadow:none!important}
html.sgm-mobile.sgm-messages .comment__actions :is(.comment__actions__button,a,button):not(.is-hidden):not(.esgst-hidden):not([hidden]){min-height:36px!important;display:inline-flex!important;align-items:center!important;color:var(--sgm-link)!important;padding:2px 4px!important}
html.sgm-mobile.sgm-messages .comment__actions :is(.js__comment-delete,.js__comment-undelete){color:var(--sgm-muted)!important}
html.sgm-mobile.sgm-messages .comment__edit-state textarea,html.sgm-mobile.sgm-messages .comment--submit textarea{background:var(--sgm-panel)!important;color:var(--sgm-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:7px!important}

/* ESGST's default toolbar dims the entire button to 50% opacity. */
html.sgm-mobile.sgm-esgst .esgst-cfh-panel{display:flex;flex-wrap:wrap;gap:4px;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;background:var(--sgm-card)!important;padding:3px 0!important}
html.sgm-mobile.sgm-esgst .esgst-cfh-panel>:not(.is-hidden):not(.esgst-hidden):not(.hide):not([hidden]){
 display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:3px!important;min-width:38px!important;min-height:40px!important;padding:5px 7px!important;margin:0!important;box-sizing:border-box!important;border-radius:7px!important;
 background:var(--sgm-esgst-control)!important;background-image:none!important;color:var(--sgm-esgst-control-ink)!important;border:1px solid var(--sgm-esgst-control-border)!important;opacity:1!important;box-shadow:none!important;text-shadow:none!important;cursor:pointer;
}
html.sgm-mobile.sgm-esgst .esgst-cfh-panel>:not(.esgst-faded)>.fa:not(.esgst-faded):not(.is-disabled){color:var(--sgm-esgst-control-ink)!important;opacity:1!important;text-shadow:none!important}
html.sgm-mobile.sgm-esgst .esgst-cfh-panel>:is(.is-disabled,.esgst-faded,[aria-disabled="true"]),html.sgm-mobile.sgm-esgst .esgst-cfh-panel>.esgst-faded .fa,html.sgm-mobile.sgm-esgst .esgst-cfh-panel>.fa.esgst-faded,html.sgm-mobile.sgm-esgst .esgst-cfh-panel>*>.fa.esgst-faded{opacity:.55!important}
html.sgm-mobile.sgm-esgst .esgst-cfh-panel>:is(:active,.is-selected,.esgst-selected,[aria-pressed="true"]){background:var(--sgm-esgst-control-selected)!important;border-color:var(--sgm-esgst-control-selected-border)!important}
html.sgm-mobile.sgm-esgst .esgst-cfh-panel>*:focus-visible{outline:2px solid var(--sgm-esgst-control-ink)!important;outline-offset:2px}

/* Winners / send-key screen: semantic roles from actual table headers. */
html.sgm-mobile .sgm-winner-table>.table__heading:not(:has(a,button,[role="button"],.esgst-ts-button,.esgst-ts-sort)){display:none!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-card{background:var(--sgm-card)!important;border:1px solid var(--sgm-border)!important;border-radius:10px!important;margin:8px 0!important;overflow:hidden}
html.sgm-mobile .sgm-winner-table .sgm-winner-row{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;align-items:start!important;min-width:0!important;padding:12px!important;background:var(--sgm-card)!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-row>*{width:auto!important;max-width:100%!important;min-width:0!important;height:auto!important;float:none!important;white-space:normal!important;overflow-wrap:anywhere!important;box-sizing:border-box!important;text-align:left!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-name{grid-column:1/-1;grid-row:1;align-self:center;line-height:1.45!important;font-size:var(--sgm-g-text)!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-row:has(>.sgm-winner-avatar)>.sgm-winner-name{padding-left:54px!important;min-height:44px!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-name .table__column__heading,html.sgm-mobile .sgm-winner-table a.sgm-winner-name{font-size:var(--sgm-g-text)!important;font-weight:700!important;color:var(--sgm-link)!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-name :is(a,div,span){max-width:100%!important;white-space:normal!important;overflow-wrap:anywhere!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-avatar{grid-column:1;grid-row:1;z-index:1;align-self:start;justify-self:start}
html.sgm-mobile .sgm-winner-table .sgm-winner-avatar:is(.table_image_avatar),html.sgm-mobile .sgm-winner-table .sgm-winner-avatar .table_image_avatar{width:44px!important;height:44px!important;min-width:44px!important;border-radius:6px!important;background-size:cover!important}
html.sgm-mobile .sgm-winner-table :is(.sgm-winner-keys,.sgm-winner-sent,.sgm-winner-received){background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;border-radius:8px!important;padding:9px!important;font-size:var(--sgm-g-text)!important;line-height:1.5!important;color:var(--sgm-ink)!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-keys{grid-column:1/-1;grid-row:2;display:block!important;overflow-wrap:anywhere!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-sent{grid-column:1;grid-row:3}
html.sgm-mobile .sgm-winner-table .sgm-winner-received{grid-column:2;grid-row:3}
html.sgm-mobile .sgm-winner-table :is(.sgm-winner-keys,.sgm-winner-sent,.sgm-winner-received)::before{display:block;color:var(--sgm-muted);font-size:calc(var(--sgm-g-text)*.82);font-weight:650;line-height:1.3;margin-bottom:5px}
html.sgm-mobile .sgm-winner-table .sgm-winner-keys::before{content:"Key"}
html.sgm-mobile .sgm-winner-table .sgm-winner-sent::before{content:"Sent"}
html.sgm-mobile .sgm-winner-table .sgm-winner-received::before{content:"Received"}
html.sgm-mobile .sgm-winner-table :is(.sgm-winner-keys,.sgm-winner-sent,.sgm-winner-received)>*{max-width:100%!important;min-width:0!important;white-space:normal!important;overflow-wrap:anywhere!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-keys :is(input:not([type="hidden"]),textarea){width:100%!important;min-height:44px!important;box-sizing:border-box!important;padding:8px!important;background:var(--sgm-card)!important;color:var(--sgm-ink)!important;border:1px solid var(--sgm-border)!important;border-radius:6px!important;font-size:16px!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-action:not(.is-hidden):not(.esgst-hidden):not(.hide):not([hidden]){display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;min-height:44px!important;max-width:100%!important;box-sizing:border-box!important;margin:4px 4px 0 0!important;padding:7px 10px!important;border-radius:7px!important;border:1px solid var(--sgm-border)!important;background:var(--sgm-card)!important;color:var(--sgm-link)!important;font-weight:650!important;text-shadow:none!important;white-space:normal!important;text-align:center!important;cursor:pointer}
html.sgm-mobile .sgm-winner-table .sgm-winner-action.sgm-winner-send:not(.is-hidden):not(.esgst-hidden):not(.hide):not([hidden]){display:flex!important;width:100%!important;margin:0!important;background:var(--sgm-enter)!important;color:var(--sgm-enter-ink)!important;border-color:var(--sgm-enter-ink)!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-action .sgm-winner-action:not(.is-hidden):not(.esgst-hidden):not(.hide):not([hidden]){border:0!important;background:transparent!important;padding:0!important;margin:0!important;color:inherit!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-delete:not(.is-hidden):not(.esgst-hidden):not(.hide):not([hidden]){color:#ae3c45!important}
html.sgm-mobile.sgm-black .sgm-winner-table .sgm-winner-delete:not(.is-hidden):not(.esgst-hidden):not(.hide):not([hidden]){color:#ef9094!important}
html.sgm-mobile .sgm-winner-table .sgm-winner-row .fa:not(.fa-spin){font-size:clamp(16px,var(--sgm-d-icon),24px)!important}

/* 1.3.20: optional mobile tooltip suppression, without changing entry controls. */
html.sgm-mobile.sgm-tooltips-off :is(.ui-tooltip,[role="tooltip"]){display:none!important;visibility:hidden!important;pointer-events:none!important}
/* 1.3.22: explicitly lay out native quick-entry and ESGST button containers.
   Their original desktop display/height rules must not collapse a multi-button row. */
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions{position:static!important;box-sizing:border-box!important;min-height:0!important;max-height:none!important;height:auto!important;align-content:flex-start!important;overflow:visible!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions :is(.giveaway__quick-entry-btn,.sgm-enter-button,.esgst-gp-button,.esgst-elgb-button){transform:none!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions :is(.esgst-gp-button,.esgst-elgb-button).esgst-button-container:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden):not([style*="display:none"]):not([style*="display: none"]){display:flex!important;flex-direction:column!important;flex:0 0 48px!important;height:auto!important;min-height:48px!important;max-height:none!important;align-items:stretch!important;justify-content:flex-start!important;overflow:visible!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions :is(.esgst-gp-button,.esgst-elgb-button)>:is(button,a,[role="button"],.esgst-button){position:relative!important;inset:auto!important;float:none!important;transform:none!important;height:48px!important;min-height:48px!important;max-height:48px!important;flex:0 0 48px!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions:has(.esgst-gp-button):has(:is(.giveaway__quick-entry-btn--description,.sgm-description-control)):has(:is(.esgst-elgb-button,.giveaway__quick-entry-btn--enter,.giveaway__quick-entry-btn--leave,.sgm-enter-button)){grid-column:1/-1!important;grid-row:4!important;width:100%!important;max-width:100%!important;min-height:var(--sgm-action-min-height,0px)!important;justify-content:flex-end!important;flex-wrap:wrap!important}
/* 1.3.23: original SG Hide and ESGST Unhide occupy the same final action slot. */
html.sgm-mobile :is(.sgm-card .sgm-actions,.sgm-giveaway-detail .sgm-detail-actions)>:is(.giveaway__hide,.featured__giveaway__hide,.fa-eye-slash,.sgm-unhide-wrapper,:has(.giveaway__hide,.featured__giveaway__hide,.fa-eye-slash)){order:10!important}
html.sgm-mobile :is(.sgm-card .sgm-actions,.sgm-giveaway-detail .sgm-detail-actions)>.sgm-unhide-wrapper:not(:has(.fa-eye,.fa-eye-slash)){display:none!important}
html.sgm-mobile :is(.sgm-card .sgm-actions,.sgm-giveaway-detail .sgm-detail-actions)>:is(.fa-eye.giveaway__hide,.fa-eye.featured__giveaway__hide,.sgm-unhide-wrapper){color:var(--sgm-muted)!important;text-shadow:none!important;box-shadow:none!important}
html.sgm-mobile :is(.sgm-card .sgm-actions,.sgm-giveaway-detail .sgm-detail-actions)>.sgm-unhide-wrapper .fa{color:inherit!important;font-size:var(--sgm-g-icon)!important;margin:0!important;line-height:1!important}
/* 1.3.26: native quick-entry flow must not depend on ESGST popup support,
   on the number of enabled controls, or on native entry-state class names. */
html.sgm-mobile .sgm-card .sgm-enter-actions .giveaway__quick-entry-wrap:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden):not([style*="display:none"]):not([style*="display: none"]){display:contents!important}
html.sgm-mobile .sgm-card .sgm-enter-actions .giveaway__quick-entry-wrap:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden):not([style*="display:none"]):not([style*="display: none"]) :is(div,span):not(.giveaway__quick-entry-btn):not(.sgm-enter-button):not([role="button"]):not(.esgst-button):has(.giveaway__quick-entry-btn):not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden):not([style*="display:none"]):not([style*="display: none"]){display:contents!important}
html.sgm-mobile .sgm-card .sgm-enter-actions:has(.giveaway__quick-entry-wrap){height:auto!important;min-height:var(--sgm-action-min-height,0px)!important;max-height:none!important;align-items:center!important;align-content:flex-start!important;justify-content:flex-end!important;flex-wrap:wrap!important;gap:6px!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions:has(.esgst-gp-button):has(.giveaway__quick-entry-wrap){grid-column:1/-1!important;grid-row:4!important;width:100%!important;max-width:100%!important}
/* 1.3.27: ESGST ELGB can hide native quick entry and insert its own
   description shortcut as a sibling of the real Enter/Leave button.
   Preserve that DOM and use an intrinsically sized horizontal pair. */
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions>.esgst-button-container.esgst-elgb-button:has(>.esgst-elgb-desc-shortcut):not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden):not([style*="display:none"]):not([style*="display: none"]){display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;flex:0 1 auto!important;width:max-content!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:48px!important;max-height:none!important;align-items:center!important;align-content:center!important;justify-content:flex-end!important;gap:6px!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions>.esgst-button-container.esgst-elgb-button:has(>.esgst-elgb-desc-shortcut)>:is(.esgst-elgb-desc-shortcut,.esgst-button):not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden):not([style*="display:none"]):not([style*="display: none"]){display:flex!important;position:relative!important;inset:auto!important;float:none!important;flex:0 0 48px!important;width:48px!important;min-width:48px!important;max-width:48px!important;height:48px!important;min-height:48px!important;max-height:48px!important;box-sizing:border-box!important;margin:0!important;align-items:center!important;justify-content:center!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions>.esgst-button-container.esgst-elgb-button:has(>.esgst-elgb-desc-shortcut)>.esgst-elgb-desc-shortcut:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden):not([style*="display:none"]):not([style*="display: none"]){order:0!important;background:var(--sgm-panel)!important;border:1px solid var(--sgm-border)!important;border-radius:8px!important;color:var(--sgm-muted)!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions>.esgst-button-container.esgst-elgb-button:has(>.esgst-elgb-desc-shortcut)>.esgst-button:not([hidden]):not(.hide):not(.is-hidden):not(.esgst-hidden):not([style*="display:none"]):not([style*="display: none"]){order:1!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions:has(>.esgst-gp-button):has(>.esgst-elgb-button>.esgst-elgb-desc-shortcut){grid-column:1/-1!important;grid-row:4!important;width:100%!important;max-width:100%!important;min-height:var(--sgm-action-min-height,0px)!important;justify-content:flex-end!important}
html.sgm-mobile.sgm-esgst .sgm-card .sgm-enter-actions>.esgst-gp-button{order:-2!important}
@media(prefers-reduced-motion:reduce){.sgm-mobile body>header{transition:none!important}}
`;
  const style=el('style');style.id='sgm-style';style.textContent=css;document.head.append(style);
  // All changes to the site are reversible. Never replace original action nodes or modify ad descendants.
  const moved=new Map();
  const groupLabelEdits=new Map();
  function move(node,target,before=null){
    if(!node||!target||isAd(node)||node===target||node.contains(target))return;
    if(node.parentNode===target && (!before||node.nextSibling===before))return;
    if(!moved.has(node)){const marker=document.createComment('sgm-original');node.before(marker);moved.set(node,marker);}
    target.insertBefore(node,before);
  }
  function restoreGroupLabels(){
    for(const [node,edit] of groupLabelEdits){
      if(node.nodeValue===edit.replacement)node.nodeValue=edit.original;
    }
    groupLabelEdits.clear();
  }
  function restore(){qa('.sgm-unhide-wrapper').forEach(n=>n.classList.remove('sgm-unhide-wrapper'));qa('.sgm-extractor-loading').forEach(n=>n.classList.remove('sgm-extractor-loading'));restoreOwnership();restoreGroupLabels();for(const [node,marker] of [...moved].reverse()){if(marker.parentNode)marker.replaceWith(node);}moved.clear();qa('.sgm-generated').forEach(e=>e.remove());qa(' .sgm-card,.sgm-extracted-ended,.sgm-enter-button,.sgm-enter-active,.sgm-creator-avatar,.sgm-art,.sgm-points,.sgm-copies,.sgm-date,.sgm-creator,.sgm-restriction,.sgm-description-control').forEach(e=>e.classList.remove('sgm-extracted-ended','sgm-card','sgm-enter-button','sgm-enter-active','sgm-creator-avatar','sgm-art','sgm-points','sgm-copies','sgm-date','sgm-creator','sgm-restriction','sgm-description-control'));}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(options));}catch{}apply();}
  const bar=el('div','sgm-ui');bar.id='sgm-bar';
  const hamburger=button('Open navigation','☰'), brand=el('a','sgm-brand','SteamGifts');brand.href='/';
  const account=el('span');account.id='sgm-account';
  const accountPoints=el('strong','sgm-account-points'),accountLevel=el('span','sgm-account-level');
  account.append(accountPoints,accountLevel);
  // Mirror the site's three independent notification containers. The real
  // links and counters stay in the native header for SteamGifts and ESGST.
  const notificationSpecs=[
    {id:'messages',label:'Messages',nativeTitle:'Messages',path:'/messages',icon:'fa-envelope-o'},
    {id:'created',label:'Your ended giveaways',nativeTitle:'Giveaways Created',path:'/giveaways/created',icon:'fa-gift'},
    {id:'won',label:'Won giveaways',nativeTitle:'Giveaways Won',path:'/giveaways/won',icon:'fa-trophy'}
  ];
  for(const spec of notificationSpecs){
    const link=el('a','sgm-btn sgm-notification-button'),badge=el('span','sgm-message-badge');
    link.id='sgm-'+spec.id+'-button';link.href=spec.path;link.title=spec.label;link.setAttribute('aria-label',spec.label);
    badge.hidden=true;link.append(el('i','fa '+spec.icon),badge);
    spec.link=link;spec.badge=badge;spec.native=null;
    // Keep an ordinary href (including modified clicks), but allow native
    // notification handlers to run for a regular click, including popups.
    link.addEventListener('click',event=>{
      if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!spec.native?.isConnected)return;
      event.preventDefault();spec.native.click();
    });
  }
  const [messages,createdNotification,wonNotification]=notificationSpecs.map(spec=>spec.link);
  const settingsBtn=button('Mobile layout settings','⚙'), themeBtn=button('Switch light or black theme','☀');
  const modeBtn=button('Switch to desktop view','');modeBtn.id='sgm-mode-toggle';modeBtn.append(el('i','fa fa-desktop'));
  const activateBtn=button('Activate mobile layout','📲');activateBtn.id='sgm-activate';activateBtn.title='Activate mobile layout';document.body.append(activateBtn);
  settingsBtn.id='sgm-settings-button';themeBtn.id='sgm-theme-button';
  const brandGroup=el('div','sgm-brand-group');brandGroup.append(brand,account);
  bar.append(hamburger,brandGroup,messages,createdNotification,wonNotification,themeBtn);
  (nativeHeader||document.body.firstChild).before(bar);
  const backdrop=el('div','sgm-ui');backdrop.id='sgm-backdrop';backdrop.hidden=true;document.body.append(backdrop);
  let drawerHeading;
  function drawer(open){
    if(!nativeHeader)return;
    root.classList.toggle('sgm-drawer-open',open);backdrop.hidden=!open;
    hamburger.setAttribute('aria-expanded',String(open));
    if(open){nativeHeader.scrollTop=0;drawerHeading?.querySelector('#sgm-drawer-close')?.focus({preventScroll:true});}else hamburger.focus({preventScroll:true});
  }
  if(nativeHeader){
    drawerHeading=el('div','sgm-ui');drawerHeading.id='sgm-drawer-heading';const heading=el('strong','','Menu'), close=button('Close navigation','×');close.id='sgm-drawer-close';close.onclick=()=>drawer(false);drawerHeading.append(heading,modeBtn,settingsBtn,close);nativeHeader.prepend(drawerHeading);
    for(const arrow of qa('.nav__button--is-dropdown-arrow',nativeNav||nativeHeader)){
      arrow.tabIndex=0;arrow.setAttribute('role','button');arrow.setAttribute('aria-expanded','false');

    }
    nativeNav?.addEventListener('keydown',e=>{
      if(!mobile.matches||!['Enter',' '].includes(e.key))return;
      const arrow=e.target.closest('.nav__button--is-dropdown-arrow');
      if(arrow&&!arrow.matches('button,a[href]')){e.preventDefault();arrow.click();}
    });
    nativeNav?.addEventListener('click',e=>{
      if(!mobile.matches)return;
      const arrow=e.target.closest('.nav__button--is-dropdown-arrow');
      if(arrow){const c=arrow.closest('.nav__button-container');if(!c)return;e.preventDefault();e.stopImmediatePropagation();const expanded=c.classList.toggle('sgm-nav-expanded');arrow.setAttribute('aria-expanded',String(expanded));}
      else if(e.target.closest('a[href]')){drawer(false);}
    },true);
  }
  const ownershipMoves=new Map();
  const ownershipHosts=new Set();
  function restoreOwnership(){
    const menu=qs('#sgm-ownership-menu');if(menu&&!menu.hidden)menu.hidden=true;
    for(const [marker,{parent,next}] of ownershipMoves){
      if(marker.isConnected&&parent.isConnected)parent.insertBefore(marker,next?.parentNode===parent?next:null);
    }
    ownershipMoves.clear();
    for(const host of ownershipHosts)host.classList.remove('sgm-ownership-host');
    ownershipHosts.clear();
  }
  function syncOwnership(){
    if(!options.epic||!mobile.matches){restoreOwnership();return;}
    const launcher=qs('#steamgifts-ownership-launcher');
    let menu=qs('#sgm-ownership-menu');
    if(launcher&&nativeNav&&!menu){
      menu=button('Open Epic / GOG ownership add-on','','sgm-ui');
      menu.id='sgm-ownership-menu';
      menu.append(el('span','sg-launcher-epic','EPIC'),el('span','','/'),el('span','sg-launcher-gog','GOG'),el('span','',' add-on'),el('i','fa fa-chevron-right sgm-ownership-chevron'));
      menu.onclick=()=>{const actual=qs('#steamgifts-ownership-launcher');if(actual){drawer(false);actual.click();}};
      const esgst=qa('.nav__button-container',nativeNav).find(n=>qa(':scope > .nav__button',n).some(b=>/ESGST/i.test(b.textContent)));
      if(esgst)esgst.after(menu);
      else (qs('.nav__right-container',nativeNav)||nativeNav).append(menu);
    }
    if(menu&&menu.hidden===!!launcher)menu.hidden=!launcher;
    for(const [marker] of ownershipMoves)if(!marker.isConnected)ownershipMoves.delete(marker);
    for(const host of ownershipHosts)if(!host.isConnected)ownershipHosts.delete(host);
    for(const marker of qa('.sg-ownership-markers')){
      const row=marker.closest('.giveaway__row-inner-wrap,.featured__inner-wrap,.giveaway__row-outer-wrap,.giveaway__row');
      const featured=marker.closest('.featured__outer-wrap');
      const art=(row&&qs('.sgm-art,.sgm-detail-art',row))||(featured&&qs('.sgm-detail-art',featured));
      if(art&&!isAd(art)&&art!==marker.parentElement){
        if(!ownershipMoves.has(marker))ownershipMoves.set(marker,{parent:marker.parentElement,next:marker.nextSibling});
        art.append(marker);
      }else if(!art){
        const host=marker.parentElement;
        if(host?.matches('.giveaway__column--image,.giveaway__column__image,.giveaway_image,.giveaway_image_thumbnail,.global__image-outer-wrap--game-medium,.global__image-outer-wrap--game-large')&&!isAd(host)){
          host.classList.add('sgm-ownership-host');ownershipHosts.add(host);
        }
      }
    }
  }
  if(!nativeHeader){bar.append(modeBtn,settingsBtn);}
  hamburger.onclick=()=>drawer(!root.classList.contains('sgm-drawer-open'));backdrop.onclick=()=>drawer(false);
  themeBtn.onclick=()=>{options.theme=options.theme==='black'?'light':'black';save();};
  modeBtn.onclick=activateBtn.onclick=()=>{
    options.enabled=!options.enabled;
    // Reload after persisting to reconstruct the original site/ESGST DOM cleanly.
    try{
      localStorage.setItem(KEY,JSON.stringify(options));
      location.reload();
    }catch{
      // A browser that blocks storage still allows a session-only toggle.
      setViewport();apply();
    }
  };
  function updateAccount(){
    if(!nativeNav)return;
    const a=qa('.nav__button',nativeNav).find(x=>/Account|\d+P\s*\//i.test(x.textContent));
    const s=a?.textContent.match(/(\d[\d,]*\s*P)\s*\/\s*Level\s*(\d+(?:\.\d+)?)/i);
    const points=s?s[1]:'',level=s?' · Lv '+s[2]:'';
    if(accountPoints.textContent!==points)accountPoints.textContent=points;
    if(accountLevel.textContent!==level)accountLevel.textContent=level;
    const nativeButtons=qa('.nav__button-container--notification > .nav__button',nativeNav);
    for(const spec of notificationSpecs){
      // Prefer the actual notification (not a similarly named drawer link).
      const titleMatches=n=>[n.title,n.getAttribute('aria-label')].some(t=>t?.trim().toLowerCase()===spec.nativeTitle.toLowerCase());
      const pathMatches=n=>{try{return new URL(n.href,location.href).pathname.replace(/\/$/,'')===spec.path;}catch{return false;}};
      const native=nativeButtons.find(titleMatches)||nativeButtons.find(pathMatches)||qa('a.nav__button[href]',nativeNav).find(pathMatches);
      const counter=native?.closest('.nav__button-container')?.querySelector('.nav__notification');
      const count=counter&&!counter.matches('.is-hidden,.esgst-hidden,.hide,[hidden]')?Number(counter.textContent.replace(/,/g,'').trim()):0;
      const unread=Number.isFinite(count)&&count>0?count:0;
      const badgeText=unread>99?'99+':String(unread);
      if(spec.badge.textContent!==badgeText)spec.badge.textContent=badgeText;
      spec.badge.hidden=!unread;
      const delivered=spec.id==='won'&&unread>0&&!!counter?.classList.contains('fade_infinite');
      spec.link.classList.toggle('sgm-notification-delivered',delivered);
      const label=unread?spec.label+' — '+unread+' notification'+(unread===1?'':'s')+(delivered?' (gift delivered)':''):spec.label;
      spec.link.title=label;spec.link.setAttribute('aria-label',label);
      // Proxy the original button even when it opens a native dialog rather
      // than navigating. Do not copy javascript: links or fragment actions.
      spec.native=native||null;
      const raw=native?.getAttribute('href');
      let href=spec.path;
      if(raw&&raw!=='#')try{const url=new URL(raw,location.href);if(url.origin===location.origin&&/^https?:$/.test(url.protocol)&&!url.hash)href=url.href;}catch{}
      if(spec.link.getAttribute('href')!==href)spec.link.setAttribute('href',href);
    }
  }
  const modal=el('div','sgm-ui sgm-settings-modal');modal.hidden=true;
  const dialog=el('section','sgm-settings-dialog');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Mobile layout settings');modal.append(dialog);document.body.append(modal);
  function closeSettings(){modal.hidden=true;(root.classList.contains('sgm-drawer-open')||!nativeHeader?settingsBtn:hamburger).focus({preventScroll:true});}
  function showSettings(){
    dialog.replaceChildren();const h=el('div','sgm-settings-title','Mobile layout settings'),x=button('Close settings','×');x.onclick=closeSettings;h.append(x);dialog.append(h);
    function setting(key,label,help,min,max){
      const row=el('div','sgm-setting'),l=el('label','',label);
      if(typeof defaults[key]==='boolean'){
        const input=el('input');input.id='sgm-setting-'+key;l.htmlFor=input.id;input.type='checkbox';input.checked=options[key];input.onchange=()=>{options[key]=input.checked;save();};row.append(l,input);
      }else{
        l.id='sgm-setting-label-'+key;
        const controls=el('div','sgm-stepper'),plus=button('Increase '+label,'+'),minus=button('Decrease '+label,'−'),value=el('output','sgm-step-value');
        controls.setAttribute('role','group');controls.setAttribute('aria-labelledby',l.id);value.setAttribute('aria-live','polite');
        function refresh(){
          options[key]=Math.max(min,Math.min(max,Math.round(Number(options[key])||defaults[key])));
          value.textContent=options[key]+' px';plus.disabled=options[key]>=max;minus.disabled=options[key]<=min;
        }
        plus.onclick=()=>{options[key]++;refresh();save();};minus.onclick=()=>{options[key]--;refresh();save();};
        refresh();controls.append(plus,value,minus);row.append(l,controls);
      }
      if(help)row.append(el('small','',help));dialog.append(row);return row;
    }
    const themeRow=el('div','sgm-setting'),themeLabel=el('label','','Theme');themeLabel.htmlFor='sgm-theme-select';const select=el('select');select.id='sgm-theme-select';for(const v of ['black','light']){const o=el('option','',v==='black'?'Black':'Light');o.value=v;select.append(o);}select.value=options.theme;select.onchange=()=>{options.theme=select.value;save();};themeRow.append(themeLabel,select);dialog.append(themeRow);
    setting('esgst','ESGST layout compatibility','Adapt ESGST controls and popups. Does not enable/disable ESGST itself.');
    const epicRow=setting('epic','EPIC / GOG add-on support','Integrates the installed add-on into the menu and places ownership labels on game artwork. Off restores its original interface; does not install or disable the add-on.');
    const epicLink=el('a','sgm-addon-link','Get the EPIC / GOG add-on on GitHub');
    epicLink.href='https://github.com/enigma9q/SteamGifts---Epic-and-GoG-ownership';epicLink.target='_blank';epicLink.rel='noopener noreferrer';epicRow.append(epicLink);
    setting('endingSoon','Show ending-soon giveaway','Display the highlighted giveaway at the top of the homepage.');
    setting('inlineMedia','Expandable inline images','Tap post images to open the mobile viewer.');
    setting('tooltips','Show tooltips','Show SteamGifts/ESGST tooltip bubbles in mobile view. Does not hide descriptions, dialogs or button labels.');
    function preview(kind,title){
      const section=el('h3','sgm-preview-heading',title),card=el('div','sgm-setting-preview sgm-preview-'+kind);
      if(kind==='giveaway'){
        const header=el('div','sgm-preview-game-title','Example Game'),points=el('span','','(25P)');header.append(points);
        const icons=el('div','sgm-preview-icons');
        for(const name of ['steam','camera','search','eye-slash']){const item=el('span','sgm-preview-action');item.append(el('i','fa fa-'+name));icons.append(item);}
        const desc=el('div','sgm-preview-description','Good luck and enjoy the giveaway!');
        card.append(header,icons,desc);
      }else if(kind==='messages'){
        const context=el('div','sgm-message-preview-context');
        context.append(el('strong','','Example discussion'),el('div','','Original message'));
        const line=el('div','sgm-message-preview-row'),avatar=el('span','sgm-message-preview-avatar');
        avatar.append(el('i','fa fa-user'));
        const body=el('div','sgm-message-preview-body');
        body.append(el('strong','','Example user'),el('div','','Thanks for your message!'),el('small','','3 days ago · Permalink'));line.append(avatar,body);card.append(context,line);
      }else{
        const line=el('div','sgm-preview-row'),icon=el('i','fa '+(kind==='deals'?'fa-tag':'fa-comments')),body=el('div','sgm-preview-copy');
        body.append(el('strong','',kind==='deals'?'Example game deal':'Example discussion'),el('div','','A sample comment for preview.'));line.append(icon,body);card.append(line);
      }
      dialog.append(section,card);
    }
    preview('giveaway','Giveaways');
    setting('giveawayText','Giveaway title',null,12,24);setting('giveawayIcon','Giveaway action icons',null,24,48);
    setting('giveawayDescription','Giveaway description',null,12,24);
    preview('deals','Deals');setting('dealsText','Deals text',null,12,24);setting('dealsIcon','Deals icons',null,14,34);
    preview('discussion','Discussions');setting('discussionText','Discussion text',null,12,24);setting('discussionIcon','Discussion icons',null,14,34);
    preview('messages','Messages');setting('messageText','Message text',null,12,24);setting('messageIcon','Message icons and avatars',null,14,34);
    const reset=button('Reset mobile preferences','Reset to defaults','sgm-btn sgm-reset-settings');reset.onclick=()=>{options={...defaults};save();showSettings();};
    h.after(reset);
    modal.hidden=false;x.focus();
  }
  settingsBtn.onclick=showSettings;modal.onclick=e=>{if(e.target===modal)closeSettings();};
  const sidebarDisplay=new WeakMap();
  function syncSections(s){
    const collapsed=s.classList.contains('sgm-sidebar-collapsed');
    const groups=qa('.sidebar__heading,.sidebar__navigation,.sidebar__navigation__item',s).filter(n=>!isAd(n));
    for(const n of groups){
      n.classList.add('sgm-sidebar-section');
      if(collapsed){
        if(!sidebarDisplay.has(n))sidebarDisplay.set(n,[n.style.getPropertyValue('display'),n.style.getPropertyPriority('display')]);
        if(n.style.getPropertyValue('display')!=='none'||n.style.getPropertyPriority('display')!=='important')n.style.setProperty('display','none','important');
      }else if(sidebarDisplay.has(n)){
        const [value,priority]=sidebarDisplay.get(n);sidebarDisplay.delete(n);
        if(value)n.style.setProperty('display',value,priority);else n.style.removeProperty('display');
      }
    }
  }
  const sidebarControls=new WeakMap();
  function sidebar(){
    const s=qs('.sidebar');if(!s)return;
    const parent=s.parentElement;
    if(!parent)return;
    parent.classList.add('sgm-page-layout');
    let controls=sidebarControls.get(s);
    if(!controls?.isConnected)controls=null;
    for(const n of parent.children)if(n!==s&&n!==controls&&!n.matches(adSelector)&&(n.querySelector('.page__heading,.table,.giveaway__row-outer-wrap,.comment,.form__row')||n.matches('.page__content,.table')))n.classList.add('sgm-page-content');
    const navigation='.sidebar__heading,.sidebar__navigation,.sidebar__navigation__item';
    const groups=[...qa(navigation,s),...(controls?qa(navigation,controls):[])].filter(n=>!isAd(n));
    const search=qs('.sidebar__search-container',s)||controls?.querySelector('.sidebar__search-container');
    if(!groups.length&&!search)return;
    if(!controls){
      controls=el('div','sgm-sidebar-controls sgm-generated');
      s.before(controls);sidebarControls.set(s,controls);
    }
    let b=qs('#sgm-browse',controls)||qs('#sgm-browse',s);
    if(groups.length&&!b){
      b=button('Show sidebar navigation','', 'sgm-btn sgm-ui');b.id='sgm-browse';
      const selected=qs('.sidebar__navigation__item.is-selected .sidebar__navigation__item__name',s)?.textContent.trim()||qs('.sidebar__navigation__item.is-selected .sidebar__navigation__item__name',controls)?.textContent.trim();
      const label=el('span','',(location.pathname.startsWith('/discussion')?'Category':'Browse')+': '+(selected||'All'));const chevron=el('span','','▾');b.append(label,chevron);
      s.classList.add('sgm-sidebar-collapsed');b.setAttribute('aria-expanded','false');
      b.onclick=()=>{
        const closed=s.classList.toggle('sgm-sidebar-collapsed');
        const panel=sidebarControls.get(s);panel?.classList.toggle('sgm-sidebar-collapsed',closed);
        b.setAttribute('aria-expanded',String(!closed));chevron.textContent=closed?'▾':'▴';syncSections(s);if(panel?.isConnected)syncSections(panel);
      };
      let first=groups[0];while(first.parentElement&&first.parentElement!==s&&first.parentElement!==controls)first=first.parentElement;
      first.before(b);
    }
    // Move only recognized controls; leave ad nodes, their wrappers and iframes in place.
    // Move the entire search/entry form when safe so form submission and bindings survive.
    const action='.sidebar__action-button,.sidebar__entry-insert,.sidebar__entry-delete,.sidebar__entry-loading,.sidebar__entry-error';
    const movable='#sgm-browse,.sidebar__search-container,.sidebar__heading,.sidebar__navigation,.sidebar__subscribed,.sidebar__unsubscribed,'+action;
    const candidates=new Set();
    for(const n of qa(movable,s)){
      if(isAd(n))continue;
      const form=n.closest('form');
      if(form&&s.contains(form)){
        if(!isAd(form))candidates.add(form);
        continue;
      }
      candidates.add(n);
    }
    const ordered=[...candidates].filter(n=>![...candidates].some(p=>p!==n&&p.contains(n))).sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
    // Append only newly found controls. The original ad sidebar is not moved.
    for(const n of ordered)move(n,controls);
    if(b&&search&&controls.contains(search)&&controls.contains(b)){
      let searchBlock=search;
      while(searchBlock.parentElement!==controls&&searchBlock.parentElement)searchBlock=searchBlock.parentElement;
      if(searchBlock!==b&&(b.compareDocumentPosition(searchBlock)&Node.DOCUMENT_POSITION_FOLLOWING))controls.insertBefore(b,searchBlock.nextSibling);
    }
    if(b){
      const collapsed=s.classList.contains('sgm-sidebar-collapsed');
      b.setAttribute('aria-expanded',String(!collapsed));
      if(b.lastElementChild)b.lastElementChild.textContent=collapsed?'▾':'▴';
    }
    controls.classList.toggle('sgm-sidebar-collapsed',s.classList.contains('sgm-sidebar-collapsed'));
    syncSections(s);syncSections(controls);
  }
  // Label existing cells using their original headers; never reorder or replace
  // the nodes, because SteamGifts and ESGST both use their sibling order.
  const accountRoles={'keys':'keys','key':'keys','entries':'entries','date entered':'date','sent':'sent','received':'received','not received':'not-received','verified':'verified','remove':'remove'};
  function accountRows(){
    const kind=location.pathname.match(/^\/giveaways\/(won|created|entered)\/?$/)?.[1];
    if(!kind)return;
    for(const table of qa('.table')){
      const head=qs(':scope > .table__heading',table);
      if(!head||isAd(table))continue;
      const headers=[...head.children].map(c=>c.textContent.trim().toLowerCase().replace(/\s+/g,' '));
      if(headers[0]!=='giveaway'||!(headers.includes('entries')||headers.includes('verified')))continue;
      let matched=0;
      for(const row of qa('.table__row-inner-wrap',table)){
        if(row.closest('.table')!==table||isAd(row))continue;
        const cols=[...row.children],art=cols.find(c=>c.matches('.table_image_thumbnail,.table_image_thumbnail_missing')||qs('.table_image_thumbnail,.table_image_thumbnail_missing',c));
        const title=cols.find(c=>c.matches('.table__column--width-fill')&&qs('.table__column__heading',c));
        if(!title)continue;
        const cells=cols.filter(c=>c!==art&&c!==title&&!c.matches('.esgst-giveaway-panel,.sgm-generated'));
        // Extras added by ESGST can have their own header. Unrecognised/mismatched
        // layouts are left intact instead of assigning the wrong semantic role.
        if(cells.length!==headers.length-1)continue;
        matched++;
        row.classList.add('sgm-account-row','sgm-at-'+kind);row.parentElement?.classList.add('sgm-account-card');
        art?.classList.add('sgm-at-art');title.classList.add('sgm-at-title');
        cells.forEach((cell,i)=>{
          const label=headers[i+1],role=accountRoles[label];
          for(const roleName of new Set(Object.values(accountRoles)))if(roleName!==role)cell.classList.remove('sgm-at-'+roleName);
          if(role){cell.classList.add('sgm-at-'+role);cell.classList.remove('sgm-at-extra');}
          else {cell.classList.add('sgm-at-extra');cell.dataset.sgmColumn=head.children[i+1].textContent.trim();}
          if(role&&kind==='created'){
            cell.classList.toggle('sgm-at-empty',/^\s*[-–—]\s*$/.test(cell.textContent));
            if(role==='keys'){
              const link=qs('a.trigger-popup--keys,.trigger-popup--keys,a',cell);
              if(link){link.classList.add('sgm-at-view-key');link.dataset.sgmFullLabel=String(/keys?/i.test(link.textContent));}
            }
          }
          if(role==='remove'&&kind==='entered'){
            // Native Remove can be a div containing the icon and secondary link.
            // Keep the existing action and its listeners; only mark the visual surface.
            const candidates=qa('a,button,[role="button"],div,span',cell).filter(n=>/^\s*Remove\s*$/i.test(n.textContent)&&qs('.fa',n));
            const control=candidates.find(n=>!candidates.some(other=>other!==n&&n.contains(other)))||
              (/^\s*Remove\s*$/i.test(cell.textContent)&&qs('.fa',cell)?cell:null)||
              qa('a,button,[role="button"]',cell).find(n=>/^\s*Remove\s*$/i.test(n.textContent));
            if(control)control.classList.add('sgm-at-remove-action');
          }
          if(role==='entries')cell.dataset.sgmNumeric=String(/^\s*[\d,]+\s*$/.test(cell.textContent));
          if(role==='verified')cell.dataset.sgmHasLabel=String(/verified/i.test(cell.textContent));
          if(role==='keys'&&kind==='won'){
            // Use the visible native key only; never store or log it.
            const copyExisting=qs('.sgm-at-copy',cell);
            const getKey=()=>cell.textContent.match(/\b[A-Z0-9]{5}(?:-[A-Z0-9]{5}){2,4}\b/i)?.[0];
            const nativeCopy=qs('.fa-copy,.fa-files-o,.fa-clone,[data-clipboard-text],[title*="Copy" i],[aria-label*="Copy" i]',cell);
            if(nativeCopy&&copyExisting)copyExisting.remove();
            if(!nativeCopy&&!copyExisting&&getKey()){
              const copy=button('Copy Steam key','Copy','sgm-btn sgm-at-copy sgm-generated');
              copy.onclick=async e=>{e.preventDefault();e.stopPropagation();const key=getKey();if(!key)return;try{await navigator.clipboard.writeText(key);copy.textContent='Copied';}catch{copy.textContent='Copy failed';}};
              const redeem=[...cell.children].find(c=>c.matches('.table__column__key__redeem')||qs('.table__column__key__redeem',c));
              cell.insertBefore(copy,redeem||null);
            }
          }
        });
      }
      if(matched)table.classList.add('sgm-account-table');
    }
  }
  function entryRows(){
    if(!/^\/giveaway\/[^/]+\/[^/]+\/entries\/?$/.test(location.pathname))return;
    for(const table of qa('.table')){
      const head=qs(':scope > .table__heading',table);
      if(!head||isAd(table))continue;
      const headers=[...head.children].map(c=>c.textContent.trim().replace(/\s+/g,' '));
      if(headers[0]?.toLowerCase()!=='user'||!headers.some(h=>/^date$/i.test(h)))continue;
      let complete=true,matched=0;
      for(const row of qa('.table__row-inner-wrap',table)){
        if(row.closest('.table')!==table||isAd(row))continue;
        const cols=[...row.children],title=cols.find(c=>qs('a.table__column__heading[href*="/user/"]',c)||c.matches('a.table__column__heading[href*="/user/"]'));
        const art=cols.find(c=>c.matches('.table_image_avatar')||qs('.table_image_avatar',c));
        if(!title){complete=false;continue;}
        const cells=cols.filter(c=>c!==title&&c!==art);
        if(cells.length!==headers.length-1){complete=false;continue;}
        row.classList.add('sgm-entrant-row');row.parentElement?.classList.add('sgm-entrant-card');
        title.classList.add('sgm-entrant-name');
        if(art&&art!==title)art.classList.add('sgm-entrant-avatar');
        cells.forEach((c,i)=>{
          const label=headers[i+1];c.classList.add('sgm-entrant-stat');
          c.dataset.sgmStat=label;
          c.classList.toggle('sgm-entrant-date',/^date$/i.test(label));
          c.classList.toggle('sgm-entrant-online',/^last online$/i.test(label));
          c.classList.toggle('sgm-entrant-level',/^contributor level$/i.test(label));
        });matched++;
      }
      table.classList.toggle('sgm-entrant-table',complete&&matched>0);
    }
  }
  // Winner rows have four native header roles (User, Key, Sent, Received).
  // Apply presentation classes only; never move, read, copy or submit keys.
  function winnerRows(){
    if(!/^\/giveaway\/[^/]+\/[^/]+\/winners\/?$/.test(location.pathname))return;
    for(const table of qa('.table')){
      const head=qs(':scope > .table__heading',table);
      if(!head||isAd(table))continue;
      const headers=[...head.children].map(c=>c.textContent.trim().toLowerCase().replace(/\s+/g,' '));
      const roles={key:'keys',keys:'keys',sent:'sent',received:'received'};
      if(headers[0]!=='user'||headers.length!==4||!headers.slice(1).every(h=>roles[h])||new Set(headers.slice(1).map(h=>roles[h])).size!==3)continue;
      let complete=true,matched=0;
      for(const row of qa('.table__row-inner-wrap',table)){
        if(row.closest('.table')!==table||isAd(row))continue;
        const cols=[...row.children];
        const name=cols.find(c=>c.matches('a.table__column__heading[href*="/user/"]')||qs('a.table__column__heading[href*="/user/"]',c))||
          cols.find(c=>c.matches('.table__column--width-fill')&&qs('.table__column__heading',c));
        const art=cols.find(c=>c.matches('.table_image_avatar')||qs('.table_image_avatar',c));
        const cells=cols.filter(c=>c!==name&&c!==art);
        if(!name||cells.length!==headers.length-1){complete=false;continue;}
        row.classList.add('sgm-winner-row');row.parentElement?.classList.add('sgm-winner-card');
        name.classList.add('sgm-winner-name');if(art&&art!==name)art.classList.add('sgm-winner-avatar');
        cells.forEach((c,i)=>{
          const role=roles[headers[i+1]];
          c.classList.add('sgm-winner-'+role);
          if(role==='keys'||role==='sent'){
            // Style the actual control without proxy clicks or touching its data.
            for(const n of qa('a,button,[role="button"],.table__column__secondary-link,.table__gift-not-sent',c)){
              const text=(n.textContent||'').trim();
              if(/^(?:Modify|Delete|Send Key|Save|Cancel)$/i.test(text)){
                n.classList.add('sgm-winner-action');
                n.classList.toggle('sgm-winner-send',/^Send Key$/i.test(text));
                n.classList.toggle('sgm-winner-delete',/^Delete$/i.test(text));
              }
            }
          }
        });matched++;
      }
      table.classList.toggle('sgm-winner-table',complete&&matched>0);
    }
  }
  function extractorState(){
    if(!options.esgst||!mobile.matches)return;
    const scopes=new Set();
    for(const heading of qa('.page__heading,.esgst-page-heading')){
      const label=qs('.page__heading__breadcrumbs',heading)?.textContent.trim()||'';
      if(heading.dataset.esgst!=='ge'&&!/\b(?:extract giveaways|giveaway extractor)\b/i.test(label))continue;
      const scope=heading.closest('.esgst-popup,[data-esgst-popup="true"],.esgst-popup-layer');
      if(!scope||isAd(heading))continue;
      scopes.add(scope);
      const visible=n=>!n.closest('.hide,.is-hidden,.esgst-hidden,[hidden]')&&n.style.display!=='none';
      // Some installed ESGST versions use other classes for Cancel. The
      // exact visible label is the primary signal, not the button color.
      const controls=[...heading.children,...qa('.esgst-button,.esgst-button-container,button,[role="button"],.sidebar__error',heading)];
      const cancel=controls.some(n=>visible(n)&&/^Cancel$/i.test(n.textContent.trim()));
      const progress=qa('.esgst-notification-bar,.notification',scope).some(n=>visible(n)&&/giveaways? extracted/i.test(n.textContent)&&!!qs('.fa-spin,.fa-circle-o-notch',n));
      scope.classList.toggle('sgm-extractor-loading',cancel||progress);
    }
    for(const scope of qa('.sgm-extractor-loading'))if(!scopes.has(scope))scope.classList.remove('sgm-extractor-loading');
  }
  function detailPageLayout(){
    root.classList.toggle('sgm-discussion-detail',/^\/discussion\//.test(location.pathname));
    root.classList.toggle('sgm-profile-page',/^\/user\/[^/]+(?:\/|$)/.test(location.pathname));
    if(!options.esgst)return;
    for(const heading of qa('.page__heading[data-esgst="ge"]')){
      if(isAd(heading))continue;
      // ESGST swaps the inner button's class and text when cancelling or
      // extracting. Mark the stable container, keeping the native click handler.
      for(const child of [...heading.children]){
        if(!child.matches('.esgst-button-container,.esgst-button'))continue;
        if(/^(?:Extract(?: More)?|Re-Extract|Cancel)$/i.test(child.textContent.trim())){
          child.classList.add('sgm-extractor-run');
        }
      }
    }
  }
  function discussionRows(){
    for(const row of qa('.table__row-inner-wrap')){
      if(isAd(row)||!qs(':scope > .table__column--last-comment',row))continue;
      const cols=[...row.children],title=cols.find(c=>c.matches('.table__column--width-fill')&&qs('a[href*="/discussion/"]',c));
      const last=cols.find(c=>c.matches('.table__column--last-comment'));
      if(!title||!last)continue;
      const idx=cols.indexOf(title),avatar=cols[idx-1],count=cols[idx+1];
      if(!avatar||!count||count===last||!count.matches('.table__column--width-small'))continue;
      row.classList.add('sgm-discussion-row','sgm-thread-row');row.classList.toggle('sgm-thread-deals',location.pathname.startsWith('/discussions/deals')||!!row.closest('.sgm-deal-widget'));row.parentElement?.classList.add('sgm-discussion-card');
      row.closest('.table')?.classList.add('sgm-discussion-table');
      avatar.classList.add('sgm-thread-avatar');title.classList.add('sgm-thread-title');count.classList.add('sgm-thread-count');
      count.dataset.sgmNumeric=String(/^\s*[\d,]+\s*$/.test(count.textContent));
    }
    for(const a of qa('a[href$="/discussions/new"],a[href*="/discussions/new?"]')){
      if(!a.closest('header,footer,.nav__row')&&!isAd(a))a.classList.add('sgm-new-discussion');
    }
  }
  function messageRows(){
    if(!/^\/messages(?:\/|$)/.test(location.pathname))return;
    const contextLink='a[href*="/discussion/"],a[href*="/giveaway/"],a[href*="/go/comment/"]';
    for(const n of qa('.form__submit-button,.sidebar__entry-insert,.esgst-button,button,a')){
      if(/^Mark as Read$/i.test(n.textContent.trim())&&!isAd(n))n.classList.add('sgm-message-mark-read');
    }
    for(const comment of qa('.comment')){
      if(isAd(comment))continue;
      const inner=qs(':scope > .comment__parent',comment);
      // The inbox heading can be a sibling of the comment or a child just
      // before its parent row (depending on the native/ESGST inbox layout).
      for(const prev of [comment.previousElementSibling,inner?.previousElementSibling]){
        if(!prev||prev.matches('.comment,.table,.page__heading,.comment__parent,.comment__child,.comment__children')||isAd(prev)||qs('.comment__summary,.comment__parent,.comment__child',prev))continue;
        if(prev.matches(contextLink)||qs(contextLink,prev))prev.classList.add('sgm-message-context');
      }
    }
  }
  const makeGroup=(cls,parent,before=null)=>{const n=el('div',cls+' sgm-generated');parent.insertBefore(n,before);return n;};
  const classText=e=>typeof e.className==='string'?e.className:'';
  // ESGST UGB inserts a bare eye icon in lists and an anchor wrapping it in giveaway details.
  const unhideAction=e=>e.matches('.fa-eye.giveaway__hide,.fa-eye.featured__giveaway__hide')||!!e.querySelector('.fa-eye.giveaway__hide,.fa-eye.featured__giveaway__hide');
  const actionLike=e=>e.matches('.giveaway__icon')||!!e.querySelector('.fa-steam,.fa-camera,.fa-search,.fa-eye-slash')||e.matches('.fa-steam,.fa-camera,.fa-search,.fa-eye-slash')||(options.esgst&&unhideAction(e));
  function moveHeadingAction(node,group){
    if(unhideAction(node)&&!node.matches('.fa-eye'))node.classList.add('sgm-unhide-wrapper');
    move(node,group);
  }
  const esm=e=>/esgst/i.test(classText(e));
  const buttonType=e=>{let t=(e.textContent||'').trim();return /^(?:[+−–-]\s*)?(Enter|Leave)(?:\s+Giveaway)?$/i.test(t);};
  function extractedHasEnded(columns, now=Date.now()){
    if(!columns)return false;
    const time=[...columns.children].find(n=>!n.matches('.giveaway__column--width-fill,.sgm-creator,.sgm-restrictions')&&(n.matches('.sgm-date')||qs('.fa-clock-o,.fa-clock',n)||/^(?:Ended|Ends|Starts)\b/i.test(n.textContent.trim())));
    if(!time)return false;
    const label=time.textContent.trim();
    if(/\bended\b/i.test(label))return true;
    if(!/\b(?:ends|remaining)\b/i.test(label)||/\bstarts?\b/i.test(label))return false;
    const stamp=Number(qs('[data-timestamp]',time)?.getAttribute('data-timestamp'));
    return Number.isFinite(stamp)&&stamp>0&&stamp*1000<=now;
  }
  function reconcileCard(outer){
    const row=qs('.giveaway__row-inner-wrap',outer),summary=qs('.giveaway__summary',row||outer),heading=qs('.giveaway__heading',summary||outer);
    if(!row||!summary||!heading||isAd(outer))return;
    outer.classList.add('sgm-card');
    if(options.esgst&&(outer.closest('.esgst-popup-scrollable')||new URLSearchParams(location.search).get('esgst')==='ge')){
      outer.classList.add('sgm-extracted-card');
      const parent=outer.parentElement;
      if(parent&&parent.parentElement?.closest('.esgst-popup-scrollable')&&!isAd(parent))parent.classList.add('sgm-extracted-wrapper');
    }
    for(const n of qa(':scope > .giveaway__heading__thin',heading)){
      n.classList.toggle('sgm-points',/^\(\s*[\d,.]+\s*P\s*\)$/i.test(n.textContent.trim()));
      n.classList.toggle('sgm-copies',/copies?/i.test(n.textContent));
    }
    const actions=qs('.sgm-actions',heading)||makeGroup('sgm-actions',heading);
    const art=qs('.giveaway_image_thumbnail,.giveaway__image-thumbnail',row);
    if(art){art.classList.add('sgm-art');if(art.parentNode!==summary)move(art,summary,heading.nextSibling);}
    if(options.esgst&&art){
      const categories=qs('.esgst-gc-panel',summary);
      if(categories&&art.nextElementSibling!==categories)move(categories,summary,art.nextSibling);
    }
    const rating=qs('.sgm-rating',summary)||makeGroup('sgm-rating',summary,qs('.esgst-gc-panel',summary)?.nextSibling||art?.nextSibling||heading.nextSibling);
    const tags=qs('.sgm-tags',summary)||makeGroup('sgm-tags',summary,rating.nextSibling);
    const candidates=qa(':scope > *',heading).filter(e=>e!==actions&&!isAd(e));
    for(const n of candidates){
      if(actionLike(n)&&(!esm(n)||options.esgst)){moveHeadingAction(n,actions);continue;}
      if(!options.esgst||!esm(n)||n.matches('.esgst-egh-button'))continue;
      if(/esgst-(gc|gr|gcr|rating|review)/i.test(classText(n))||n.querySelector('.fa-thumbs-up,.fa-thumbs-down')||/%\s*\(?[\d,]*/.test(n.textContent)){move(n,rating);}
      else if(/esgst-(gt|gg|tag|category|genre|gc)/i.test(classText(n))||n.querySelector('.fa-tags,.fa-tag,.fa-user,.fa-trophy'))move(n,tags);
    }
    // Keep an oversized tag area expandable; do not discard any hidden tags.
    let expand=qs('.sgm-tag-toggle',summary);
    if(options.esgst&&tags.children.length){
      if(!expand){expand=button('Expand ESGST tags','Show tags','sgm-btn sgm-tag-toggle sgm-generated');tags.after(expand);expand.onclick=()=>{const open=tags.classList.toggle('sgm-tags-expanded');expand.textContent=open?'Fewer tags':'Show tags';expand.setAttribute('aria-expanded',String(open));};}
      expand.hidden=tags.scrollHeight<=tags.clientHeight&&!tags.classList.contains('sgm-tags-expanded');
    }
    const columns=qs('.giveaway__columns:not(.esgst-giveaway-panel):not(.esgst-gv-icons)',summary),links=qs('.giveaway__links',summary);
    outer.classList.toggle('sgm-extracted-ended',outer.classList.contains('sgm-extracted-card')&&extractedHasEnded(columns));
    const creator=qs('.giveaway__username',summary),avatar=qs(outer.classList.contains('sgm-extracted-card')?'.giveaway_image_avatar,.giveaway__image-avatar,.featured_giveaway_image_avatar':'.giveaway_image_avatar,.giveaway__image-avatar',row);
    if(creator&&avatar&&!isAd(avatar)&&!isAd(creator)){
      avatar.classList.add('sgm-creator-avatar');
      let identity=creator.closest('.sgm-creator-id');
      if(!identity){
        identity=el('span','sgm-creator-id sgm-generated');
        creator.before(identity);
        move(avatar,identity);
        move(creator,identity);
      }else if(avatar.parentElement!==identity)move(avatar,identity,creator);
    }
    if(options.esgst&&outer.classList.contains('sgm-extracted-card')&&columns&&creator&&!columns.contains(creator)){
      const creatorWrapper=creator.closest('.giveaway__column--width-fill,.esgst-gv-creator');
      if(creatorWrapper&&summary.contains(creatorWrapper)&&!creatorWrapper.contains(columns))move(creatorWrapper,columns);
    }
    const bottom=qs('.sgm-bottom',summary)||makeGroup('sgm-bottom',summary);
    const info=qs('.sgm-info',bottom)||makeGroup('sgm-info',bottom);
    const entryWrap=qs('.sgm-enter-actions',bottom)||makeGroup('sgm-enter-actions',bottom);
    // Keep original native columns (and their ESGST insertions) together. Only
    // restriction chips are grouped; their anchors, tooltips and events remain live.
    if(columns&&columns.parentElement!==info)move(columns,info);
    if(links&&links.parentElement!==info)move(links,info);
    if(columns){
      const restrictions=qs(':scope > .sgm-restrictions',columns)||makeGroup('sgm-restrictions',columns);
      for(const n of qa(':scope > *',columns)){
        if(n===restrictions||isAd(n))continue;
        if(n.matches('.giveaway__column--width-fill')||(creator&&n.contains(creator))){n.classList.add('sgm-creator');continue;}
        if(qs('.fa-clock-o,.fa-clock',n)||/remaining/i.test(n.textContent)&&qs('[data-timestamp]',n)){n.classList.add('sgm-date');continue;}
        if(/giveaway__column--(?:contributor-level|group|whitelist|region|invite|wishlist)/i.test(classText(n))||/^(?:contributor level|group|whitelist|region restricted|invite only|wishlist)/i.test(n.getAttribute('title')||'')){
          n.classList.add('sgm-restriction');move(n,restrictions);
        }
      }
    }
    // Entries and comments use the original links: no second comments button.
    if(links)for(const n of qa('a[href]',links)){
      const entry=/entr(?:y|ies)/i.test(n.textContent)||/\/entries\/?(?:[?#]|$)/.test(n.getAttribute('href')||'');
      const comment=/comments?/i.test(n.textContent)||!!qs('.fa-comment,.fa-comments,.fa-comment-o,.fa-comments-o',n);
      n.classList.toggle('sgm-entry-count',entry);
      n.classList.toggle('sgm-comment-count',!entry&&comment);
      const numeric=/^[\d,.]+$/.test(n.textContent.trim());
      n.classList.toggle('sgm-count-numeric',numeric);
    }
    // ESGST/native entry buttons: decorate the actual clickable element, never create a fake action.
    if(options.esgst){
      for(const control of qa('.esgst-gp-button,.esgst-elgb-button',row)){
        if(control.closest('.lightbox,.giveaway__description-panel')||isAd(control))continue;
        if(!entryWrap.contains(control))move(control,entryWrap);
      }
    }
    const all=qa('button,a,div,span',row).filter(n=>!n.closest('.esgst-gp-button,.esgst-elgb-button')&&buttonType(n)&&!n.classList.contains('sgm-generated')&&!isAd(n));
    const entries=all.filter(n=>!all.some(c=>c!==n&&n.contains(c))).map(n=>{
      const hit=n.closest('button,a,[role=button],.giveaway__quick-entry-btn,[class*="esgst-button"],[class*="esgst-elgb"]');
      return hit&&row.contains(hit)&&!hit.contains(entryWrap)?hit:n;
    });
    for(const n of new Set(entries)){
      if(!options.esgst&&(esm(n)||n.closest('[class*="esgst-"]')))continue;
      n.classList.add('sgm-enter-button');const entering=/\bEnter\b/i.test(n.textContent)&&!/Leave/i.test(n.textContent);
      n.classList.toggle('sgm-enter-active',entering);n.classList.toggle('sgm-entry-has-icon',n.matches('.fa,svg')||!!qs('.fa,svg',n));
      n.setAttribute('aria-label',entering?'Enter giveaway':'Leave giveaway');
      if(!entryWrap.contains(n)&&!n.contains(entryWrap)&&!n.closest('.giveaway__quick-entry-wrap')&&(!n.parentElement||n.parentElement.children.length<=1||n.matches('button,a,[role=button]')))move(n,entryWrap);
    }
    // Preserve native quick entry controls even when there is no ESGST button.
    const quick=qs('.giveaway__quick-entry-wrap',row);
    if(quick&&!entryWrap.contains(quick)&&!quick.contains(entryWrap))move(quick,entryWrap,entryWrap.firstChild);
    if(quick){
      for(const n of qa('.giveaway__quick-entry-btn',quick)){
        if(isAd(n))continue;
        const desc=n.matches('.giveaway__quick-entry-btn--description')||!!qs('.fa-align-left',n);
        if(desc){n.classList.add('sgm-description-control');n.setAttribute('aria-label','View description');}
        else if(n.matches('.giveaway__quick-entry-btn--enter'))n.setAttribute('aria-label','Enter giveaway');
        else if(n.matches('.giveaway__quick-entry-btn--leave'))n.setAttribute('aria-label','Leave giveaway');
        // Do not change native button state, disabled classes, or event callbacks.
      }
    }
  }
  // Measure cards with native quick-entry controls after reconciliation.
  // Some native/add-on wrappers retain desktop sizing despite the mobile flex
  // rules; reserve the actual rendered control height without touching state.
  function reserveCombinedActionHeight(){
    const groups=qa('.sgm-card .sgm-enter-actions:has(.giveaway__quick-entry-wrap),.sgm-card .sgm-enter-actions:has(.esgst-elgb-desc-shortcut),.sgm-card .sgm-enter-actions:has(.esgst-gp-button):has(.esgst-elgb-button)');
    const measurements=[];
    for(const group of groups){
      if(!group.getClientRects().length)continue;
      const top=group.getBoundingClientRect().top;
      let bottom=top;
      for(const control of qa('.giveaway__quick-entry-btn,.sgm-enter-button,.esgst-gp-button,.esgst-elgb-button,.esgst-button',group)){
        if(!control.getClientRects().length)continue;
        const rect=control.getBoundingClientRect();
        if(rect.height>0)bottom=Math.max(bottom,rect.bottom);
      }
      measurements.push([group,Math.ceil(Math.max(0,bottom-top))+'px']);
    }
    for(const [group,height] of measurements){
      if(group.style.getPropertyValue('--sgm-action-min-height')!==height)group.style.setProperty('--sgm-action-min-height',height);
    }
  }
  function compactGroupLabels(){
    // Work on native links, never replace the link or its icon. Only edit text.
    for(const [node] of groupLabelEdits)if(!node.isConnected)groupLabelEdits.delete(node);
    for(const link of qa('.featured__columns a[href]')){
      if(isAd(link))continue;
      let url;
      try{url=new URL(link.href,location.href);}catch{continue;}
      if(url.origin!==location.origin||!/^\/giveaway\/[^/]+\/[^/]+\/groups\/?$/.test(url.pathname))continue;
      const walker=document.createTreeWalker(link,NodeFilter.SHOW_TEXT);
      const labelNodes=[];
      for(let node=walker.nextNode();node;node=walker.nextNode()){
        if(!node.nodeValue.trim()||node.parentElement?.closest('i,svg,.fa,[aria-hidden="true"],script,style'))continue;
        labelNodes.push(node);
      }
      if(!labelNodes.length||labelNodes.map(node=>node.nodeValue.trim()).join(' ')==='Groups')continue;
      for(const [index,node] of labelNodes.entries()){
        const before=node.nodeValue;
        const replacement=index===0?before.replace(/^(\s*)[\s\S]*?(\s*)$/,'$1Groups$2'):'';
        if(before===replacement)continue;
        groupLabelEdits.set(node,{original:before,replacement});
        node.nodeValue=replacement;
      }
    }
  }
  function featuredDetail(){
    const detail=/^\/giveaway\//.test(location.pathname);
    root.classList.toggle('sgm-giveaway-detail',detail);
    if(!detail){restoreGroupLabels();return;}
    compactGroupLabels();
    for(const heading of qa('.featured__outer-wrap:not(.featured__outer-wrap--home) .featured__heading')){
      if(isAd(heading))continue;
      const group=qs(':scope > .sgm-detail-actions',heading)||makeGroup('sgm-detail-actions',heading);
      for(const node of qa(':scope > *',heading)){
        if(node!==group&&actionLike(node)&&(!esm(node)||options.esgst))moveHeadingAction(node,group);
        else if(node!==group&&!isAd(node))node.classList.toggle('sgm-detail-points',/^\(\s*[\d,.]+\s*P\s*\)$/i.test(node.textContent.trim()));
      }
      // Move the existing cover link out of its desktop-only wrapper. The
      // original anchor, artwork, events and any ownership badge remain intact.
      const featured=heading.closest('.featured__outer-wrap');
      const art=featured&&qs('.global__image-outer-wrap--game-large,.global__image-outer-wrap--game-xlarge',featured);
      if(art&&!isAd(art)&&!art.contains(heading)&&heading.parentElement){
        const source=art.parentElement;
        art.classList.add('sgm-detail-art');
        if(source!==heading.parentElement||heading.nextElementSibling!==art){
          move(art,heading.parentElement,heading.nextSibling);
          if(source&&source!==heading.parentElement&&!source.children.length&&!source.textContent.trim())source.classList.add('sgm-detail-art-source');
        }
      }
      if(options.esgst&&art){
        const categories=qs('.esgst-gc-panel',featured);
        if(categories&&art.nextElementSibling!==categories)move(categories,art.parentElement,art.nextSibling);
      }
      const columns=featured&&qs('.featured__columns:not(.esgst-giveaway-panel)',featured);
      if(columns){
        const restrictions=qs(':scope > .sgm-detail-restrictions',columns)||makeGroup('sgm-detail-restrictions',columns);
        let creator=null;
        const avatar=qs('.featured_giveaway_image_avatar',columns);
        for(const node of qa(':scope > *',columns)){
          if(node===restrictions||node===avatar||isAd(node))continue;
          const isGroup=node.matches('.featured__column--group,a[href*="/groups"]')||!!qs('a[href*="/groups"]',node);
          const nativeRestriction=/featured__column--(?:group|whitelist|region|contributor-level|invite|wishlist)/i.test(classText(node));
          if(isGroup||nativeRestriction){
            node.classList.add('sgm-detail-restriction');
            node.classList.toggle('sgm-detail-group',isGroup);
            move(node,restrictions);
            continue;
          }
          const isCreator=node.matches('.featured__column--width-fill')||!!qs('a[href*="/user/"]',node);
          const isDate=!isCreator&&(!!qs('.fa-clock-o,.fa-clock,[data-timestamp]',node)||/\b(?:remaining|ended)\b/i.test(node.textContent));
          node.classList.toggle('sgm-detail-creator',isCreator);
          node.classList.toggle('sgm-detail-date',isDate);
          if(isCreator)creator=node;
        }
        // Keep the native avatar link alongside the creator, like list cards.
        if(avatar&&creator&&!isAd(avatar)){
          const username=qs('a[href*="/user/"]:not(.featured_giveaway_image_avatar)',creator);
          if(username&&username.parentElement===creator&&avatar.nextElementSibling!==username)move(avatar,creator,username);
        }
      }
    }
  }
  function endingBanner(){
    if(location.pathname!=='/'&&!location.pathname.startsWith('/giveaways'))return;
    for(const n of qa('.featured__outer-wrap--home')){
      if(!isAd(n)&&!qs('a[href*="openid/login"]',n))n.classList.add('sgm-ending-banner');
    }
  }
  // Native lightbox, including instances placed inside a giveaway by an add-on.
  // If nested, move only the visible media viewer to the body for the duration
  // of the overlay; keep all real controls, images and their event handlers.
  const viewerPositions=new Map();
  function syncViewers(){
    let open=false;
    for(const n of qa('.lightbox')){
      if(isAd(n)||!qs('.lightbox-header',n)||!qs('.lightbox-content',n))continue;
      const visible=!n.hidden&&!n.closest('.hide,.is-hidden,.esgst-hidden,[hidden]')&&n.style.display!=='none'&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none';
      if(visible){
        open=true;
        if(n.parentElement!==document.body&&!viewerPositions.has(n)){
          const marker=document.createComment('sgm-viewer-origin');n.before(marker);viewerPositions.set(n,marker);document.body.append(n);
        }
      }else if(viewerPositions.has(n)){
        const marker=viewerPositions.get(n);viewerPositions.delete(n);if(marker.parentNode)marker.replaceWith(n);
      }
    }
    root.classList.toggle('sgm-viewer-open',open);
  }
  function restoreViewers(){
    for(const [n,marker] of viewerPositions)if(marker.parentNode)marker.replaceWith(n);
    viewerPositions.clear();root.classList.remove('sgm-viewer-open');
  }
  const viewerObserver=new MutationObserver(records=>{
    if(!mobile.matches)return;
    if(records.some(r=>r.target.nodeType===1&&(r.target.matches?.('.lightbox')||r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('.lightbox')||n.querySelector?.('.lightbox'))))))syncViewers();
    if(options.esgst&&records.some(r=>r.target.nodeType===1&&r.target.closest?.('.page__heading[data-esgst="ge"],.esgst-popup-description,[data-esgst-popup="true"]')&&r.type==='attributes'))extractorState();
  });
  function widgets(){
    for(const h of qa('.block_header')){
      const parent=h.parentElement;if(!parent||isAd(parent)||qs(':scope > .sgm-widget-toggle',h))continue;
      const title=qs('.block_header_text',h)?.textContent.trim()||'';
      if(!/Deals|Discussions|New Bundles|Happy Holidays/i.test(title))continue;
      if(/^Deals$/i.test(title))parent.classList.add('sgm-deal-widget');
      if(/^Discussions$/i.test(title)){
        parent.classList.add('sgm-discussion-widget');
        let wrapper=parent.parentElement;
        if(wrapper?.matches('.widget-container')&&qa('.block_header',wrapper).length===1)wrapper.classList.add('sgm-discussion-widget-wrap');
        while(wrapper&&!wrapper.matches('body,.widget-container,.page__inner-wrap')&&qa('.block_header',wrapper).length===1&&!isAd(wrapper)){
          wrapper.classList.add('sgm-discussion-widget-wrap');wrapper=wrapper.parentElement;
        }
      }
      const toggle=button('Collapse '+title,'▴','sgm-btn sgm-ui sgm-widget-toggle');toggle.setAttribute('aria-expanded','true');h.append(toggle);
      toggle.onclick=()=>{const closed=parent.classList.toggle('sgm-widget-collapsed');toggle.textContent=closed?'▾':'▴';toggle.setAttribute('aria-expanded',String(!closed));};
      const table=qs(':scope > .table',parent),rows=table&&qa('.table__row-outer-wrap',table);
      if(rows?.length>3&&!isAd(table)&&!qs(':scope > .sgm-widget-more',parent)){
        rows.slice(3).forEach(e=>e.classList.add('sgm-widget-extra'));table.classList.add('sgm-widget-limited');
        const more=button('Show all '+title,'Show more ▾','sgm-btn sgm-ui sgm-widget-more');parent.append(more);
        more.onclick=()=>{const limited=table.classList.toggle('sgm-widget-limited');more.textContent=limited?'Show more ▾':'Show less ▴';};
      }
    }
    for(const f of qa('.footer_column')){
      if(isAd(f)||f.dataset.sgmReady)continue;f.dataset.sgmReady='1';f.classList.add('sgm-footer-closed');const h=qs('.footer_column_heading',f);
      if(h){h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-expanded','false');const toggle=()=>{if(mobile.matches)h.setAttribute('aria-expanded',String(!f.classList.toggle('sgm-footer-closed')));};h.addEventListener('click',toggle);h.addEventListener('keydown',e=>{if(mobile.matches&&['Enter',' '].includes(e.key)){e.preventDefault();toggle();}});}
    }
  }
  // Inline images: delegate only within post content; leave linked non-image destinations alone.
  const gallery=el('div','sgm-ui sgm-image-modal');gallery.hidden=true;gallery.setAttribute('role','dialog');gallery.setAttribute('aria-modal','true');gallery.setAttribute('aria-label','Image viewer');
  const toolbar=el('div','sgm-image-toolbar'),galleryClose=button('Close image viewer','×'),original=el('a','','Open original');original.target='_blank';original.rel='noopener noreferrer';
  const stage=el('div','sgm-image-stage'),picture=el('img');picture.alt='Expanded post image';stage.append(picture);
  const nav=el('div','sgm-gallery-nav'),prev=button('Previous picture','‹'),next=button('Next picture','›'),counter=el('span');
  toolbar.append(button('Reset image zoom','↺'),original,galleryClose);toolbar.firstChild.onclick=()=>resetZoom();nav.append(prev,counter,next);gallery.append(toolbar,stage,nav);document.body.append(gallery);
  let pics=[],idx=0,zoom=1,tx=0,ty=0,oldFocus=null,oldOverflow='',touches=new Map(),lastDist=0,startX=0,startY=0,lastX=0,lastY=0;
  function transform(){picture.style.transform='translate('+tx+'px,'+ty+'px) scale('+zoom+')';}
  function resetZoom(){zoom=1;tx=ty=0;transform();}
  function paint(){const src=pics[idx];if(!src)return;picture.src=src;original.href=src;counter.textContent=(idx+1)+' / '+pics.length;prev.disabled=idx===0;next.disabled=idx===pics.length-1;resetZoom();}
  function closeGallery(){gallery.hidden=true;picture.removeAttribute('src');document.body.style.overflow=oldOverflow;touches.clear();lastDist=0;oldFocus?.focus?.({preventScroll:true});}
  function change(n){if(idx+n>=0&&idx+n<pics.length){idx+=n;paint();}}
  prev.onclick=()=>change(-1);next.onclick=()=>change(1);galleryClose.onclick=closeGallery;
  const safeURL=u=>{try{const url=new URL(u,location.href);return /^https?:$/.test(url.protocol)?url.href:null;}catch{return null;}};
  const getImage=i=>{const a=i.closest('a[href]');const href=a?.href;if(href&&/\.(jpe?g|png|gif|webp|avif|bmp)(?:[?#]|$)/i.test(href))return safeURL(href);return safeURL(i.currentSrc||i.src);};
  document.addEventListener('click',e=>{
    if(!mobile.matches||!options.inlineMedia||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const img=e.target.closest('img');if(!img||isAd(img)||img.closest('.sgm-ui,.lightbox')||img.closest('[class*="avatar"]'))return;
    const content=img.closest('.markdown,.markdown-body,.comment__description,.comment__display-state,.giveaway__description,.giveaway__description-panel,.page__description');
    if(!content||isAd(content))return;
    const a=img.closest('a[href]');if(a&&!/\.(jpe?g|png|gif|webp|avif|bmp)(?:[?#]|$)/i.test(a.href)&&a.href!==img.src)return;
    const src=getImage(img);if(!src)return;
    e.preventDefault();e.stopPropagation();
    pics=[...new Set(qa('img',content).filter(i=>!isAd(i)&&!i.closest('[class*="avatar"]')).map(getImage).filter(Boolean))];if(!pics.includes(src))pics.unshift(src);idx=pics.indexOf(src);
    oldFocus=document.activeElement;oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';gallery.hidden=false;paint();galleryClose.focus();
  },true);
  stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===1){startX=lastX=e.clientX;startY=lastY=e.clientY;lastDist=0;}});
  stage.addEventListener('pointermove',e=>{
    if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size===2){const [a,b]=[...touches.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(lastDist>0)zoom=Math.max(1,Math.min(5,zoom*d/lastDist));lastDist=d;transform();}
    else if(zoom>1){tx+=e.clientX-lastX;ty+=e.clientY-lastY;transform();}lastX=e.clientX;lastY=e.clientY;
  });
  const pointerEnd=e=>{const wasSingle=touches.size===1;touches.delete(e.pointerId);if(!touches.size){if(wasSingle&&!lastDist&&zoom===1&&Math.abs(e.clientX-startX)>65&&Math.abs(e.clientY-startY)<70&&e.type==='pointerup')change(e.clientX<startX?1:-1);lastDist=0;}};
  stage.addEventListener('pointerup',pointerEnd);stage.addEventListener('pointercancel',pointerEnd);
  stage.addEventListener('dblclick',()=>{if(zoom>1)resetZoom();else{zoom=2;transform();}});
  stage.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(1,Math.min(5,zoom*(e.deltaY<0?1.15:.87)));if(zoom===1)tx=ty=0;transform();},{passive:false});
  document.addEventListener('keydown',e=>{if(!mobile.matches)return;if(e.key==='Escape'){if(!gallery.hidden)closeGallery();else if(!modal.hidden)closeSettings();else if(root.classList.contains('sgm-drawer-open'))drawer(false);}else if(!gallery.hidden&&e.key==='ArrowLeft')change(-1);else if(!gallery.hidden&&e.key==='ArrowRight')change(1);});
  let tooltipPoint=null,tooltipFrame=0;
  function placeNativeTooltips(){
    tooltipFrame=0;
    if(!mobile.matches||!options.tooltips||!tooltipPoint)return;
    const w=window.innerWidth,h=window.innerHeight,gap=8;
    for(const tip of qa('.ui-tooltip[role="tooltip"]')){
      if(isAd(tip)||!tip.getClientRects().length)continue;
      tip.classList.add('sgm-tooltip-positioned');
      const box=tip.getBoundingClientRect();
      if(!box.width||!box.height)continue;
      const left=Math.max(gap,Math.min(tooltipPoint.x-box.width/2,w-box.width-gap));
      const above=tooltipPoint.y-box.height-gap;
      const top=Math.max(gap,Math.min(above>=gap?above:tooltipPoint.y+gap,h-box.height-gap));
      tip.style.setProperty('--sgm-tip-left',Math.round(left)+'px');
      tip.style.setProperty('--sgm-tip-top',Math.round(top)+'px');
    }
  }
  function scheduleTooltip(){if(mobile.matches&&options.tooltips&&!tooltipFrame)tooltipFrame=requestAnimationFrame(placeNativeTooltips);}
  function rememberTooltipPoint(event){
    if(!mobile.matches||!options.tooltips||!event.target.closest?.('[data-ui-tooltip],[title],[aria-describedby]'))return;
    if(event.type==='focusin'){
      const rect=event.target.getBoundingClientRect();tooltipPoint={x:rect.left+rect.width/2,y:rect.top};
    }else tooltipPoint={x:event.clientX,y:event.clientY};
    scheduleTooltip();
  }
  document.addEventListener('pointerover',rememberTooltipPoint,{capture:true,passive:true});
  document.addEventListener('pointerdown',rememberTooltipPoint,{capture:true,passive:true});
  document.addEventListener('focusin',rememberTooltipPoint,true);
  const tooltipObserver=new MutationObserver(records=>{
    if(!mobile.matches||!options.tooltips)return;
    if(records.some(r=>r.target.closest?.('.ui-tooltip[role="tooltip"]')||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('.ui-tooltip[role="tooltip"]')||n.querySelector?.('.ui-tooltip[role="tooltip"]')))))scheduleTooltip();
  });
  tooltipObserver.observe(document.body,{subtree:true,childList:true});

  // ESGST's native handlers still load and save feature settings. Only switch
  // the presentation of the two existing panes; do not clone their controls.
  const esgstSettingsPositions=new WeakMap();
  function esgstSettingsLayout(){
    if(!options.esgst)return;
    for(const split of qa('.esgst-menu-split:has(> .esgst-settings-menu):has(> .esgst-settings-menu-feature)')){
      const layer=split.closest('.esgst-menu-layer');
      if(!layer||isAd(split))continue;
      split.classList.add('sgm-esgst-settings-split');
      layer.classList.add('sgm-esgst-settings-controls');
      const popup=split.closest('.esgst-popup');
      const controls=popup&&qs(':scope > .esgst-popup-description',popup);
      controls?.classList.add('sgm-esgst-settings-controls');
      if(!qs(':scope > .sgm-esgst-back',split)){
        const back=button('Back to ESGST features','‹ All features','sgm-btn sgm-ui sgm-esgst-back');
        split.prepend(back);
        back.onclick=()=>{
          split.removeAttribute('data-sgm-esgst-detail');
          const position=esgstSettingsPositions.get(split);
          if(position){
            if(position.popup)position.popup.scrollTop=position.top;
            else window.scrollTo(0,position.top);
            position.link?.focus?.({preventScroll:true});
          }
        };
        // Preserve the native deep-linked feature on the full settings page.
        if(!popup&&new URLSearchParams(location.search).has('id')&&qs(':scope > .esgst-settings-menu-feature',split)?.children.length)split.setAttribute('data-sgm-esgst-detail','');
      }
    }
  }
  document.addEventListener('click',event=>{
    if(!mobile.matches||!options.esgst||!event.target.matches?.('.esgst-settings-feature'))return;
    const split=event.target.closest('.sgm-esgst-settings-split');
    if(!split)return;
    const detail=qs(':scope > .esgst-settings-menu-feature',split);
    if(!detail?.children.length)return;
    const popup=split.closest('.esgst-popup');
    esgstSettingsPositions.set(split,{popup,top:popup?popup.scrollTop:window.scrollY,link:event.target});
    split.setAttribute('data-sgm-esgst-detail','');
    const back=qs(':scope > .sgm-esgst-back',split);
    back?.scrollIntoView?.({block:'start'});
    back?.focus?.({preventScroll:true});
  });
  let scheduled=false, active=false, lastESGST=options.esgst;
  function scan(){
    scheduled=false;if(!mobile.matches)return;
    if(nativeNav)for(const arrow of qa('.nav__button--is-dropdown-arrow',nativeNav)){
      if(!arrow.hasAttribute('role'))arrow.setAttribute('role','button');
      if(!arrow.hasAttribute('tabindex'))arrow.tabIndex=0;
      if(!arrow.hasAttribute('aria-expanded'))arrow.setAttribute('aria-expanded','false');
    }
    sidebar();accountRows();entryRows();winnerRows();detailPageLayout();discussionRows();messageRows();updateAccount();widgets();endingBanner();featuredDetail();syncViewers();esgstSettingsLayout();
    extractorState();
    qa('.giveaway__row-outer-wrap').forEach(reconcileCard);
    reserveCombinedActionHeight();
    syncOwnership();
  }
  function schedule(){if(!scheduled&&mobile.matches){scheduled=true;requestAnimationFrame(scan);}}
  const observer=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.closest?.('.sgm-ui')&&!n.classList?.contains('sgm-generated'))||r.type==='characterData'&&!r.target.parentElement?.closest('.sgm-ui')))schedule();});
  function apply(){
    setViewport();
    modeBtn.title=options.enabled?'Switch to desktop view':'Switch to mobile view';
    modeBtn.setAttribute('aria-label',modeBtn.title);
    modeBtn.setAttribute('aria-pressed',String(options.enabled));
    root.classList.toggle('sgm-won-page',/^\/giveaways\/won\/?$/.test(location.pathname));root.classList.toggle('sgm-messages',/^\/messages(?:\/|$)/.test(location.pathname));root.classList.toggle('sgm-ending-off',!options.endingSoon);root.classList.toggle('sgm-mobile',mobile.matches);root.classList.toggle('sgm-tooltips-off',!options.tooltips);root.classList.toggle('sgm-black',options.theme==='black');root.classList.toggle('sgm-esgst',options.esgst);root.classList.toggle('sgm-epic-support',options.epic);root.classList.toggle('sgm-deals',location.pathname.startsWith('/discussions/deals')||!!qs('.page__heading__breadcrumbs a[href="/discussions/deals"]'));
    for(const [name,v,min,max] of [['g-text',options.giveawayText,12,24],['g-icon',options.giveawayIcon,24,48],['g-desc',options.giveawayDescription,12,24],['d-text',options.discussionText,12,24],['d-icon',options.discussionIcon,14,34],['deal-text',options.dealsText,12,24],['deal-icon',options.dealsIcon,14,34],['m-text',options.messageText,12,24],['m-icon',options.messageIcon,14,34]])root.style.setProperty('--sgm-'+name,Math.max(min,Math.min(max,v))+'px');
    themeBtn.textContent=options.theme==='black'?'☀':'☾';themeBtn.title=options.theme==='black'?'Switch to light theme':'Switch to black theme';
    if(mobile.matches){
      if(lastESGST!==options.esgst){observer.disconnect();restore();}
      observer.disconnect();observer.observe(document.body,{childList:true,subtree:true,characterData:true});viewerObserver.disconnect();viewerObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});active=true;scan();
    }else if(active){observer.disconnect();viewerObserver.disconnect();restoreViewers();if(!gallery.hidden)closeGallery();modal.hidden=true;drawer(false);restore();qa('.sidebar').forEach(s=>{s.classList.remove('sgm-sidebar-collapsed');syncSections(s);});active=false;}
    lastESGST=options.esgst;
  }
  apply();
  if(nativeNav)new MutationObserver(()=>{if(mobile.matches)updateAccount();}).observe(nativeNav,{subtree:true,attributes:true,attributeFilter:['class','hidden'],childList:true,characterData:true});
  // History restoration: try the saved initial scale once, then leave all native
  // zoom controls available. No CSS zoom and no permanent max/user-scalable limit.
  window.addEventListener('pagehide',()=>{if(options.enabled)rememberScale();cancelHistoryZoom();});
  let zoomRestoreTimer=0,zoomCleanupTimer=0,zoomMeta=null,zoomContent=null;
  function cancelHistoryZoom(){
    clearTimeout(zoomRestoreTimer);clearTimeout(zoomCleanupTimer);
    if(zoomMeta&&zoomMeta.isConnected&&zoomMeta.getAttribute('content')===zoomContent)zoomMeta.setAttribute('content',activeViewport);
    zoomMeta=null;zoomContent=null;
  }
  for(const event of ['pointerdown','touchstart','keydown'])window.addEventListener(event,cancelHistoryZoom,{capture:true,passive:true});
  window.addEventListener('pageshow',event=>{
    if(!options.enabled||(!event.persisted&&!historyReturn))return;
    schedule();
    const scale=rememberedScale();
    if(scale===null||!window.visualViewport){setViewport();return;}
    cancelHistoryZoom();
    activeViewport='width=device-width, initial-scale='+scale;
    setViewport();
    zoomRestoreTimer=setTimeout(()=>{
      if(!options.enabled||Math.abs(window.visualViewport.scale-scale)<0.06)return;
      const meta=qs('meta[name="viewport"]');
      if(!meta)return;
      // Some mobile engines ignore dynamic initial-scale; the temporary
      // bounds are best effort and are immediately removed.
      zoomMeta=meta;
      zoomContent='width=device-width, initial-scale='+scale+', minimum-scale='+scale+', maximum-scale='+scale;
      meta.setAttribute('content',zoomContent);
      zoomCleanupTimer=setTimeout(cancelHistoryZoom,100);
    },120);
  });
  earlyStyle?.remove();
  } catch(error) {
    earlyStyle?.remove();
    console.error('[SteamGifts Mobile 1.3.27]',error);
    const notice=document.createElement('button');
    notice.type='button';notice.textContent='Mobile layout error — tap for details';
    notice.style.cssText='position:fixed;top:0;right:0;z-index:2147483647;max-width:95vw;background:#811b1b;color:white;padding:10px;border:1px solid white;font:14px system-ui;';
    notice.onclick=()=>{notice.textContent='Mobile error: '+(error?.message||String(error));};
    (document.body||document.documentElement).append(notice);
  }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();