import React, { useState, useEffect } from "react";
import { api, categories } from "../data.js";
import "./Admin.css";
export default function Admin({ photos, refresh, close }) {
  const [rows, R] = useState([]),
    [msg, M] = useState("");
  async function load() {
    try {
      R(await api("/api/admin/enquiries"));
    } catch (e) {
      M(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function action(fn) {
    try {
      await fn();
      M("Saved");
      await load();
      await refresh();
    } catch (e) {
      M(e.message);
    }
  }
  return (
    <section className="admin">
      <p className="eyebrow">Private workspace</p>
      <h2>Admin dashboard</h2>
      <div className="filters">
        <button onClick={close}>View website</button>
        <button
          onClick={async () => {
            try {
              await api("/api/admin/logout", "POST");
              close();
            } catch (e) {
              M(e.message);
            }
          }}
        >
          Logout
        </button>
      </div>
      <p role="status">{msg}</p>
      <h3>Publish event photography</h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget,
            d = new FormData(f),
            file = d.get("file");
          if (file.size > 5000000) {
            M("Maximum 5 MB");
            return;
          }
          const reader = new FileReader();
          reader.onload = () =>
            action(async () => {
              await api("/api/admin/photos", "POST", {
                title: d.get("title"),
                category: d.get("category"),
                data: reader.result.split(",")[1],
              });
              f.reset();
            });
          reader.readAsDataURL(file);
        }}
      >
        <label>
          Title
          <input name="title" required />
        </label>
        <label>
          Category
          <select name="category">
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Image
          <input
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
          />
        </label>
        <button className="cta">Publish photo</button>
      </form>
      <div className="tiles">
        {photos.map((p) => (
          <article className="tile" key={p.id}>
            <img className="photo" src={"/media/" + p.id} alt={p.title} />
            <p>{p.title}</p>
            <button
              onClick={() => {
                if (confirm("Delete this photo?"))
                  action(() => api("/api/admin/photos/" + p.id, "DELETE"));
              }}
            >
              Delete
            </button>
          </article>
        ))}
      </div>
      <h3>Customer enquiries ({rows.length})</h3>
      {rows.map((r) => (
        <article className="tile" key={r.id}>
          <h3>
            {r.name} · {r.event}
          </h3>
          <p>
            {r.email} · {r.phone}
          </p>
          <p>
            {r.date} · {r.venue} · {r.guests} guests · {r.budget}
          </p>
          <p>{r.message}</p>
          <label>
            Status
            <select
              value={r.status}
              onChange={(e) =>
                action(() =>
                  api("/api/admin/enquiries/" + r.id, "PATCH", {
                    status: e.target.value,
                  }),
                )
              }
            >
              {["New", "Contacted", "Quoted", "Booked", "Closed"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </article>
      ))}
    </section>
  );
}
