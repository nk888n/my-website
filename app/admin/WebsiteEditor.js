"use client";
import {useEffect,useRef,useState} from "react";

function selectorFor(el){
  if(!el||el.nodeType!==1||["HTML","BODY"].includes(el.tagName))return "";
  const parts=[];let cur=el;
  while(cur&&cur.nodeType===1&&cur.tagName!=="BODY"){
    if(cur.id){parts.unshift("#"+CSS.escape(cur.id));break}
    const parent=cur.parentElement;if(!parent)break;
    const same=[...parent.children].filter(x=>x.tagName===cur.tagName);
    parts.unshift(cur.tagName.toLowerCase()+":nth-of-type("+(same.indexOf(cur)+1)+")");
    cur=parent;
  }
  return parts.join(" > ");
}
function elementLabel(el){const text=String(el?.innerText||el?.alt||"").replace(/\s+/g," ").trim();return text.slice(0,90)||String(el?.tagName||"").toLowerCase()}
function readStyles(el){const s=el?.style||{};return{color:s.color||"",backgroundColor:s.backgroundColor||"",fontSize:s.fontSize||"",fontWeight:s.fontWeight||"",textAlign:s.textAlign||"",marginTop:s.marginTop||"",marginBottom:s.marginBottom||"",padding:s.padding||"",width:s.width||"",height:s.height||"",objectFit:s.objectFit||"",objectPosition:s.objectPosition||"",backgroundSize:s.backgroundSize||"",backgroundPosition:s.backgroundPosition||"",transform:s.transform||""}}

