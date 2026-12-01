"use client";
import Link from "next/link";
export default function HomeHeroWithAds(){
 return <section className="homeHeroOnly" aria-label="VALE BEAUTY">
  <div className="hero">
   <img src="/services/hero.jpg" alt="VALE BEAUTY VK beauty studio"/>
   <div className="hero-content">
    <div className="gold">PRIVATE BEAUTY STUDIO</div>
    <h1>Where beauty<br/>meets calm.</h1>
    <p>Personalized facial, body and beauty treatments designed around you.</p>
    <Link className="heroBtn" href="/services">BOOK YOUR EXPERIENCE</Link>
   </div>
  </div>
 </section>;
}
