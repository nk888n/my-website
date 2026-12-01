"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
const KEY="vale-customer-session";
export default function RegisterClient({invite=null}){
 const[email,setEmail]=useState(invite?.email||""),[phone,setPhone]=useState(""),[name,setName]=useState(invite?.name||""),[profiles,setProfiles]=useState([]),[selected,setSelected]=useState(null),[newUser,setNewUser]=useState(false),[step,setStep]=useState(invite?.customerId?2:1),[loading,setLoading]=useState(false),[busy,setBusy]=useState(false),[msg,setMsg]=useState(""),router=useRouter();
 useEffect(()=>{if(!invite?.customerId||!invite?.email||!invite?.name)return;let dead=false;setBusy(true);setMsg("Connecting your profile and special offers…");fetch("/api/register",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({customerId:invite.customerId,email:invite.email,name:invite.name})}).then(async r=>{const j=await r.json();if(!r.ok)throw Error(j.error||"This offer link is not valid.");if(dead)return;localStorage.setItem(KEY,JSON.stringify({id:j.customer.id,name:j.customer.name,email:j.customer.email,phone:j.customer.phone||""}));window.dispatchEvent(new Event("vale-customer-session-changed"));setMsg("Your profile is connected ✨ Taking you to your special offers…");setTimeout(()=>router.push("/services"),500)}).catch(e=>{if(!dead)setMsg(e.message)}).finally(()=>{if(!dead)setBusy(false)});return()=>{dead=true}},[invite?.customerId,invite?.email,invite?.name]);
 useEffect(()=>{
  const e=email.trim().toLowerCase();
  if(!/^\\S+@\\S+\\.\\S+$/.test(e)){setProfiles([]);return}
  let dead=false;setLoading(true);
  fetch("/api/customers?"+new URLSearchParams({email:e}).toString(),{cache:"no-store"}).then(r=>r.json()).then(j=>{if(!dead)setProfiles(j.customers||[])}).catch(()=>{if(!dead)setProfiles([])}).finally(()=>{if(!dead)setLoading(false)});
  return()=>{dead=true};
 },[email,step]);
 function continueEmail(e){e.preventDefault();if(!/^\\S+@\\S+\\.\\S+$/.test(email.trim()))return setMsg("Please enter a valid email address.");setMsg("");setStep(2);}
 function choose(p){setSelected(p);setNewUser(false);setName(p.name);setMsg("");}
 function chooseNew(){setSelected(null);setNewUser(true);setName("");setMsg("");}
 async function submit(e){
  e.preventDefault();
  if(!selected&&!name.trim())return setMsg("Please choose your profile or enter your full name.");
  if(phone.replace(/\\D/g,"").length<7)return setMsg("Please enter a valid phone number.");
  setBusy(true);setMsg("");
  try{
   const r=await fetch("/api/register",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name,email,phone,createNew:newUser})}),j=await r.json();
   if(!r.ok)throw Error(j.error||"Registration failed.");
   localStorage.setItem(KEY,JSON.stringify({id:j.customer.id,name:j.customer.name,email:j.customer.email,phone:j.customer.phone||phone}));
   window.dispatchEvent(new Event("vale-customer-session-changed"));setMsg("Welcome to VALE BEAUTY ✨");setTimeout(()=>router.push("/services"),450);
  }catch(e){setMsg(e.message)}finally{setBusy(false)}
 }
 return <div className="bookingbox" style={{maxWidth:620,marginTop:28}}><form className="form" onSubmit={step===1?continueEmail:submit}>
  {step===1?<><label>Email<input required type="email" value={email} onChange={e=>{setEmail(e.target.value);setProfiles([]);setSelected(null);setNewUser(false);setName("");setMsg("");try{const raw=localStorage.getItem(KEY);if(raw&&JSON.parse(raw)?.email?.toLowerCase()!==e.target.value.trim().toLowerCase())localStorage.removeItem(KEY)}catch{}}} autoComplete="email" placeholder="you@example.com"/></label>{loading&&<p className="muted small">Checking customer profiles…</p>}{profiles.length>0&&<div className="profilePicker"><div className="fieldLabel">Existing customer profile found</div><p className="muted small">This email is already linked to the following profile(s):</p>{profiles.map(p=><button type="button" className={`profileChoice ${selected?.id===p.id?"selected":""}`} key={p.id} onClick={()=>choose(p)}><strong>{p.name}</strong><span>{p.email}</span></button>)}<button type="button" className={`profileChoice ${newUser?"selected":""}`} onClick={chooseNew}><strong>+ New Customer</strong><span>Create a separate customer profile</span></button></div>}<button className="btn" disabled={busy||loading}>Continue</button></>:<>
   {profiles.length>0&&<div className="profilePicker"><div className="fieldLabel">Choose your customer profile</div><p className="muted small">Select your existing name or choose New Customer.</p>{profiles.map(p=><button type="button" className={`profileChoice ${selected?.id===p.id?"selected":""}`} key={p.id} onClick={()=>choose(p)}><strong>{p.name}</strong><span>{p.email}</span></button>)}<button type="button" className={`profileChoice ${newUser?"selected":""}`} onClick={chooseNew}><strong>+ New Customer</strong><span>Create a separate customer profile</span></button></div>}
   {(!selected)&&<label>Full Name<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Your full name"/></label>}
   {selected&&<label>Full Name<input required value={name} readOnly autoComplete="name"/></label>}
   <label>Phone Number<input required type="tel" value={phone} onChange={e=>{setPhone(e.target.value);setMsg("")}} autoComplete="tel" placeholder="(519) 555-0123"/></label>
   <button className="btn" disabled={busy||loading||(!selected&&!name.trim())}>{busy?"Creating profile…":"Continue"}</button><button type="button" className="btn btn-secondary" onClick={()=>{setStep(1);setSelected(null);setNewUser(false);setName("");setPhone("");setMsg("")}}>Back</button>
  </>}
  {msg&&<div className={msg.toLowerCase().includes("welcome")?"success":"error"}>{msg}</div>}
 </form></div>;
}
