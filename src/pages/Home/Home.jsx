import React from "react";
import "./Home.css";
import EventPhoto from "../../components/EventPhoto.jsx";
import { samples } from "../../samplePhotos.js";
export default function Home({ photos }) {
  const photo = photos.find((x) => x.category === "Weddings");
  return (
    <section id="home" className="hero split">
      <div className="hero-copy">
        <p className="eyebrow">✦ Bespoke Indian celebrations</p>
        <h1>
          Every moment.
          <br />
          <em>A masterpiece.</em>
        </h1>
        <p>
          From the sacred rituals of a Telugu wedding to the joy of a family
          milestone, Yesh Events brings together meaningful traditions,
          beautiful settings and thoughtful planning.
        </p>
        <div className="hero-actions">
          <a className="cta" href="#quote">
            Plan your celebration ↗
          </a>
          <a className="outline" href="#services">
            Explore experiences
          </a>
        </div>
        <div className="hero-note">
          WEDDINGS &nbsp; · &nbsp; SOCIALS &nbsp; · &nbsp; CORPORATE
        </div>
      </div>
      <div className="hero-photo">
        <EventPhoto
          key={photo?.id || "sample"}
          photo={photo}
          sample={samples[0]}
          eager
        />
      </div>
    </section>
  );
}
