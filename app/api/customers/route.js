import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
const db=()=>createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const clean=v=>String(v||"").trim();
const digits=v=>clean(v).replace(/\\D/g,"");
export async function GET(req){
 try{
  const p=new URL(req.url).searchParams;
  const email=clean(p.get("email")).toLowerCase();
  const phone=digits(p.get("phone"));
  const name=clean(p.get("name"));
  const q=clean(p.get("q"));
  if(!email&&!phone&&!name&&!q)return NextResponse.json({customers:[]});
  const c=db();
  const found=new Map();
  if(email){
   const {data,error}=await c.from("customer_profiles").select("id,name,email,phone").ilike("email",email).order("name").limit(30);
   if(error)throw error;
   for(const row of data||[])found.set(row.id,{...row,matchedBy:["email"]});
  }
  if(phone.length>=7){
   const {data,error}=await c.from("customer_profiles").select("id,name,email,phone").not("phone","is",null).limit(500);
   if(error)throw error;
   for(const row of data||[]){
    if(digits(row.phone)===phone){
     const prior=found.get(row.id);
     found.set(row.id,{...row,matchedBy:[...(prior?.matchedBy||[]),"phone"]});
    }
   }
  }
  if(!email&&!phone){
   let query=c.from("customer_profiles").select("id,name,email,phone").order("name").limit(30);
   if(name)query=query.ilike("name",`${name}%`);
   else {const term=q.replace(/[,()]/g,"");query=query.or(`name.ilike.%${term}%,email.ilike.%${term}%`);}
   const {data,error}=await query;
   if(error)throw error;
   for(const row of data||[])found.set(row.id,{...row,matchedBy:[]});
  }
  return NextResponse.json({customers:[...found.values()]});
 }catch(e){console.error(e);return NextResponse.json({error:"Customer lookup failed."},{status:500})}
}
