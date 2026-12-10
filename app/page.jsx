import NotesApp from "./notes-app";

export const metadata = {
  title: "PostgreSQL Playground",
  description: "A small local Next.js and PostgreSQL test application.",
};

export default function HomePage() {
  return <NotesApp />;
}
