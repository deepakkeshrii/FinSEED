import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.scss";
import { AuthProvider } from "./providers";
import { NavBar } from "../components/NavBar";
import { DisclaimerBanner } from "../components/DisclaimerBanner";

export const metadata: Metadata = {
  title: "FinSEED — Learn, Practice, Invest Smarter",
  description:
    "A stock market learning and paper-trading platform. Learn how investing works, practice with virtual money, and decide for yourself when you're ready to invest for real.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <div className="fs-page-shell">
            <DisclaimerBanner />
            <NavBar />
            <main className="fs-page-content">{children}</main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
