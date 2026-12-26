import React from "react";
import "./Packages.css";
export default function Packages() {
  return (
    <section id="packages">
      <p className="eyebrow">Tailored to your occasion</p>
      <h2>Thoughtful packages.</h2>
      <div className="tiles">
        {[
          [
            "Essential",
            "Focused decor and coordination for intimate gatherings.",
          ],
          [
            "Signature",
            "A cohesive event concept with customised styling, vendor coordination and guest experience planning.",
          ],
          [
            "Bespoke",
            "Comprehensive planning for multi-day or large-scale celebrations, with detailed production and hospitality coordination.",
          ],
        ].map(([n, d]) => (
          <article className="tile" key={n}>
            <h3>{n}</h3>
            <p>{d}</p>
            <p>
              Custom quotation based on venue, guest count and requirements.
            </p>
            <a className="cta" href="#quote">
              Get a quote
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
