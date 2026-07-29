import "@/app/globals.css";

export const metadata = {
  title: "SPECTRA // Premium Avant-Garde Optics",
  description: "Experience the design and premium micro-engineering of SPECTRA, a limited series of titanium sunglasses.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
