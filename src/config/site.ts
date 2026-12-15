export const siteConfig = {
  name: "Soheil Sharshar",
  role: "UX Designer",
  url: "https://soheilsharshar.com",
  description:
    "Portfolio of Soheil Sharshar, UX designer: user research, interface design, design fiction and product design.",
  locale: "en_US",
} as const;

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/work", label: "My Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
