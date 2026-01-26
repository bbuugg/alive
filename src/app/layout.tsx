import { Providers } from "@/components/Providers";
import type { Metadata } from "next";
import "./globals.css";
import Analytics from "@/components/Analytics";

const systemFont = {
  sans: ["system-ui", "sans-serif"],
  mono: ["monospace"],
};

export const metadata: Metadata = {
  title: "活着么",
  description: "每天签到，证明你还活着",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        style={{ fontFamily: systemFont.sans.join(", ") }}
        className={`antialiased`}
      >
        <Analytics />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
