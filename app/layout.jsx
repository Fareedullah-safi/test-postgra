import "./globals.css";

export const metadata = {
  title: "PostgreSQL Playground",
  description: "Test a Next.js app with PostgreSQL and Tailwind CSS.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
