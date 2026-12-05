import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
import {allServices,facialTreatments,bodyTreatments,facialAddons,bodyAddons,eyebrow} from "../../../../lib/services";

export const dynamic="force-dynamic";
const db=()=>createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const authorized=req=>!!process.env.ADMIN_PIN&&req.headers.get("x-admin-pin")===process.env.ADMIN_PIN;
const allowed=new Map(allServices.map(s=>[s.id,s]));
const allowedAddons=new Map([...facialAddons.map(a=>[a.id,{...a,category:"facial"}]),...bodyAddons.map(a=>[a.id,{...a,category:"body"}])]);
const category=id=>facialTreatments.some(s=>s.id===id)?"facial":bodyTreatments.some(s=>s.id===id)?"body":id===eyebrow.id?"eyebrow":"unknown";
function prepare(body){
  const ids=Array.isArray(body.services)?body.services.map(x=>typeof x==="string"?x:x?.id):[];
  if(!ids.length||ids.some(id=>!allowed.has(id)))throw new Error("Choose at least one valid service.");
  const services=ids.map(id=>{const s=allowed.get(id);return {id:s.id,name:s.name,category:category(id),duration:Number(s.duration||0),price:Number(s.price||0),description:s.description||"",tagline:s.tagline||"",includes:Array.isArray(s.includes)?s.includes:[],free:Array.isArray(s.free)?s.free:[],image:s.image||""}});
  const serviceCategories=new Set(services.map(s=>s.category));
  const addonIds=Array.isArray(body.addons)?[...new Set(body.addons.map(String))]:[];
  if(addonIds.some(id=>!allowedAddons.has(id)))throw new Error("Choose valid package add-ons.");
  const addons=addonIds.map(id=>{const a=allowedAddons.get(id);if(!serviceCategories.has(a.category))throw new Error("Facial add-ons require a facial service, and body add-ons require a body service.");return{id:a.id,name:a.name,category:a.category,price:Number(a.price||0)}});
  const freeExtras=Array.isArray(body.free_extras)?body.free_extras.map(x=>String(x||"").trim()).filter(Boolean):[];
  const choiceGroups=Array.isArray(body.choice_groups)?body.choice_groups.map((g,i)=>{
    const type=g?.type==="service"?"service":"general";const options=Array.isArray(g?.options)?g.options.map(o=>{const serviceId=type==="service"?String(o?.service_id||""):null;const service=serviceId?allowed.get(serviceId):null;return {id:String(o?.id||"").trim(),label:type==="service"?(service?.name||""):String(o?.label||"").trim(),service_id:serviceId,free_extras:(Array.isArray(o?.free_extras)?o.free_extras:(typeof o?.free_extras_text==="string"?o.free_extras_text.split(/[\\n,]/):[])).map(x=>String(x||"").trim()).filter(Boolean),...(service?{service_name:service.name,category:category(service.id),price:Number(service.price||0),duration:Number(service.duration||0)}:{})}}).filter(o=>o.id&&o.label):[];
    if(!String(g?.title||"").trim()||options.length<2)throw new Error("Each choice group needs a title and at least two options.");
    if(options.some(o=>type==="service"&&!allowed.has(o.service_id)))throw new Error("Choose a valid VALE BEAUTY service for every OR SERVICE option.");
    const minSelect=Number.isInteger(Number(g.min_select))?Number(g.min_select):1,maxSelect=Number.isInteger(Number(g.max_select))?Number(g.max_select):1;if(minSelect<0||maxSelect<1||minSelect>maxSelect||maxSelect>options.length)throw new Error("Choice limits must be valid and cannot exceed the number of options.");if(new Set(options.map(o=>o.id)).size!==options.length)throw new Error("Each choice option must have a unique ID.");return {id:String(g.id||`choice-${i+1}`),type,title:String(g.title).trim(),min_select:minSelect,max_select:maxSelect,required:minSelect>0,options};
  }):[];
  const baseOriginal=services.reduce((n,s)=>n+s.price,0)+addons.reduce((n,a)=>n+a.price,0),baseDuration=services.reduce((n,s)=>n+s.duration,0);const choiceOriginal=choiceGroups.reduce((sum,g)=>sum+(g.type==="service"?g.options.slice().sort((a,b)=>b.price-a.price).slice(0,g.max_select).reduce((n,o)=>n+Number(o.price||0),0):0),0);const choiceDuration=choiceGroups.reduce((sum,g)=>sum+(g.type==="service"?g.options.slice().sort((a,b)=>b.duration-a.duration).slice(0,g.max_select).reduce((n,o)=>n+Number(o.duration||0),0):0),0);const original=baseOriginal+choiceOriginal,duration=baseDuration+choiceDuration;const fixedDuration=body.fixed_duration_minutes===null||body.fixed_duration_minutes===""||body.fixed_duration_minutes===undefined?null:Number(body.fixed_duration_minutes);if(fixedDuration!==null&&(!Number.isInteger(fixedDuration)||fixedDuration<1||fixedDuration>600))throw new Error("Fixed package duration must be between 1 and 600 minutes.");
  const originalPrice=Number(body.original_price??original),offerPrice=Number(body.offer_price);
  if(!Number.isFinite(offerPrice)||offerPrice<0||offerPrice>originalPrice)throw new Error("Offer price must be between $0 and the original price.");
  const startsAt=new Date(body.starts_at),endsAt=new Date(body.ends_at);
  if(!Number.isFinite(startsAt.getTime())||!Number.isFinite(endsAt.getTime())||endsAt<=startsAt)throw new Error("Choose a valid start and end date/time.");
  const duplicateCategories=["facial","body","eyebrow"].filter(k=>services.filter(s=>s.category===k).length>1);
  if(duplicateCategories.length&&!body.duplicate_confirmed)throw new Error("This package contains more than one service of the same type. Confirm the warning to continue.");
  return {title:String(body.title||"").trim(),occasion:String(body.occasion||"Special Offers").trim()||"Special Offers",free_extras:freeExtras,choice_groups:choiceGroups,short_description:String(body.short_description||"").trim(),nav_label:String(body.nav_label||"Offers").trim()||"Offers",services,addons,original_price:originalPrice,offer_price:offerPrice,total_duration_minutes:fixedDuration||duration,fixed_duration_minutes:fixedDuration,popup_image_url:body.popup_image_url||null,detail_image_url:body.detail_image_url||null,starts_at:startsAt.toISOString(),ends_at:endsAt.toISOString(),homepage_order:Math.max(1,Math.floor(Number(body.homepage_order)||1)),show_homepage:body.show_homepage===true,show_offers_page:body.show_offers_page!==false,is_active:body.is_active===true,updated_at:new Date().toISOString()};
}
export async function GET(req){
 if(!authorized(req))return NextResponse.json({error:"Access denied"},{status:403});
 try{const {data,error}=await db().from("beauty_offers").select("*").order("homepage_order").order("starts_at",{ascending:false});if(error)throw error;return NextResponse.json({offers:data||[]})}
 catch(e){console.error("ADMIN OFFERS GET",e);return NextResponse.json({error:"Unable to load offers."},{status:500})}
}
export async function POST(req){
 if(!authorized(req))return NextResponse.json({error:"Access denied"},{status:403});
 try{
  const body=await req.json();
  if(body.action==="toggle"){
   if(!body.id)return NextResponse.json({error:"Offer ID is required."},{status:400});
   const {data,error}=await db().from("beauty_offers").update({is_active:!!body.is_active,updated_at:new Date().toISOString()}).eq("id",body.id).select("*").single();
   if(error)throw error;return NextResponse.json({offer:data,message:data.is_active?"Offer activated.":"Offer deactivated."});
  }
  const value=prepare(body);
  if(!value.title)return NextResponse.json({error:"Offer Name is required."},{status:400});
  const query=body.id?db().from("beauty_offers").update(value).eq("id",body.id):db().from("beauty_offers").insert(value);
  const {data,error}=await query.select("*").single();if(error)throw error;
  return NextResponse.json({offer:data,message:"Offer saved."});
 }catch(e){console.error("ADMIN OFFERS SAVE",e);return NextResponse.json({error:e.message||"Unable to save offer."},{status:400})}
}