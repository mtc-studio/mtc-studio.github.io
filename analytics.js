/* Optional, cookie-free aggregate use measurements. No travel data leaves the editor. */
(() => {
  'use strict';
  const KEY = 'mtc-analytics-preference-v1';
  const HOST = 'mtc-studio.github.io';
  const modal = document.getElementById('modal');
  const heading = document.getElementById('heading');
  const panel = document.getElementById('mtc-analytics');
  const label = document.getElementById('mtc-analytics-status');
  const button = document.getElementById('mtc-analytics-settings');
  const modes = new Map([['Tren','Tren'],['Coche','Coche'],['Barco','Barco'],['Avión','Avión'],['Autobús','Autobús'],['A pie','A pie']]);
  const permitted = new Set(['Mapa personalizado','Video generado MP4','Video generado WebM','Descarga MP4 solicitada','Descarga WebM solicitada', ...Array.from(modes.values(), x => 'Transporte utilizado: '+x)]);
  let preference = null, loading = false, started = false, routeEdited = false, lastVideo = null;
  try { preference = localStorage.getItem(KEY); } catch {}
  if (preference !== 'yes' && preference !== 'no') preference = null;
  function enabled(){ return preference === 'yes' && location.hostname === HOST && navigator.doNotTrack !== '1' && navigator.globalPrivacyControl !== true; }
  function paint(){ panel.hidden = preference !== null; label.textContent = preference === 'yes' ? 'Estadísticas opcionales: activadas' : preference === 'no' ? 'Estadísticas opcionales: desactivadas' : 'Estadísticas opcionales: sin elegir'; }
  function choice(value){ preference = value; try{localStorage.setItem(KEY,value)}catch{} paint(); if(value==='yes') start(); }
  window.mtcStatsBeforeSend = (type,payload) => {
    if (!enabled() || type !== 'event' || !payload || (payload.name && !permitted.has(payload.name))) return false;
    // Never submit search/hash, individual identifiers, free text, inputs or event properties.
    const safe={...payload, url:'/',title:'MTC Studio'};
    if(safe.referrer){ try{safe.referrer=new URL(safe.referrer).origin}catch{safe.referrer=''} }
    delete safe.data; delete safe.distinctId; delete safe.id;
    return safe;
  };
  function start(){
    if(!enabled() || loading || started)return;
    loading=true;
    const script=document.createElement('script');
    script.src='https://cloud.umami.is/script.js'; script.defer=true; script.referrerPolicy='no-referrer';
    script.setAttribute('data-website-id','800b718c-e48b-4572-bc23-130c0d4c8221');
    script.setAttribute('data-domains',HOST); script.setAttribute('data-auto-track','false');
    script.setAttribute('data-exclude-search','true'); script.setAttribute('data-exclude-hash','true');
    script.setAttribute('data-do-not-track','true'); script.setAttribute('data-before-send','mtcStatsBeforeSend');
    script.addEventListener('load',()=>{loading=false;started=true;if(enabled() && window.umami?.track) try{Promise.resolve(window.umami.track()).catch(()=>{})}catch{}});
    script.addEventListener('error',()=>{loading=false;script.remove()});
    document.head.append(script);
  }
  function event(name){if(!enabled() || !permitted.has(name) || !window.umami?.track)return;try{Promise.resolve(window.umami.track(name)).catch(()=>{})}catch{}}
  function markEdited(){if(!routeEdited && enabled()){routeEdited=true;event('Mapa personalizado')}}
  document.getElementById('mtc-analytics-yes').addEventListener('click',()=>choice('yes'));
  document.getElementById('mtc-analytics-no').addEventListener('click',()=>choice('no'));
  button.addEventListener('click',()=>{panel.hidden=false;panel.scrollIntoView({block:'nearest'});document.getElementById('mtc-analytics-no').focus({preventScroll:true});});
  document.addEventListener('click',e=>{
    const target=e.target instanceof Element?e.target:null;
    if(!target)return;
    // Capture before the editor replaces buttons or closes its dialog.
    const selected=target.closest('#modal .results button, #itinerary .modes button');
    if(selected && !selected.disabled) markEdited();
    const link=target.closest('#modal a.downloadlink');
    if(link && heading.textContent==='¡Tu video está listo!'){
      const extension=link.getAttribute('download')?.split('.').pop();
      if(extension==='mp4' || extension==='webm')event('Descarga '+(extension==='mp4'?'MP4':'WebM')+' solicitada');
    }
  },true);
  const observer=new MutationObserver(()=>{
    if(!modal.open || heading.textContent!=='¡Tu video está listo!')return;
    const link=modal.querySelector('a.downloadlink');
    if(!link || link===lastVideo)return;
    lastVideo=link;
    const extension=link.getAttribute('download')?.split('.').pop();
    if(extension!=='mp4' && extension!=='webm')return;
    event('Video generado '+(extension==='mp4'?'MP4':'WebM'));
    const used=new Set();
    for(const el of document.querySelectorAll('#itinerary .modes button[aria-pressed="true"]')){
      const mode=modes.get(el.textContent.trim()); if(mode)used.add(mode);
    }
    for(const mode of used)event('Transporte utilizado: '+mode);
  });
  observer.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  paint();start();
})();
