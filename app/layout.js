import "./globals.css";

export const metadata = {
  title: "ArthSaathi — AI Financial Co-pilot for Merchants",
  description: "AI-powered financial co-pilot for Indian small businesses. Understand taxes, discover schemes, and build loan readiness with your Paytm transaction history.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>{children}</body>
    </html>
  );
}
