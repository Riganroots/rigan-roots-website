import "./catalog-preview.css";
export const metadata = {
  title: "Rigan Roots & Routes | Next.js development preview",
  description: "Development preview of the Rigan homepage, focused on private journeys and authentic Nepal experiences.",
  robots: { index: false, follow: false },
  icons: { icon: "/assets/images/brand/favicon-48-be0df3d644.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" as="image" href="/assets/images/treks/poon-hill.webp" fetchPriority="high" />
        <link rel="preload" as="font" href="/assets/fonts/cormorant-garamond-latin-ad07f7e30e.woff2" type="font/woff2" crossOrigin="anonymous" />
        <link rel="stylesheet" href="/styles/rigan-design.css" />
        <link rel="stylesheet" href="/styles/home.css" />
        <link rel="stylesheet" href="/styles/i18n.css" />
        <link rel="stylesheet" href="/styles/rigan-catalog.css" />
      </head>
      <body className="home-page" data-rigan-page="home">{children}</body>
    </html>
  );
}
