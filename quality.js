(()=>{
const tier=/^(?:原画|蓝光|超清|高清|标清|流畅|极速|极清|臻彩|超高清|自动|智能|[248]K|\d{3,4}P)(?:[ ·+｜|_-]*(?:\d{2,4}(?:帧|FPS|P)|[248]K|HDR|高帧率|杜比|增强|臻彩|蓝光|超清|高清|原画))*$/i;
function choose(items, preference){
 const available=items.filter(x=>!x.disabled&&!/^(自动|智能)/.test(x.name)).sort((a,b)=>a.top-b.top);
 if(preference==='best')return available[0];
 return available.find(x=>x.name===preference) ||
   available.find(x=>x.name.toUpperCase().startsWith(preference)) || available[0];
}
let settings, pending, timer;let path='',attempt=0,done=false,notice;
function report(msg){ if(!settings.notify)return;
 if(!notice?.isConnected){notice=document.createElement('div');notice.style.cssText='position:fixed;top:80px;right:16px;background:#161823;color:white;padding:8px;z-index:2147483647;pointer-events:none';document.body.append(notice)}
 notice.textContent='直播画质 · '+msg;
 clearTimeout(notice.t);notice.t=setTimeout(()=>notice.remove(),4000);
}
function find(){
 const items=[],tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(tw.nextNode()){
 const n=tw.currentNode,name=n.data.trim(),el=n.parentElement;
 if(!tier.test(name)||!el||el.closest('script,style,textarea,[contenteditable=true],[class*="chatroom"],[class*="ChatRoom"]'))continue;
 items.push({el,name,top:el.getBoundingClientRect().top,disabled:!!el.closest('[disabled],[aria-disabled=true],[class*="disabled" i]')});
 }
 return items;
}
function over(el){
 const r=el.getBoundingClientRect(),opts={bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,view:window};
 for(const type of ['pointerover','mouseover','mousemove'])el.dispatchEvent(type==='pointerover'?new PointerEvent(type,opts):new MouseEvent(type,opts));
 for(let i=0;i<4&&el;i++,el=el.parentElement)el.dispatchEvent(new MouseEvent('mouseenter',{...opts,bubbles:false}));
}
function run(){
 if(!settings?.enabled)return; if(path!==location.pathname){path=location.pathname;attempt=0;done=false}
 if(done||attempt++>16)return;
 const video=[...document.querySelectorAll('video')].sort((a,b)=>b.clientWidth-a.clientWidth)[0];
 if(!video)return;
 const rect=video.getBoundingClientRect();
 const labels=find();
 const current=labels.find(({el})=>{let r=el.getBoundingClientRect();return r.width&&r.left>=rect.left&&r.left<rect.right&&Math.abs(r.bottom-rect.bottom)<130});
 if(!current){over(video);return}
 
 over(current.el);
 pending=setTimeout(()=>{
 if(!chrome.runtime?.id||!settings.enabled||location.pathname!==path||!current.el.isConnected)return;
 const list=find();
 let parent=current.el;
 for(let i=0;i<9&&parent&&parent!==document.body;i++,parent=parent.parentElement){
 if(parent.contains(video))break;
 const options=list.filter(x=>parent.contains(x.el)&&x.el!==current.el&&x.el.getBoundingClientRect().width>0);
 if(options.length<2)continue;
 const best=choose(options,settings.quality);
 if(!best)return;
 if(best.name===current.name){done=true;report('当前为'+best.name);return}
 best.el.click();
 return;
 }
 },450)
}
const defaults={enabled:true,quality:'best',notify:true};
function apply(next){
 const restart=!settings||next.enabled!==settings.enabled||next.quality!==settings.quality;
 settings=next;
 if(!next.notify||restart)notice?.remove();
 if(!restart)return;
 clearTimeout(pending);
 clearInterval(timer);
 attempt=0;
 done=false;
 if(next.enabled){
   run();
   timer=setInterval(()=>{
     if(!chrome.runtime?.id){clearInterval(timer);return}
     run();
   },1800);
 }
}
chrome.storage.onChanged.addListener((changes,area)=>{
 if(area!=='local')return;
 const next={...defaults,...settings};
 for(const key of Object.keys(defaults)){
   if(key in changes)next[key]=changes[key].newValue??defaults[key];
 }
 apply(next);
});
chrome.storage.local.get(defaults).then(apply);
})();

