"use client";
import Link from "next/link";
import { PineGarland, ChristmasCorner } from "./ChristmasDecor";
export default function HomeHeroWithAds(){
 return <section className="homeHeroOnly holidayHeroWrap" aria-label="VALE BEAUTY Christmas">
  <PineGarland className="holidayPineGarland"/>
  <div className="holidayHeroSide holidayHeroSideLeft"><ChristmasCorner/></div>
  <div className="holidayHeroSide holidayHeroSideRight"><ChristmasCorner/></div>
  <div className="hero holidayHero">
   <img src="/services/hero.jpg" alt="VALE BEAUTY VK beauty studio"/>
   <div className="holidayHeroGlow" aria-hidden="true"></div>
   <div className="hero-content">
    <div className="gold">PRIVATE BEAUTY STUDIO · WINDSOR</div>
    <h1>Where beauty<br/>meets calm.</h1>
    <p>Personalized facial, body and beauty treatments designed around you.</p>
    <Link className="heroBtn holidayHeroBtn" href="/booking">BOOK YOUR EXPERIENCE <span aria-hidden="true">→</span></Link>
   </div>
   <div className="holidayHeroStamp" aria-hidden="true"><span>THE</span><strong>HOLIDAY<br/>GLOW</strong><i>✧</i></div>
   <div className="holidayHeroSnow" aria-hidden="true">❄</div>
  </div>
 </section>;
}