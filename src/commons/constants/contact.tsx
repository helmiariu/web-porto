import React from "react";
import { SOCIAL_LINKS } from "@/lib/constants/socials";

export const GmailLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M24 5.457v13.914c0 .867-.67 1.586-1.5 1.586h-3.812V9.343L12 14.156 5.313 9.343v11.614H1.5c-.83 0-1.5-.72-1.5-1.586V5.457c0-.859.66-1.554 1.47-1.579L12 11.25l10.53-7.372c.81.025 1.47.72 1.47 1.579z" />
  </svg>
);

export const InstagramLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export const LinkedinLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

export const FacebookLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

export const GithubLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.197 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" />
  </svg>
);

export interface SocialCardConfig {
  id: string;
  title: string;
  description: string;
  buttonText: string;
  href: string;
  gradientClass: string;
  buttonTextColor: string;
  logo: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

export const socialCards: SocialCardConfig[] = [
  {
    id: "gmail",
    title: "Stay in Touch",
    description: "Reach out via email for inquiries or collaborations.",
    buttonText: "Go to Gmail",
    href: SOCIAL_LINKS.email,
    gradientClass: "bg-gradient-to-r from-[#9A1B1B] to-[#4C0E0E]",
    buttonTextColor: "text-[#9A1B1B] hover:bg-red-50",
    logo: GmailLogo,
  },
  {
    id: "instagram",
    title: "Follow My Journey",
    description: "Follow my creative journey.",
    buttonText: "Go to Instagram",
    href: SOCIAL_LINKS.instagram,
    gradientClass: "bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045]",
    buttonTextColor: "text-[#fd1d1d] hover:bg-orange-50",
    logo: InstagramLogo,
  },
  {
    id: "linkedin",
    title: "Let's Connect",
    description: "Connect with me professionally.",
    buttonText: "Go to Linkedin",
    href: SOCIAL_LINKS.linkedin,
    gradientClass: "bg-gradient-to-br from-[#0077b5] to-[#004182]",
    buttonTextColor: "text-[#0077b5] hover:bg-blue-50",
    logo: LinkedinLogo,
  },
  {
    id: "facebook",
    title: "Join the Fun",
    description: "Connect with me on my Facebook profile.",
    buttonText: "Go to Facebook",
    href: SOCIAL_LINKS.facebook,
    gradientClass: "bg-gradient-to-br from-[#1877F2] to-[#0d52b1]",
    buttonTextColor: "text-[#1877F2] hover:bg-blue-50",
    logo: FacebookLogo,
  },
  {
    id: "github",
    title: "Explore the Code",
    description: "Explore my open-source work.",
    buttonText: "Go to Github",
    href: SOCIAL_LINKS.github,
    gradientClass: "bg-gradient-to-br from-[#0d1117] to-[#1a202c]",
    buttonTextColor: "text-zinc-950 hover:bg-slate-100",
    logo: GithubLogo,
  },
];
