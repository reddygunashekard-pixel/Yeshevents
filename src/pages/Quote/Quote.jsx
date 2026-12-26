import React, { useState } from "react";
import { api, categories } from "../../data.js";
import "./Quote.css";
export default function Quote() {
  const [msg, S] = useState(""),
    [busy, B] = useState(false);
  return (
    <section id="quote" className="split">
      <div>
        <p className="eyebrow">Your story starts here</p>
        <h2>Let's create something beautiful.</h2>
        <p>
          Share your occasion, preferred date, venue and budget. Our team can
          review your requirements and prepare a tailored quotation.
        </p>
      </div>
      <form
        className="quote-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          B(true);
          try {
            await api(
              "/api/enquiries",
              "POST",
              Object.fromEntries(new FormData(f)),
            );
            S("Your enquiry has been received.");
            f.reset();
          } catch (e) {
            S(e.message);
          } finally {
            B(false);
          }
        }}
      >
        {[
          ["name", "Full name", "text"],
          ["email", "Email", "email"],
          ["phone", "Phone", "tel"],
          ["date", "Event date", "date"],
          ["guests", "Guest count", "number"],
          ["venue", "Venue / city", "text"],
          ["budget", "Estimated budget", "text"],
        ].map(([n, l, t]) => (
          <label key={n}>
            {l}
            <input
              name={n}
              type={t}
              required={["name", "email", "phone"].includes(n)}
            />
          </label>
        ))}
        <label>
          Event type
          <select name="event">
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Requirements
          <textarea name="message" rows="4" required />
        </label>
        <button className="cta" disabled={busy}>
          {busy ? "Submitting…" : "Request quotation"}
        </button>
        <p role="status">{msg}</p>
      </form>
    </section>
  );
}