export default function WebsiteEditor({pin}){
 const iframeRef=useRef(null),fileRef=useRef(null),uploadKind=useRef("image"),dragRef=useRef(null),pastRef=useRef([]),futureRef=useRef([]),lastContentRef=useRef(null),suppressHistoryRef=useRef(false);
 const [page,setPage]=useState("/"),[content,setContent]=useState({pages:{},globals:{}}),[selected,setSelected]=useState(null),[saving,setSaving]=useState(false),[msg,setMsg]=useState(""),[dirty,setDirty]=useState(false),[text,setText]=useState(""),[listItem,setListItem]=useState(""),[src,setSrc]=useState(""),[href,setHref]=useState(""),[hidden,setHidden]=useState(false),[styles,setStyles]=useState(readStyles(null)),[addHtml,setAddHtml]=useState("<div style='padding:30px;text-align:center'>New section</div>"),[previewMode,setPreviewMode]=useState("desktop"),[historyVersion,setHistoryVersion]=useState(0),[frameVersion,setFrameVersion]=useState(0),[layers,setLayers]=useState([]),[sectionTemplate,setSectionTemplate]=useState("text"),[imageX,setImageX]=useState(50),[imageY,setImageY]=useState(50);

 useEffect(()=>{fetch("/api/site-content",{cache:"no-store"}).then(r=>r.json()).then(j=>{const initial=j.content||{pages:{},globals:{}};lastContentRef.current=initial;setContent(initial)}).catch(()=>{})},[]);
 useEffect(()=>{if(lastContentRef.current===null){lastContentRef.current=content;return}if(suppressHistoryRef.current){suppressHistoryRef.current=false;lastContentRef.current=content;return}if(lastContentRef.current!==content){pastRef.current=[...pastRef.current.slice(-49),lastContentRef.current];futureRef.current=[];lastContentRef.current=content;setHistoryVersion(v=>v+1)}},[content]);
 function undo(){if(!pastRef.current.length)return;const previous=pastRef.current[pastRef.current.length-1];pastRef.current=pastRef.current.slice(0,-1);futureRef.current=[content,...futureRef.current];suppressHistoryRef.current=true;lastContentRef.current=previous;setContent(previous);setDirty(true);setHistoryVersion(v=>v+1);setMsg("Change undone.")}
 function redo(){if(!futureRef.current.length)return;const next=futureRef.current[0];futureRef.current=futureRef.current.slice(1);pastRef.current=[...pastRef.current,content];suppressHistoryRef.current=true;lastContentRef.current=next;setContent(next);setDirty(true);setHistoryVersion(v=>v+1);setMsg("Change restored.")}
 useEffect(()=>{setSelected(null);setMsg("");if(iframeRef.current)iframeRef.current.src=page},[page]);

 function pageData(){return content.pages?.[page]||{elements:{},customBlocks:{}}}
 function clearOutline(doc){doc.querySelectorAll("[data-editor-selected]").forEach(x=>{x.removeAttribute("data-editor-selected");x.style.outline=""})}
 function sectionEntries(doc){const nodes=[...doc.querySelectorAll("main > section")];const counts={};return nodes.map(el=>{const base=el.id||[...el.classList].sort().join(".")||"section";counts[base]=(counts[base]||0)+1;const key=base+"::"+counts[base];el.setAttribute("data-editor-section-key",key);return{el,key}})}
 function applyPreview(){
  const doc=iframeRef.current?.contentDocument;if(!doc)return;
  const root=doc.documentElement,g=content.globals||{},map={background:"--bg",surface:"--cream",text:"--ink",muted:"--muted",primary:"--rose",accent:"--gold",border:"--line",danger:"--danger"};
  Object.entries(map).forEach(([key,varName])=>{if(g[key])root.style.setProperty(varName,g[key])});
  clearOutline(doc);
  const data=pageData();
  const sections=sectionEntries(doc);
  if(Array.isArray(data.removedSections))sections.forEach(x=>{if(data.removedSections.includes(x.key))x.el.remove()});
  if(Array.isArray(data.sectionOrder)&&data.sectionOrder.length){const byKey=new Map(sections.filter(x=>x.el.isConnected).map(x=>[x.key,x.el]));const ordered=data.sectionOrder.map(k=>byKey.get(k)).filter(Boolean);sections.forEach(x=>{if(x.el.isConnected&&!data.sectionOrder.includes(x.key))ordered.push(x.el)});const parent=sections.find(x=>x.el.isConnected)?.el.parentElement;if(parent)ordered.forEach(el=>parent.appendChild(el))}
  Object.entries(data.elements||{}).forEach(([sel,cfg])=>doc.querySelectorAll(sel).forEach(el=>{
    if(cfg.hidden===true)el.style.display="none";
    if(cfg.hidden===false)el.style.removeProperty("display");
    if(cfg.text!=null&&!["IMG","VIDEO","INPUT","TEXTAREA","SELECT","OPTION","UL","OL"].includes(el.tagName))el.textContent=cfg.text;
    if(el.tagName==="UL"||el.tagName==="OL"){el.querySelectorAll(":scope > [data-editor-list-item]").forEach(x=>x.remove());(cfg.appendListItems||[]).forEach(item=>{const li=doc.createElement("li");li.textContent=item;li.setAttribute("data-editor-list-item","true");el.appendChild(li)})}
    if(cfg.src&&(el.tagName==="IMG"||el.tagName==="VIDEO"))el.src=cfg.src;
    if(cfg.src&&cfg.styles?.backgroundImage)el.style.backgroundImage=cfg.styles.backgroundImage;
    if(cfg.href&&el.tagName==="A")el.href=cfg.href;
    if(cfg.styles)Object.entries(cfg.styles).forEach(([k,v])=>el.style[k]=v||"");
  }));
  Object.entries(data.customBlocks||{}).forEach(([sel,list])=>doc.querySelectorAll(sel).forEach(parent=>{
    parent.querySelectorAll(":scope > [data-site-custom-block]").forEach(x=>x.remove());
    (list||[]).forEach(block=>{if(!block?.html)return;const w=doc.createElement("div");w.setAttribute("data-site-custom-block",block.id||"");w.innerHTML=block.html;if(block.styles)Object.assign(w.style,block.styles);parent.appendChild(w)});
  }));
 }
 function refreshLayers(){
  const doc=iframeRef.current?.contentDocument;if(!doc)return;
  const top=sectionEntries(doc),nodes=[...doc.querySelectorAll("main h1, main h2, main h3, main img, main a, main button, main p, main [data-site-custom-block], header, footer")];
  const seen=new Set();
  const sectionLayers=top.map(x=>({selector:selectorFor(x.el),tag:"SECTION",label:elementLabel(x.el),sectionKey:x.key}));
  const other=nodes.map(el=>({selector:selectorFor(el),tag:el.tagName,label:elementLabel(el)})).filter(x=>x.selector&&!seen.has(x.selector)&&!seen.add(x.selector));
  setLayers([...sectionLayers,...other].slice(0,100));
 }
 function onLoad(){
  const doc=iframeRef.current?.contentDocument;if(!doc)return;
  applyPreview();refreshLayers();setFrameVersion(v=>v+1);
 }
 function handleCanvasPointerDown(e){
  if(e.button!==0||!selected)return;
  const doc=iframeRef.current?.contentDocument;
  const node=doc?.querySelector(selected.selector);
  if(!node||!(node===e.target||node.contains(e.target)))return;
  const rect=node.getBoundingClientRect();
  const resizing=selected.isMedia&&e.clientX>=rect.right-24&&e.clientY>=rect.bottom-24;
  e.preventDefault();e.stopPropagation();
  const start={x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,width:rect.width,height:rect.height,ox:Number(selected.x||0),oy:Number(selected.y||0)};
  dragRef.current={...start,type:resizing?"resize":"move"};
  const move=ev=>{
   const d=dragRef.current;if(!d)return;
   if(d.type==="resize"){
    const width=Math.max(40,Math.round(d.width+ev.clientX-d.x));
    const height=Math.max(30,Math.round(d.height+ev.clientY-d.y));
    node.style.width=width+"px";node.style.height=height+"px";node.style.maxWidth="none";node.style.objectFit=node.style.objectFit||"cover";
    setStyles(prev=>({...prev,width:width+"px",height:height+"px"}));
   }else{
    const x=d.ox+ev.clientX-d.x,y=d.oy+ev.clientY-d.y;
    const transform="translate("+x+"px, "+y+"px)";
    node.style.transform=transform;
    setStyles(prev=>({...prev,transform}));
    setSelected(prev=>prev?({...prev,x,y}):prev);
   }
  };
  const up=()=>{
   const d=dragRef.current;if(!d)return;
   const next={...readStyles(node),...(d.type==="resize"?{width:node.style.width,height:node.style.height}:{transform:node.style.transform})};
   setStyles(next);updateCfg({styles:next});dragRef.current=null;
   doc.removeEventListener("pointermove",move,true);doc.removeEventListener("pointerup",up,true);
  };
  doc.addEventListener("pointermove",move,true);doc.addEventListener("pointerup",up,true);
 }
 useEffect(()=>{const doc=iframeRef.current?.contentDocument;if(!doc)return;doc.addEventListener("click",handleClick,true);doc.addEventListener("pointerdown",handleCanvasPointerDown,true);return()=>{doc.removeEventListener("click",handleClick,true);doc.removeEventListener("pointerdown",handleCanvasPointerDown,true)}},[frameVersion,selected,styles,content,page]);
 function handleClick(e){
  let el=e.target?.closest?.("*");if(!el||el.closest("[data-site-editor-ignore]"))return;
  const item=el.closest("li");const list=el.closest("ul,ol");if(item)el=item;else if(list)el=list;
  // Let service-card disclosure arrows work inside the editor preview.
  // The user can then select and edit the revealed detail text normally.
  if(el.closest(".cardactions .arrow"))return;
  // Keep the homepage offer close control interactive in the editor preview.
  // Closing the popup reveals the page underneath so its background image can be selected.
  const offerClose=el.closest(".offerPopupClose");
  if(offerClose){
    e.preventDefault();e.stopPropagation();
    const backdrop=offerClose.closest(".offerPopupBackdrop");
    if(backdrop)backdrop.remove();
    return;
  }
  e.preventDefault();e.stopPropagation();
  const sel=selectorFor(el);if(!sel)return;
  const cfg=pageData().elements?.[sel]||{};
  const savedTransform=cfg.styles?.transform||"";
  const match=/translate\(\s*(-?[\d.]+)px\s*,\s*(-?[\d.]+)px\s*\)/.exec(savedTransform);
  const computed=el.ownerDocument.defaultView.getComputedStyle(el);
  const isBackgroundMedia=!!computed.backgroundImage&&computed.backgroundImage!=="none";
  const isMedia=["IMG","VIDEO"].includes(el.tagName)||isBackgroundMedia;
  setSelected({selector:sel,tag:el.tagName,label:elementLabel(el),isMedia,isBackgroundMedia,x:match?Number(match[1]):0,y:match?Number(match[2]):0});
  setText(cfg.text!=null?cfg.text:(el.tagName==="IMG"?el.alt||"":el.tagName==="VIDEO"?"":el.innerText||""));setListItem("");
  const bgMatch=computed.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
  setSrc(cfg.src||el.currentSrc||el.src||(bgMatch?bgMatch[1]:""));setHref(cfg.href||el.href||"");setHidden(cfg.hidden===true);const nextStyles={...readStyles(el),...(cfg.styles||{})};setStyles(nextStyles);const pos=String(nextStyles.objectPosition||"50% 50%").match(/([\d.]+)%?\s+([\d.]+)%?/);if(pos){setImageX(Math.max(0,Math.min(100,Number(pos[1]))));setImageY(Math.max(0,Math.min(100,Number(pos[2]))))}
  clearOutline(el.ownerDocument);el.setAttribute("data-editor-selected","true");el.style.outline="2px solid #b88b6a";el.style.resize="both";el.style.overflow="auto";el.style.maxWidth="none";
 }
 function updateCfg(patch){
  if(!selected)return;
  setContent(prev=>{
   const pages={...(prev.pages||{})},current={...(pages[page]||{})},elements={...(current.elements||{})};
   elements[selected.selector]={...(elements[selected.selector]||{}),...patch};
   pages[page]={...current,elements};
   return {...prev,pages};
  });
  setDirty(true);
 }
 useEffect(()=>{if(iframeRef.current?.contentDocument){applyPreview();refreshLayers()}},[content,page]);
 function updateGlobal(k,v){setContent(prev=>({...prev,globals:{...(prev.globals||{}),[k]:v}}));const root=iframeRef.current?.contentDocument?.documentElement;if(root){const map={background:"--bg",surface:"--cream",text:"--ink",muted:"--muted",primary:"--rose",accent:"--gold",border:"--line",danger:"--danger"};if(map[k])root.style.setProperty(map[k],v)}setDirty(true)}
 function updateStyle(k,v){const next={...styles,[k]:v};setStyles(next);const el=iframeRef.current?.contentDocument?.querySelector(selected?.selector);if(el)el.style[k]=v||"";updateCfg({styles:next})}
 function addListItem(){if(!selected||!["UL","OL"].includes(selected.tag))return;const value=listItem.trim();if(!value)return;const el=iframeRef.current?.contentDocument?.querySelector(selected.selector);if(el){const li=el.ownerDocument.createElement("li");li.textContent=value;li.setAttribute("data-editor-list-item","true");el.appendChild(li)}setContent(prev=>{const pages={...(prev.pages||{})},current={...(pages[page]||{})},elements={...(current.elements||{})},cfg={...(elements[selected.selector]||{})};cfg.appendListItems=[...(cfg.appendListItems||[]),value];elements[selected.selector]=cfg;pages[page]={...current,elements};return {...prev,pages}});setListItem("");setDirty(true);setMsg("List item added. Save changes to publish.")}
 function changeText(v){if(["UL","OL"].includes(selected?.tag))return;setText(v);const el=iframeRef.current?.contentDocument?.querySelector(selected?.selector);if(el&&!["IMG","VIDEO","INPUT","TEXTAREA","SELECT","OPTION"].includes(el.tagName)){if(el.children.length===0)el.textContent=v;else{const textNode=[...el.childNodes].find(n=>n.nodeType===3);if(textNode)textNode.nodeValue=v;else el.insertBefore(el.ownerDocument.createTextNode(v),el.firstChild)}}updateCfg({text:v})}
 function changeSrc(v){setSrc(v);const el=iframeRef.current?.contentDocument?.querySelector(selected?.selector);if(el&&(el.tagName==="IMG"||el.tagName==="VIDEO"))el.src=v;else if(el&&selected?.isBackgroundMedia){el.style.backgroundImage=v?`url("${v}")`:"none";}updateCfg(selected?.isBackgroundMedia?{src:v,styles:{...styles,backgroundImage:v?`url("${v}")`:"none"}}:{src:v})}
 function changeHref(v){setHref(v);const el=iframeRef.current?.contentDocument?.querySelector(selected?.selector);if(el?.tagName==="A")el.href=v;updateCfg({href:v})}
 function toggleHidden(){const v=!hidden;setHidden(v);const el=iframeRef.current?.contentDocument?.querySelector(selected?.selector);if(el)el.style.display=v?"none":"";updateCfg({hidden:v})}
 function moveBy(dx,dy){const x=Number(selected?.x||0)+dx,y=Number(selected?.y||0)+dy;const next={...styles,transform:"translate("+x+"px, "+y+"px)"};setStyles(next);const el=iframeRef.current?.contentDocument?.querySelector(selected?.selector);if(el)el.style.transform=next.transform;updateCfg({styles:next});setSelected(s=>({...s,x,y}))}
 function startDrag(e){
  if(!selected||e.button!==0)return;e.preventDefault();
  const start={x:e.clientX,y:e.clientY,ox:selected.x||0,oy:selected.y||0};dragRef.current=start;
  const move=ev=>{const d=dragRef.current;if(!d)return;const x=d.ox+ev.clientX-d.x,y=d.oy+ev.clientY-d.y;const next={...styles,transform:"translate("+x+"px, "+y+"px)"};setStyles(next);setSelected(s=>({...s,x,y}));const el=iframeRef.current?.contentDocument?.querySelector(selected.selector);if(el)el.style.transform=next.transform;updateCfg({styles:next})};
  const up=()=>{dragRef.current=null;window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up)};
  window.addEventListener("pointermove",move);window.addEventListener("pointerup",up);
 }
 async function save(){
  setSaving(true);setMsg("");
  try{const r=await fetch("/api/admin/site-content",{method:"POST",headers:{"content-type":"application/json","x-admin-pin":pin},body:JSON.stringify({content})});const j=await r.json();if(!r.ok)throw Error(j.error||"Save failed");setDirty(false);setMsg("Saved ✓")}catch(e){setMsg(e.message)}finally{setSaving(false)}
 }
 function openUpload(kind){uploadKind.current=kind;fileRef.current?.click()}
 async function upload(e){
  const file=e.target.files?.[0];e.target.value="";if(!file)return;
  const isImage=uploadKind.current!=="video";
  const form=new FormData();form.append("file",file);
  if(isImage)form.append("filename",file.name.replace(/\\.[^.]+$/,""));
  setMsg(isImage?"Uploading image to GitHub…":"Uploading video…");
  try{
   const endpoint=isImage?"/api/admin/upload-image":"/api/admin/site-content/upload";
   const r=await fetch(endpoint,{method:"POST",headers:{"x-admin-pin":pin},body:form});
   const j=await r.json();if(!r.ok)throw Error(j.error||"Upload failed");
   if(uploadKind.current==="new-image"){
    setAddHtml("<section style='padding:32px 24px;text-align:center'><img src='"+j.url+"' alt='VALE BEAUTY decoration' style='display:block;width:100%;max-width:900px;height:auto;margin:0 auto;object-fit:contain'/></section>");
    setMsg("Image uploaded ✓ It is ready as a new image section. Click Add section to place it.");
   }else{
    changeSrc(j.url);
    setMsg(isImage?"Image saved to GitHub ✓ Save changes to publish the page update.":"Video uploaded ✓ Save changes to publish the page update.");
   }
  }catch(err){setMsg(err.message)}
 }
 function addBlock(){
  const parent=selected&&(selected.tag==="SECTION"||selected.tag==="MAIN")?selected.selector:"main",block={id:Date.now().toString(36)+Math.random().toString(36).slice(2),html:addHtml};
  setContent(prev=>{const pages={...(prev.pages||{})},current={...(pages[page]||{})};pages[page]={...current,customBlocks:{...(current.customBlocks||{}),[parent]:[...(current.customBlocks?.[parent]||[]),block]}};return {...prev,pages}});
  setDirty(true);setMsg("New section added. Drag it in the section list to reorder, then publish.");
 }
 function chooseTemplate(value){setSectionTemplate(value);const templates={text:"<section style='padding:64px 24px;text-align:center;background:#fbf7f3'><p style='letter-spacing:3px;color:#a96b76'>VALE BEAUTY</p><h2 style='font-size:32px;margin:12px 0'>Your beautiful headline</h2><p style='max-width:620px;margin:0 auto;line-height:1.7'>Add a short description for this section.</p></section>",image:"<section style='padding:40px 24px;display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:center;background:#fff'><img src='/services/Customized-Facial.jpeg' alt='Treatment' style='width:100%;height:320px;object-fit:cover'/><div><h2>Discover your glow</h2><p>Describe your treatment or experience here.</p></div></section>",cta:"<section style='padding:54px 24px;text-align:center;background:#f4e9e8'><h2>Ready for your self-care moment?</h2><p>Explore the VALE BEAUTY experience.</p><a href='/booking' style='display:inline-block;padding:14px 26px;background:#a96b76;color:white;text-decoration:none'>Book now</a></section>",spacer:"<div aria-hidden='true' style='height:60px'></div>"};setAddHtml(templates[value]||templates.text)}


 function updateBlockList(parent,nextList,message){setContent(prev=>{const pages={...(prev.pages||{})},current={...(pages[page]||{})},customBlocks={...(current.customBlocks||{})};customBlocks[parent]=nextList;pages[page]={...current,customBlocks};return {...prev,pages}});setDirty(true);if(message)setMsg(message)}
 function moveBlock(parent,index,delta){const list=[...(pageData().customBlocks?.[parent]||[])],to=index+delta;if(to<0||to>=list.length)return;[list[index],list[to]]=[list[to],list[index]];updateBlockList(parent,list,"Section order updated. Save changes to publish.")}
 function duplicateBlock(parent,index){const list=[...(pageData().customBlocks?.[parent]||[])],source=list[index];if(!source)return;list.splice(index+1,0,{...source,id:Date.now().toString(36)+Math.random().toString(36).slice(2)});updateBlockList(parent,list,"Section duplicated. Save changes to publish.")}
 function removeBlock(parent,index){const list=[...(pageData().customBlocks?.[parent]||[])];if(!list[index]||!window.confirm("Delete this added section?"))return;list.splice(index,1);updateBlockList(parent,list,"Section removed. Save changes to publish.")}
 function dragBlock(parent,index){dragRef.current={parent,index,type:"custom"}}
 function dropBlock(parent,index){const from=dragRef.current;if(!from||from.parent!==parent||from.type!=="custom"){dragRef.current=null;return}const list=[...(pageData().customBlocks?.[parent]||[])];const [item]=list.splice(from.index,1);list.splice(index,0,item);dragRef.current=null;updateBlockList(parent,list,"Section moved. Save changes to publish.")}
 function dragNativeSection(key){dragRef.current={type:"native",key}}
 function dropNativeSection(key){const from=dragRef.current;if(!from||from.type!=="native"||from.key===key){dragRef.current=null;return}const doc=iframeRef.current?.contentDocument;if(!doc){dragRef.current=null;return}const entries=sectionEntries(doc);const order=entries.map(x=>x.key);const a=order.indexOf(from.key),b=order.indexOf(key);if(a<0||b<0){dragRef.current=null;return}order.splice(a,1);order.splice(b,0,from.key);dragRef.current=null;setContent(prev=>{const pages={...(prev.pages||{})},current={...(pages[page]||{})};pages[page]={...current,sectionOrder:order};return{...prev,pages}});setDirty(true);setMsg("Page sections reordered. Publish to apply.")}
 function deleteSelectedSection(){if(!selected||selected.tag!=="SECTION")return;const doc=iframeRef.current?.contentDocument;if(!doc)return;const entry=sectionEntries(doc).find(x=>selectorFor(x.el)===selected.selector);if(!entry||!window.confirm("Remove this section from the page?"))return;setContent(prev=>{const pages={...(prev.pages||{})},current={...(pages[page]||{})};pages[page]={...current,removedSections:[...(current.removedSections||[]),entry.key]};return{...prev,pages}});setSelected(null);setDirty(true);setMsg("Section removed from the page. You can undo before publishing.")}
 function duplicateSelectedSection(){if(!selected||selected.tag!=="SECTION")return;const el=iframeRef.current?.contentDocument?.querySelector(selected.selector);if(!el)return;const block={id:Date.now().toString(36)+Math.random().toString(36).slice(2),html:el.outerHTML};setContent(prev=>{const pages={...(prev.pages||{})},current={...(pages[page]||{})},customBlocks={...(current.customBlocks||{})};customBlocks.main=[...(customBlocks.main||[]),block];pages[page]={...current,customBlocks};return{...prev,pages}});setDirty(true);setMsg("Section duplicated. You can reorder it in Added sections.")}

 const g=content.globals||{};
 return <section className="siteEditor">
  <div className="siteEditorHead"><div><h3>Website Editor</h3><p className="muted small">Visual design editor. Booking is intentionally protected.</p></div><div className="siteEditorActions"><span className="editorProtected">🔒 Booking protected</span><div className="editorViewSwitch"><button type="button" className={previewMode==="desktop"?"active":""} onClick={()=>setPreviewMode("desktop")}>Desktop</button><button type="button" className={previewMode==="mobile"?"active":""} onClick={()=>setPreviewMode("mobile")}>Mobile</button></div><div className="editorHistory"><button type="button" onClick={undo} disabled={!pastRef.current.length} title="Undo">↶ Undo</button><button type="button" onClick={redo} disabled={!futureRef.current.length} title="Redo">↷ Redo</button></div><select value={page} onChange={e=>setPage(e.target.value)}><option value="/">Home page</option><option value="/services">Services page</option></select><button type="button" className="textButton" onClick={()=>window.open(page,"_blank","noopener,noreferrer")}>Preview</button><button className="btn" onClick={save} disabled={saving||!dirty}>{saving?"Publishing…":"Publish changes"}</button></div></div>
  <div className="siteEditorLayout">
   <aside className="editorLayers"><div className="editorLayersHead"><h4>Page structure</h4><span>{layers.length} items</span></div><p>Choose an item to edit it in the preview.</p><div className="editorLayerList">{layers.map(item=><button type="button" key={item.selector} draggable={item.tag==="SECTION"} onDragStart={()=>item.sectionKey&&dragNativeSection(item.sectionKey)} onDragOver={e=>{if(item.tag==="SECTION")e.preventDefault()}} onDrop={()=>item.sectionKey&&dropNativeSection(item.sectionKey)} className={selected?.selector===item.selector?"active":""} onClick={()=>{const el=iframeRef.current?.contentDocument?.querySelector(item.selector);if(el)handleClick({target:el,preventDefault(){},stopPropagation(){}})}}><span className="editorLayerIcon">{item.tag==="IMG"?"▧":item.tag==="A"||item.tag==="BUTTON"?"↗":item.tag.startsWith("H")?"T":"▤"}</span><span><b>{item.label||item.tag}</b><small>{item.tag.toLowerCase()}</small></span></button>)}</div><div className="editorLayersFoot">Select text, images, buttons and sections from the page tree or directly in the preview.</div></aside>
   <div className={"siteEditorPreview "+(previewMode==="mobile"?"mobilePreview":"desktopPreview")}><iframe ref={iframeRef} title="Website visual editor" src={page} onLoad={onLoad}/></div>
   <aside className="siteEditorPanel">
    {!selected?<><div className="editorTheme"><h4>Theme</h4><p>Changes here affect the visual theme only.</p><div className="editorThemeGrid"><label>Background<input type="color" value={g.background||"#F8F1EE"} onChange={e=>updateGlobal("background",e.target.value)}/></label><label>Surface<input type="color" value={g.surface||"#FCF8F5"} onChange={e=>updateGlobal("surface",e.target.value)}/></label><label>Text<input type="color" value={g.text||"#29202A"} onChange={e=>updateGlobal("text",e.target.value)}/></label><label>Primary<input type="color" value={g.primary||"#A96B76"} onChange={e=>updateGlobal("primary",e.target.value)}/></label><label>Accent<input type="color" value={g.accent||"#B99663"} onChange={e=>updateGlobal("accent",e.target.value)}/></label><label>Border<input type="color" value={g.border||"#E7D8D2"} onChange={e=>updateGlobal("border",e.target.value)}/></label></div></div><div className="editorEmpty"><strong>Click an element</strong><span>Text, image, video, heading or button.</span><span>Booking page is not available here.</span></div><div className="editorAdd"><h4>Add section</h4><p className="muted small">Choose a ready-made section, then customize it.</p><button type="button" className="textButton" onClick={()=>openUpload("new-image")}>＋ Upload image / decoration</button><select value={sectionTemplate} onChange={e=>chooseTemplate(e.target.value)}><option value="text">Text / introduction</option><option value="image">Image + text</option><option value="cta">Call to action</option><option value="spacer">Spacing divider</option></select><details><summary>Edit section HTML</summary><textarea value={addHtml} onChange={e=>setAddHtml(e.target.value)} rows={5}/></details><button className="textButton" onClick={addBlock}>＋ Add section</button></div><div className="editorBlockManager"><h4>Sections on this page</h4><p className="muted small">Drag a section row to change its order. Use duplicate or delete on the right.</p>{Object.entries(pageData().customBlocks||{}).flatMap(([parent,blocks])=>(blocks||[]).map((block,index)=><div className="editorBlockRow" key={block.id||parent+index} draggable onDragStart={()=>dragBlock(parent,index)} onDragOver={e=>e.preventDefault()} onDrop={()=>dropBlock(parent,index)}><span className="editorDragHandle" title="Drag to reorder">⠿</span><span>{String(block.html||"New section").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,48)||"New section"}</span><div><button type="button" onClick={()=>moveBlock(parent,index,-1)} disabled={index===0}>↑</button><button type="button" onClick={()=>moveBlock(parent,index,1)} disabled={index===blocks.length-1}>↓</button><button type="button" onClick={()=>duplicateBlock(parent,index)}>＋</button><button type="button" onClick={()=>removeBlock(parent,index)}>×</button></div></div>))}{!Object.values(pageData().customBlocks||{}).some(x=>x?.length)&&<p className="muted small">No added sections yet.</p>}</div></>:<>
     <div className="editorSelected"><span>{selected.tag}</span><strong>{selected.label}</strong></div>
     {!selected.isMedia&&!["UL","OL"].includes(selected.tag)&&<label>Text<textarea rows={7} value={text} onChange={e=>changeText(e.target.value)}/></label>}
     {["UL","OL"].includes(selected.tag)&&<div className="editorAdd"><h4>Add a bullet point</h4><p className="muted small">Your existing points stay in their original order and format.</p><input value={listItem} onChange={e=>setListItem(e.target.value)} placeholder="Write one new point…"/><button className="textButton" onClick={addListItem} disabled={!listItem.trim()}>+ Add point</button></div>}
     {selected.isMedia&&<><label>{selected.tag==="IMG"?"Image":"Video"} URL<input value={src} onChange={e=>changeSrc(e.target.value)}/></label><div className="editorButtons"><button className="textButton" onClick={()=>openUpload(selected.tag==="IMG"?"image":"video")}>Change {selected.tag==="IMG"?"image":"video"}</button><button className="textButton" onClick={()=>changeSrc("")}>Remove media</button></div></>}
     {selected.tag==="A"&&<label>Link<input value={href} onChange={e=>changeHref(e.target.value)}/></label>}
     <div className="editorTwo"><label>Text color<input type="color" value={styles.color||"#000000"} onChange={e=>updateStyle("color",e.target.value)}/></label><label>Background<input type="color" value={styles.backgroundColor||"#ffffff"} onChange={e=>updateStyle("backgroundColor",e.target.value)}/></label></div>
     <div className="editorTwo"><label>Font size<input placeholder="e.g. 32px" value={styles.fontSize} onChange={e=>updateStyle("fontSize",e.target.value)}/></label><label>Weight<select value={styles.fontWeight||""} onChange={e=>updateStyle("fontWeight",e.target.value)}><option value="">Default</option><option>400</option><option>500</option><option>600</option><option>700</option></select></label></div>
     <div className="editorMove"><h4>Move & resize</h4><p className="muted small">Drag the selected item to move it. For images and blocks, drag the lower-right corner to resize; or enter exact width and height below.</p><div className="moveGrid"><button onClick={()=>moveBy(0,-10)}>↑</button><button onClick={()=>moveBy(-10,0)}>←</button><button onPointerDown={startDrag}>✥ Drag</button><button onClick={()=>moveBy(10,0)}>→</button><button onClick={()=>moveBy(0,10)}>↓</button></div></div>
     <div className="editorTwo"><label>Width<input placeholder="e.g. 100% or 320px" value={styles.width||""} onChange={e=>updateStyle("width",e.target.value)}/></label><label>Height<input placeholder="e.g. auto or 240px" value={styles.height||""} onChange={e=>updateStyle("height",e.target.value)}/></label></div>
     {selected.isMedia&&<><div className="editorTwo"><label>Image fit<select value={styles.objectFit||"cover"} onChange={e=>updateStyle("objectFit",e.target.value)}><option value="cover">Cover</option><option value="contain">Contain</option><option value="fill">Fill</option><option value="none">Original</option></select></label><label>Image position<input placeholder="50% 50%" value={styles.objectPosition||""} onChange={e=>updateStyle("objectPosition",e.target.value)}/></label></div><div className="editorImagePosition"><label>Horizontal position <strong>{imageX}%</strong><input type="range" min="0" max="100" value={imageX} onChange={e=>{const v=Number(e.target.value);setImageX(v);updateStyle("objectPosition",v+"% "+imageY+"%")}}/></label><label>Vertical position <strong>{imageY}%</strong><input type="range" min="0" max="100" value={imageY} onChange={e=>{const v=Number(e.target.value);setImageY(v);updateStyle("objectPosition",imageX+"% "+v+"%")}}/></label></div></>}
     <div className="editorButtons">{selected.tag==="SECTION"&&<><button className="textButton" onClick={duplicateSelectedSection}>Duplicate section</button><button className="textButton dangerText" onClick={deleteSelectedSection}>Delete section</button></>}<button className="textButton" onClick={toggleHidden}>{hidden?"Show element":"Hide element"}</button><button className="textButton dangerText" onClick={()=>{setSelected(null);setMsg("")}}>Done</button></div>
     <div className="editorAdd">{(selected.tag==="UL"||selected.tag==="OL")?null:<><h4>Add block after this section</h4><textarea value={addHtml} onChange={e=>setAddHtml(e.target.value)} rows={4}/><button className="textButton" onClick={addBlock}>+ Add block</button></>}</div>
    </>}
   </aside>
  </div>
  <input ref={fileRef} type="file" accept="image/*,video/*" style={{display:"none"}} onChange={upload}/>
  {msg&&<div className={msg.includes("✓")?"success":"error"} style={{marginTop:10}}>{msg}</div>}
 </section>;
}