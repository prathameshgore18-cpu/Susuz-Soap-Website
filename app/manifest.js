export default function manifest() {
  return {
    name: "SASUZ — Ayurvedic Care",
    short_name: "SASUZ",
    description: "Handmade Ayurvedic soaps, hair care and gift hampers by Dr. Pranjal.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF5EA",
    theme_color: "#4A1418",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
