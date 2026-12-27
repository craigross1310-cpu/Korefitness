import apron from "@/assets/photos/apron.jpg";
import cinqueTerre from "@/assets/photos/cinque-terre.jpg";
import departures from "@/assets/photos/departures.jpg";
import driver from "@/assets/photos/driver.jpg";
import dubai from "@/assets/photos/dubai.jpg";
import lake from "@/assets/photos/lake.jpg";
import maldives from "@/assets/photos/maldives.jpg";
import paris from "@/assets/photos/paris.jpg";
import porto from "@/assets/photos/porto.jpg";
import resort from "@/assets/photos/resort.jpg";
import santorini from "@/assets/photos/santorini.jpg";
import terminal from "@/assets/photos/terminal.jpg";
import tourneo from "@/assets/photos/tourneo.jpg";
import wing from "@/assets/photos/wing.jpg";

/** Stock photography. Sources and licences are listed in docs/photo-credits.md. */
export const photos = {
  apron, cinqueTerre, departures, driver, dubai, lake, maldives, paris, porto, resort, santorini, terminal, tourneo, wing,
};

export const destinations = [
  { name: "Santorini", country: "Greece", photo: santorini, note: "Whitewashed villages, caldera sunsets and slow evenings.", season: "May to October" },
  { name: "Maldives", country: "Indian Ocean", photo: maldives, note: "Overwater rooms and very little on the to-do list.", season: "November to April" },
  { name: "Dubai", country: "United Arab Emirates", photo: dubai, note: "Winter sun with a skyline, for couples and families.", season: "October to April" },
  { name: "Cinque Terre", country: "Italy", photo: cinqueTerre, note: "Five cliffside villages joined by one coastal train.", season: "April to October" },
  { name: "Paris", country: "France", photo: paris, note: "The long weekend that never needs an excuse.", season: "All year" },
  { name: "Porto", country: "Portugal", photo: porto, note: "Riverside dining, tiled streets and the Douro valley.", season: "March to November" },
] as const;
