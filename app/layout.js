import "./globals.css";

export const metadata = {
  title: "Sistem Inventaris Lab Komputer MI Ya Bakii Kuripan Kidul",
  description: "Prototype frontend sistem informasi inventaris laboratorium komputer.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
