import "./globals.css";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import StoreProvider from "../store/StoreProvider.jsx";
import Header from "../components/Header.jsx";
import LiveUpdates from "../components/LiveUpdates.jsx";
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

  const themeScript = `(function(){try{var t=localStorage.getItem("ca-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.setAttribute("data-theme",t);document.documentElement.style.colorScheme=t;}catch(e){}})();`;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning>
        <StoreProvider initialUser={user}>
          <ThemeProvider>
            <Header categories={categories} locationsData={locationsData} />
            <LiveUpdates />
            {children}
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
