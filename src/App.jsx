import React, { useState, useEffect, useRef } from "react";
import Home from "./pages/Home/Home.jsx";
import About from "./pages/About/About.jsx";
import Services from "./pages/Services/Services.jsx";
import Gallery from "./pages/Gallery/Gallery.jsx";
import Packages from "./pages/Packages/Packages.jsx";
import Quote from "./pages/Quote/Quote.jsx";
import Contact from "./pages/Contact/Contact.jsx";
import Admin from "./admin/Admin.jsx";
import { api } from "./data.js";
export default function App() {
  const [menu, M] = useState(false),
    [login, L] = useState(false),
    [admin, A] = useState(false),
    [photos, P] = useState([]),
    [error, E] = useState("");
  const last = useRef(0);
  async function refresh() {
    try {
      P(await api("/api/photos"));
    } catch (e) {
      E(e.message);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  const links = [
    "Home",
    "About",
    "Services",
    "Gallery",
    "Packages",
    "Quote",
    "Contact",
  ];
  return (
    <>
      <header>
        <button
          className="brand"
          aria-label="Yesh Events logo"
          onDoubleClick={() => {
            E("");
            L(true);
          }}
          onTouchEnd={() => {
            const n = Date.now();
            if (n - last.current < 350) L(true);
            last.current = n;
          }}
          onKeyDown={(e) => {
            if (e.altKey && e.key === "Enter") L(true);
          }}
        >
          <img src="/logo.svg" alt="Yesh Events" />
        </button>
        <button className="menu" aria-expanded={menu} onClick={() => M(!menu)}>
          ☰ Menu
        </button>
        <nav className={menu ? "open" : ""}>
          {links.map((x) => (
            <a
              key={x}
              href={"#" + x.toLowerCase()}
              onClick={() => {
                M(false);
                A(false);
              }}
            >
              {x}
            </a>
          ))}
        </nav>
        <a className="cta desktop" href="#quote" onClick={() => A(false)}>
          Plan your event ↗
        </a>
      </header>
      {admin ? (
        <Admin photos={photos} refresh={refresh} close={() => A(false)} />
      ) : (
        <main>
          <Home photos={photos} />
          <About />
          <Services photos={photos} />
          <Gallery photos={photos} />
          <Packages />
          <Quote />
          <Contact />
        </main>
      )}
      <footer>
        YESH EVENTS · Celebrations with soul{" "}
        <span>© {new Date().getFullYear()} Yesh Events</span>
      </footer>
      {error && <p role="alert">{error}</p>}
      {login && (
        <div className="overlay">
          <form
            className="login"
            onSubmit={async (e) => {
              e.preventDefault();
              E("");
              try {
                await api("/api/login", "POST", {
                  password: new FormData(e.currentTarget).get("password"),
                });
                L(false);
                A(true);
                window.scrollTo(0, 0);
              } catch (e) {
                E(e.message);
              }
            }}
          >
            <button
              type="button"
              className="close"
              onClick={() => {
                L(false);
                E("");
              }}
            >
              ×
            </button>
            <img src="/logo.svg" alt="Yesh Events" />
            <h2>Private admin access</h2>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                autoFocus
              />
            </label>
            <button className="cta">Unlock dashboard</button>
            {error && <p role="alert">{error}</p>}
          </form>
        </div>
      )}
    </>
  );
}
