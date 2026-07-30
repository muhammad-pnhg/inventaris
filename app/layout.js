import "./globals.css";

export const metadata = {
  title: "Sistem Inventaris Barang SD N 02 Tegalpingen",
  description: "Sistem informasi inventaris barang SD N 02 Tegalpingen.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
