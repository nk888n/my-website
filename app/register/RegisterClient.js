"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
const KEY="vale-customer-session";
const validNaPhone=value=>{const raw=String(value||"").trim();if(!/^\+?[0-9\s().-]+$/.test(raw))return false;const d=raw.replace(/\D/g,"");const n=d.length===11&&d[0]==="1"?d.slice(1):d;if(n.length!==10)return false;const area=n.slice(0,3),exchange=n.slice(3,6);return /^[2-9]\d{2}$/.test(area)&&area.slice(1)!=="11"&&/^[2-9]\d{2}$/.test(exchange)&&exchange.slice(1)!=="11";};
export default function RegisterClient({invite=null}){
 const[email,setEmail]=useState(invite?.email||""),[phone,setPhone]=useState(""),[name,setName]=useState(invite?.name||""),[profiles,setProfiles]=useState([]),[selected,setSelected]=useState(null),[newUser,setNewUser]=useState(false),[loading,setLoading]=useState(false),[busy,setBusy]=useState(false),[msg,setMsg]=useState(""),router=useRouter();
 useEffect(()=>{if(!invite?.customerId||!invite?.email||!invite?.name)return;let dead=false;setBusy(true);setMsg("Connecting your profile and special offers…");fetch("/api/register",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({customerId:invite.customerId,email:invite.email,name:invite.name})}).then(async r=>{const j=await r.json();if(!r.ok)throw Error(j.error||"This offer link is not valid.");if(dead)return;localStorage.setItem(KEY,JSON.stringify({id:j.customer.id,name:j.customer.name,email:j.customer.email,phone:j.customer.phone||""}));window.dispatchEvent(new Event("vale-customer-session-changed"));setMsg("Your profile is connected ✨ Taking you to your special offers…");setTimeout(()=>router.push("/services"),500)}).catch(e=>{if(!dead)setMsg(e.message)}).finally(()=>{if(!dead)setBusy(false)});return()=>{dead=true}},[invite?.customerId,invite?.email,invite?.name]);
 useEffect(()=>{
  const e=email.trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(e)){setProfiles([]);setSelected(null);return}
  let dead=false;setLoading(true);
  fetch("/api/customers?"+new URLSearchParams({email:e}).toString(),{cache:"no-store"}).then(r=>r.json()).then(j=>{if(!dead)setProfiles(j.customers||[])}).catch(()=>{if(!dead)setProfiles([])}).finally(()=>{if(!dead)setLoading(false)});
  return()=>{dead=true};
 },[email]);
 function choose(p){setSelected(p);setNewUser(false);setName(p.name);setPhone(p.phone||"");setMsg("");}
 function chooseNew(){setSelected(null);setNewUser(true);setName("");setPhone("");setMsg("");}
 async function submit(e){
  e.preventDefault();
  if(!name.trim())return setMsg("Please enter your full name.");
  const needsPhone=newUser||!selected?.phone;
  if((needsPhone||phone.trim())&&!validNaPhone(phone))return setMsg("Please enter a valid 10-digit Canada or US phone number. Letters are not allowed.");
  setBusy(true);setMsg("");
  try{
   const r=await fetch("/api/register",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name,email,phone,createNew:newUser})}),j=await r.json();
   if(!r.ok)throw Error(j.error||"Registration failed.");
   localStorage.setItem(KEY,JSON.stringify({id:j.customer.id,name:j.customer.name,email:j.customer.email,phone:j.customer.phone||phone}));
   window.dispatchEvent(new Event("vale-customer-session-changed"));setMsg("Welcome to VALE BEAUTY ✨");setTimeout(()=>router.push("/services"),450);
  }catch(e){setMsg(e.message)}finally{setBusy(false)}
 }
 const validEmail=/^\S+@\S+\.\S+$/.test(email.trim());
 const showDetails=validEmail&&(selected||newUser||(!loading&&profiles.length===0));
 const showPhone=newUser||(!selected?.phone&&showDetails);
 return <div className="bookingbox" style={{maxWidth:620,marginTop:28}}><form className="form" onSubmit={submit}>
  <label>Email<input required type="email" value={email} onChange={e=>{setEmail(e.target.value);setProfiles([]);setSelected(null);setNewUser(false);setName("");setPhone("");setMsg("");try{const raw=localStorage.getItem(KEY);if(raw&&JSON.parse(raw)?.email?.toLowerCase()!==e.target.value.trim().toLowerCase())localStorage.removeItem(KEY)}catch{}}} autoComplete="email" placeholder="you@example.com"/></label>
  {loading&&<p className="muted small">Checking customer profiles…</p>}
  {validEmail&&profiles.length>0&&<div className="profilePicker"><div className="fieldLabel">Existing customer profiles</div><p className="muted small">Select your profile to fill in your name automatically.</p>{profiles.map(p=><button type="button" className={`profileChoice ${selected?.id===p.id?"selected":""}`} key={p.id} onClick={()=>choose(p)}><strong>{p.name}</strong><span>{p.email}</span></button>)}<button type="button" className={`profileChoice ${newUser?"selected":""}`} onClick={chooseNew}><strong>+ New Customer</strong><span>Create a separate customer profile</span></button></div>}
  {showDetails&&<><label>Your Name<input required value={name} readOnly={!!selected} onChange={e=>{if(!selected)setName(e.target.value)}} autoComplete="name" placeholder="Your full name"/></label>{showPhone&&<label>Phone Number<input required type="tel" value={phone} onChange={e=>{setPhone(e.target.value);setMsg("")}} autoComplete="tel" placeholder="(519) 555-0123"/>{phone.trim()&&!validNaPhone(phone)&&<p className="error">Please enter a valid 10-digit Canada or US phone number. Letters are not allowed.</p>}</label>}{!showPhone&&selected&&<label>Phone Number<input type="tel" value={phone} onChange={e=>{setPhone(e.target.value);setMsg("")}} autoComplete="tel" placeholder="(519) 555-0123"/>{phone.trim()&&!validNaPhone(phone)&&<p className="error">Please enter a valid 10-digit Canada or US phone number. Letters are not allowed.</p>}</label>}</>}
  <button className="btn" disabled={busy||loading||!validEmail||!showDetails}>{busy?"Creating profile…":"Continue"}</button>
  {msg&&<div className={msg.toLowerCase().includes("welcome")?"success":"error"}>{msg}</div>}
 </form></div>;
}
