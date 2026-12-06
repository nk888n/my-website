"use client";
import Link from "next/link";
import { PineGarland, ChristmasCorner } from "./ChristmasDecor";

export default function HomeHeroWithAds() {
  return (
    <section className="homeHeroOnly holidayHeroWrap" aria-label="VALE BEAUTY Christmas">
      <PineGarland className="holidayPineGarland" />
      <div className="holidayHeroSide holidayHeroSideLeft">
        <ChristmasCorner image="wreath" />
      </div>
      <div className="holidayHeroSide holidayHeroSideRight">
        <ChristmasCorner image="ornaments" />
      </div>
      <div className="hero holidayHero">
        <img
          className="holidayHeroPortrait"
          src="/services/hero.jpeg"
          alt="VALE BEAUTY VK beauty professional in her studio"
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-content">
          <div className="gold">PRIVATE BEAUTY STUDIO · WINDSOR</div>
          <h1>Where beauty<br />meets calm.</h1>
          <p>Personalized facial, body and beauty treatments designed around you.</p>
          <Link className="heroBtn holidayHeroBtn" href="/booking">
            BOOK YOUR EXPERIENCE <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
