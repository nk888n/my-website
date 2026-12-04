"use client";

const holidayPhotos = {
  garland: "https://images.unsplash.com/photo-1765465428075-9c827adcfdc4?auto=format&fit=crop&w=1800&q=82",
  wreath: "https://images.pexels.com/photos/10447479/pexels-photo-10447479.jpeg?auto=compress&cs=tinysrgb&w=1200",
  lantern: "https://images.pexels.com/photos/9665338/pexels-photo-9665338.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ornaments: "https://images.unsplash.com/photo-1763267336186-ab34a207a499?auto=format&fit=crop&w=1000&q=82",
  tree: "https://images.pexels.com/photos/14934358/pexels-photo-14934358.jpeg?auto=compress&cs=tinysrgb&w=1200",
  gifts: "https://images.pexels.com/photos/10447479/pexels-photo-10447479.jpeg?auto=compress&cs=tinysrgb&w=1200"
};

export function PineGarland({ className = "" }) {
  return (
    <div className={`holidayPhotoGarland ${className}`} aria-hidden="true">
      <img src={holidayPhotos.garland} alt="" loading="lazy" decoding="async" />
    </div>
  );
}

export function ChristmasCorner({ className = "", image = "wreath" }) {
  const src = holidayPhotos[image] || holidayPhotos.wreath;
  return (
    <div className={`holidayPhotoCorner ${className}`} aria-hidden="true">
      <img src={src} alt="" loading="lazy" decoding="async" />
    </div>
  );
}
