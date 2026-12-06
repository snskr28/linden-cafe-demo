import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const text = DM_Sans({ subsets: ["latin"], variable: "--font-text", display: "swap" });

export const metadata = {
  title: "Linden — coffee house & bakery on Linden Row",
  description: "Slow coffee, warm bread and long breakfasts. A neighbourhood coffee house and bakery on Linden Row, roasting every Thursday.",
};

export const viewport = { themeColor: "#F1E9DC" };

const BAR = { oat: "#F1E9DC", forest: "#EEEADF", night: "#15100D" };
const boot = `(function(){try{var d=document.documentElement;d.classList.add('js');var ok={oat:1,forest:1,night:1};var q=new URLSearchParams(location.search).get('theme');var s=localStorage.getItem('linden-theme');var t=ok[q]?q:(ok[s]?s:'oat');d.dataset.theme=t;var m=document.querySelector('meta[name=theme-color]');if(m)m.content=${JSON.stringify(BAR)}[t];if(sessionStorage.getItem('linden-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('no-loader');}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="oat" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
