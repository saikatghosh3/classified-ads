import "./globals.css";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import StoreProvider from "../store/StoreProvider.jsx";
import Header from "../components/Header.jsx";
import { getCategories, getLocationsData } from "../services/classifiedsApi.js";
import { getUserSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "ClassifiedAds.com",
    template: "%s | ClassifiedAds.com"
  },
  description:
    "ClassifiedAds.com is a free classified ads website for cars, jobs, real estate, and everything else."
};

export const viewport = {
  width: "device-width",
  initialScale: 1
};

export default async function RootLayout({ children }) {
  const [categories, locationsData, user] = await Promise.all([
    getCategories(),
    getLocationsData(),
    getUserSession()
  ]);

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <StoreProvider initialUser={user}>
          <ThemeProvider>
            <Header categories={categories} locationsData={locationsData} />
            {children}
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
