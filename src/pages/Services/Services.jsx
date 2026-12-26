import React from "react";
import { services } from "../../data.js";
import EventPhoto from "../../components/EventPhoto.jsx";
import { servicePhotos } from "../../samplePhotos.js";
import "./Services.css";

export default function Services({ photos = [] }) {
  return (
    <section id="services">
      <p className="eyebrow">
        Curated experiences
      </p>

      <h2>Celebrate your way.</h2>

      <p className="section-intro">
        Every occasion has its own rhythm.
        Explore our planning, styling and
        coordination services, tailored to your
        traditions, venue and budget.
      </p>

      <div className="tiles">
        {services.map(([name, desc], i) => {
          const photo = photos.find(
            (x) => x.category === name
          );

          return (
            <article
              className="tile service"
              key={name}
            >
              <EventPhoto
                key={photo?.id || name}
                photo={photo}
                sample={servicePhotos[name]}
              />

              <div className="service-copy">
                <p className="eyebrow">
                  {String(i + 1).padStart(2, "0")}
                  {" / Experiences"}
                </p>

                <h3>{name}</h3>

                <p>{desc}</p>

                <a href="#quote">
                  Request a quote ↗
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}