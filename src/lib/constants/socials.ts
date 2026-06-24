export const SOCIAL_LINKS = {
  github: "https://github.com/helmiariu",
  linkedin: "https://www.linkedin.com/in/helmi-arimbawa-utama/",
  instagram: "https://www.instagram.com/helmiarimbawa/",
  facebook: "https://www.facebook.com/helmiarimbawa",
  figma: "https://figma.com",
};

// Base64 encoding of "me@helmiari.my.id" to hide from regex scanners
const OBFUSCATED_FALLBACK = "bWVAaGVsbWlhcmkubXkuaWQ=";

export function getFallbackEmail(): string {
  if (typeof window === "undefined" || typeof window.atob === "undefined") {
    return "";
  }
  return window.atob(OBFUSCATED_FALLBACK);
}

let emailPromise: Promise<string> | null = null;

export function fetchEmailWithCache(): Promise<string> {
  if (typeof window === "undefined") {
    return Promise.resolve("#");
  }

  // 1. Check session storage cache
  const cached = sessionStorage.getItem("cached_site_email");
  if (cached) {
    return Promise.resolve(cached);
  }

  // 2. Reuse current active promise if another component is fetching
  if (!emailPromise) {
    emailPromise = fetch("/api/get-email")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch email");
        return res.json();
      })
      .then((data) => {
        if (data.email) {
          sessionStorage.setItem("cached_site_email", data.email);
          return data.email;
        }
        throw new Error("No email found in API response");
      })
      .catch((err) => {
        console.error("Dynamic email fetch error:", err);
        emailPromise = null; // reset to allow retries
        return getFallbackEmail();
      });
  }

  return emailPromise;
}
