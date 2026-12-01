import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
import {sendMail} from "../../../lib/mailer";
import {business} from "../../../lib/services";
const db=()=>createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
async function audit(c,action,entity_type,entity_id,email,details={}){const {error}=await c.from("admin_audit_log").insert({action,entity_type,entity_id:String(entity_id||""),email:email||null,details});if(error)console.error("REGISTER AUDIT FAILED",error)}
const clean=v=>String(v||"").trim();
const digits=v=>clean(v).replace(/\D/g,"");
const validNaPhone=value=>{const raw=clean(value);if(!/^\+?[0-9\s().-]+$/.test(raw))return false;const d=digits(raw),n=d.length===11&&d[0]==="1"?d.slice(1):d;if(n.length!==10)return false;const area=n.slice(0,3),exchange=n.slice(3,6);return /^[2-9]\d{2}$/.test(area)&&area.slice(1)!=="11"&&/^[2-9]\d{2}$/.test(exchange)&&exchange.slice(1)!=="11";};
const siteUrl=()=>String(process.env.NEXT_PUBLIC_SITE_URL||"http://localhost:3000").replace(/\/+$/g,"");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export async function POST(req){
 try{
  const b=await req.json(),name=clean(b.name),email=clean(b.email).toLowerCase(),phone=clean(b.phone),customerId=clean(b.customerId),createNew=!!b.createNew;
  if(name.length<2||!/^\S+@\S+\.\S+$/.test(email))return NextResponse.json({error:"Please enter your full name and a valid email."},{status:400});
  const c=db();
  if(customerId){
   const {data:invited,error:ie}=await c.from("customer_profiles").select("id,name,email,phone,address,internal_notes").eq("id",customerId).maybeSingle();
   if(ie)throw ie;
   if(!invited||String(invited.email||"").trim().toLowerCase()!==email||String(invited.name||"").trim().toLowerCase()!==name.toLowerCase())
    return NextResponse.json({error:"This offer link does not match the customer profile."},{status:400});
   return NextResponse.json({ok:true,customer:invited,message:"Your VALE BEAUTY profile is connected to your special offers."});
  }
  const {data:matches,error:me}=await c.from("customer_profiles").select("id,name,email,phone,address,internal_notes").ilike("email",email).order("name");
  if(me)throw me;
  const exact=(matches||[]).find(p=>p.name.trim().toLowerCase()===name.toLowerCase());
  if(createNew&&exact)return NextResponse.json({error:"This name is already used with this email. Please enter a different name for the new customer."},{status:409});
  if(!createNew&&exact){
   if(phone&&!validNaPhone(phone))return NextResponse.json({error:"Please enter a valid 10-digit Canada or US phone number."},{status:400});
   const updateFields=phone?{phone}: {};
   let updated=exact;
   if(phone){
    const {data,error}=await c.from("customer_profiles").update(updateFields).eq("id",exact.id).select("id,name,email,phone,address,internal_notes").single();
    if(error)throw error;
    updated=data;
   }
   return NextResponse.json({ok:true,customer:updated,message:"Your VALE BEAUTY profile is ready."});
  }
  if(!validNaPhone(phone))return NextResponse.json({error:"Please enter a valid 10-digit Canada or US phone number."},{status:400});
  const {data:customer,error}=await c.from("customer_profiles").insert({name,email,phone}).select("id,name,email,phone,address,internal_notes").single();
  if(error)throw error;
  const base=siteUrl();
  const welcomeHtml=`<h2>Welcome to VALE BEAUTY VK, ${esc(customer.name)} ✨</h2><p>We’re so happy to have you with us.</p><p>Your profile is now connected to your email and phone, so any offers, gifts or winner rewards we assign to you can be used when you book.</p><p><a href="${base}/services" style="display:inline-block;background:#ad6f7c;color:#fff;text-decoration:none;padding:10px 18px;border-radius:4px">Explore Our Services</a></p><p><a href="${base}/booking" style="display:inline-block;background:#f3e7e2;color:#6d4650;text-decoration:none;padding:10px 18px;border-radius:4px">Book an Appointment</a></p><hr><p><b>VALE BEAUTY VK</b><br>${esc(business.address)}<br>${esc(business.phone)}<br><a href="mailto:${esc(business.email)}">${esc(business.email)}</a><br><a href="${base}">Visit our website</a></p>`;
  await audit(c,"customer_profile_created","customer",customer.id,customer.email,{name:customer.name,source:"register"});
  try{await sendMail({to:customer.email,subject:"Welcome to VALE BEAUTY VK ✨",html:welcomeHtml});}catch(mailError){console.error("WELCOME EMAIL FAILED:",mailError);}
  return NextResponse.json({ok:true,customer,message:"Welcome to VALE BEAUTY ✨"});
 }catch(e){console.error(e);return NextResponse.json({error:"We couldn't create your profile right now. Please try again."},{status:500})}
}
