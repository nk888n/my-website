import "./christmas-reference.css";
import "./christmas-premium.css";
import "./christmas-final.css";
import Link from "next/link";
import { business } from "../lib/services";
import OffersNavLink from "./components/OffersNavLink";
import HomeHeroWithAds from "./components/HomeHeroWithAds";
import OffersPopup from "./components/OffersPopup";
import { ChristmasCorner } from "./components/ChristmasDecor";

export default function Home() {
  return (
    <main className="container holidayHome">
      <nav className="nav holidayNav">
        <div className="brand holidayBrand">{business.name}</div>
        <div className="navlinks">
          <Link href="/services">Services</Link>
          <Link href="/booking">Booking</Link>
          <Link href="/register">Register</Link>
          <OffersNavLink />
        </div>
      </nav>

      <OffersPopup />
      <HomeHeroWithAds />

      <div className="holidayThreePineDivider" aria-hidden="true">
        <img className="holidayPineSide holidayPineSideLeft" src="https://images.unsplash.com/photo-1765465428075-9c827adcfdc4?auto=format&fit=crop&w=1800&q=82" alt="" />
        <img className="holidayPineCenter" src="https://images.unsplash.com/photo-1765465428075-9c827adcfdc4?auto=format&fit=crop&w=1800&q=82" alt="" />
        <img className="holidayPineSide holidayPineSideRight" src="https://images.unsplash.com/photo-1765465428075-9c827adcfdc4?auto=format&fit=crop&w=1800&q=82" alt="" />
      </div>

      <section className="intro holidayIntro">
        <ChristmasCorner className="holidayIntroCorner holidayIntroCornerLeft" image="wreath" />
        <ChristmasCorner className="holidayIntroCorner holidayIntroCornerRight" image="lantern" />
        <div className="gold">THE VALE EXPERIENCE</div>
        <h2>Beauty, thoughtfully personalized.</h2>
        <div className="orn holidayOrn" aria-hidden="true" />
        <p>
          A refined beauty experience with carefully selected treatments, warm attention
          and a serene atmosphere. Every appointment is designed to leave you feeling
          refreshed, radiant and cared for.
        </p>
      </section>

      <section className="section holidayTreatments">
        <ChristmasCorner className="holidayTreatmentCorner holidayTreatmentCornerLeft" image="tree" />
        <ChristmasCorner className="holidayTreatmentCorner holidayTreatmentCornerRight" image="gifts" />
        <div className="label">SIGNATURE TREATMENTS</div>
        <h2 className="holidaySectionTitle">Discover your ritual <span aria-hidden="true">♡</span></h2>
        <div className="grid">
          {[
            ["Customized Facial", "60 min", "$90", "Customized-Facial.jpeg"],
            ["Bridal Glow Package", "75 min", "$115", "Bridal-Glow-Package.jpeg"],
            ["Full Body Relaxation Massage", "90 min", "$100", "Full-Body-Relaxation-Massage.jpeg"]
          ].map(([name, duration, price, image]) => (
            <article className="card holidayCard" key={name}>
              <div className="cardimg">
                <img src={`/services/${image}`} alt={name} loading="lazy" />
                <div className="cardname">{name}</div>
              </div>
              <div className="cardbody">
                <div className="row">
                  <span>{duration}</span>
                  <span className="price">{price}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="holidayCta">
          <Link className="btn holidayViewBtn" href="/services">
            VIEW ALL SERVICES <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <div className="holidayBottom">MERRY CHRISTMAS</div>
    </main>
  );
}
