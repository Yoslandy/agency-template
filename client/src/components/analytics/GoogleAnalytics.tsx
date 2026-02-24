/**
 * GOOGLE ANALYTICS COMPONENT
 * ==========================
 * Conditionally loads Google Analytics based on env variable.
 * 
 * Setup:
 * 1. Set VITE_GA_ID environment variable to your GA measurement ID (e.g., G-XXXXXXXXXX)
 * 2. If VITE_GA_ID is empty or not set, analytics will NOT load
 * 3. Place <GoogleAnalytics /> in your App component
 */
import { useEffect } from "react";
import { useLocation } from "wouter";

const GA_ID = import.meta.env.VITE_GA_ID;

export function GoogleAnalytics() {
  const [location] = useLocation();

  useEffect(() => {
    if (!GA_ID) return;

    const existingScript = document.querySelector(`script[src*="googletagmanager"]`);
    if (existingScript) return;

    const script = document.createElement("script");
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    script.async = true;
    document.head.appendChild(script);

    const inlineScript = document.createElement("script");
    inlineScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${GA_ID}');
    `;
    document.head.appendChild(inlineScript);
  }, []);

  useEffect(() => {
    if (!GA_ID || !(window as any).gtag) return;
    (window as any).gtag('config', GA_ID, { page_path: location });
  }, [location]);

  return null;
}
