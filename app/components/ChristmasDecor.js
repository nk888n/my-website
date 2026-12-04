"use client";

const holidayPhotos = {
  garland: "https://images.unsplash.com/photo-1765465428075-9c827adcfdc4?auto=format&fit=crop&w=1800&q=82",
  wreath: "https://images.unsplash.com/photo-1638951052418-31f7cd66e256?auto=format&fit=crop&w=1000&q=82",
  lantern: "https://images.unsplash.com/photo-1793562924476-fd5e52d5b8d6?auto=format&fit=crop&w=1000&q=82",
  ornaments: "https://images.unsplash.com/photo-1763267336186-ab34a207a499?auto=format&fit=crop&w=1000&q=82",
  tree: "https://images.pexels.com/photos/19536435/pexels-photo-19536435/free-photo-of-christmas-tree-and-wreath.jpeg?auto=compress&cs=tinysrgb&w=1400",
  gifts: "https://images.unsplash.com/photo-1767458478228-df9bc777e10b?auto=format&fit=crop&w=1000&q=82"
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
