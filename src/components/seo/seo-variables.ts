const SITE = "https://charlsonluxuryhotels.com";

export const seo = {
  home: {
    title: "Charleson Luxury Hotel | Luxury Hotel in Port Harcourt",

    description:
      "Experience comfort, elegance and exceptional hospitality at Charleson Luxury Hotel in Port Harcourt.",

    canonical: `${SITE}/`,

    ogImage: `${SITE}/images/og/home.jpg`,

    keywords: [
      "hotel in Port Harcourt",
      "luxury hotel Port Harcourt",
      "Charleson Luxury Hotel",
      "hotel near GRA Port Harcourt",
    ],

    schema: {
      "@context": "https://schema.org",
      "@type": "Hotel",

      name: "Charleson Luxury Hotel",

      url: SITE,

      image: `${SITE}/images/hotel.jpg`,

      address: {
        "@type": "PostalAddress",
        addressLocality: "Port Harcourt",

        addressCountry: "Nigeria",
      },
    },
  },

  rooms: {
    title: "Luxury Hotel Rooms in Port Harcourt | Charleson Luxury Hotel",

    description:
      "Book comfortable and elegant rooms at Charleson Luxury Hotel with premium hospitality in Port Harcourt.",

    canonical: `${SITE}/rooms`,

    ogImage: `${SITE}/images/og/rooms.jpg`,

    keywords: ["hotel rooms Port Harcourt", "luxury accommodation Port Harcourt"],
  },

  weddings: {
    title: "Wedding Venue in Port Harcourt | Charleson Luxury Hotel",

    description:
      "Celebrate your wedding and events at Charleson Luxury Hotel with elegant spaces and hospitality.",

    canonical: `${SITE}/weddings`,

    ogImage: `${SITE}/images/og/weddings.jpg`,
  },

  auth: {
    title: "Auth Register - Login | Charleson Luxury Hotel",
    description: "Welcome to Charleson Luxury Hotel Register or Login Your Account",
    canonical: `${SITE}/auth/register`,
    ogImage: `${SITE}/image/chillingroom3.jpg`,
  },
};
