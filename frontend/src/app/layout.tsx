import Header from "@/components/Header";
import "./globals.css";

export const metadata = { title: "会議室・備品予約" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <Header />
        <main className="mx-auto max-w-5xl space-y-4 p-4">{children}</main>
      </body>
    </html>
  );
}
