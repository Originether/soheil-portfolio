export const siteConfig = {
  name: "Soheil Sharshar",
  role: "UX Designer",
  url: "https://soheilsharshar.com",
  description:
    "Portfolio de Soheil Sharshar, UX designer : recherche utilisateur, design d'interfaces, design fiction et design produit.",
  locale: "fr_FR",
} as const;

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/work", label: "My Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
