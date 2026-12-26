export const services = [
  [
    "Weddings",
    "From the first muhurtham to the final farewell, we coordinate mandap styling, floral installations, guest hospitality, catering coordination and ceremony timelines around your family traditions.",
  ],
  [
    "Birthdays",
    "Celebrate every milestone with a personalised theme, stage decor, entertainment, cake-table styling and thoughtful activities for guests of all ages.",
  ],
  [
    "Engagements",
    "Create a memorable beginning with elegant ring ceremony stages, floral backdrops, lighting, guest welcomes and seamless coordination.",
  ],
  [
    "Corporate Events",
    "Bring your organisation together with professionally coordinated conferences, launches, awards evenings, stage production and guest logistics.",
  ],
  [
    "Anniversaries",
    "Celebrate your journey with intimate dinners or grand family gatherings, personalised decor and meaningful moments.",
  ],
  [
    "Private Events",
    "From haldi and mehendi to housewarming and cradle ceremonies, we design celebrations that respect regional customs and family preferences.",
  ],
];
export const categories = services.map((s) => s[0]);
export async function api(url, method = "GET", data) {
  const r = await fetch(url, {
    method,
    credentials: "same-origin",
    ...(data
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {}),
  });
  const j = await r.json();
  if (!r.ok) throw Error(j.error || "Request failed");
  return j;
}
