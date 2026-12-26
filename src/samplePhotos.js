const localPhoto = (file, title, category) => ({
  title,
  category,
  url: `/images/${file}`,
});

export const samples = [
  // 0 - Weddings
  localPhoto(
    "wedding.jpg",
    "Luxury Wedding Decoration",
    "Weddings"
  ),

  // 1 - Birthdays
  localPhoto(
    "birthday.jpg",
    "Birthday Celebration",
    "Birthdays"
  ),

  // 2 - Engagements
  localPhoto(
    "engagement.jpg",
    "Elegant Engagement Ceremony",
    "Engagements"
  ),

  // 3 - Corporate Events
  localPhoto(
    "corporate.png",
    "Professional Corporate Event",
    "Corporate Events"
  ),

  // 4 - Anniversaries
  localPhoto(
    "anniversary.jpg",
    "Elegant Anniversary Celebration",
    "Anniversaries"
  ),

  // 5 - Private Events
  localPhoto(
    "private.jpg",
    "Private Event Decoration",
    "Private Events"
  ),
];

export const servicePhotos = {
  Weddings: samples[0],
  Birthdays: samples[1],
  Engagements: samples[2],
  "Corporate Events": samples[3],
  Anniversaries: samples[4],
  "Private Events": samples[5],
};