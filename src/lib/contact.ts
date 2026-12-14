import { z } from "zod";

export const SUBJECTS = [
  { value: "opportunite", label: "Opportunité" },
  { value: "freelance", label: "Freelance" },
  { value: "collaboration", label: "Collaboration" },
  { value: "autre", label: "Autre" },
] as const;

type SubjectValue = (typeof SUBJECTS)[number]["value"];
const subjectValues = SUBJECTS.map((s) => s.value) as [SubjectValue, ...SubjectValue[]];

/** Schéma de validation du formulaire (messages en français). */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Indiquez votre nom (2 caractères minimum)." })
    .max(80, { error: "Votre nom est trop long (80 caractères maximum)." }),
  email: z
    .string()
    .trim()
    .min(1, { error: "Indiquez votre adresse e-mail." })
    .pipe(z.email({ error: "Cette adresse e-mail ne semble pas valide." })),
  company: z.string().trim().max(120, { error: "120 caractères maximum." }).optional(),
  subject: z.enum(subjectValues, { error: "Choisissez l'objet de votre message." }),
  message: z
    .string()
    .trim()
    .min(20, { error: "Votre message doit contenir au moins 20 caractères." })
    .max(3000, { error: "Votre message est trop long (3000 caractères maximum)." }),
  /** Honeypot anti-spam : doit rester vide (champ invisible pour les humains). */
  website: z.string().max(0).optional(),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;

/**
 * Envoi du message de contact.
 *
 * TODO: brancher un vrai service d'envoi. Cette fonction est volontairement
 * isolée : remplacez son contenu par l'un des exemples ci-dessous (voir README).
 *
 *   // Formspree
 *   const res = await fetch("https://formspree.io/f/<VOTRE_ID>", {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json", Accept: "application/json" },
 *     body: JSON.stringify(data),
 *   });
 *   if (!res.ok) throw new Error("Envoi impossible");
 *
 *   // Route API Next.js (ex. avec Resend côté serveur) : src/app/api/contact/route.ts
 *   const res = await fetch("/api/contact", { method: "POST", body: JSON.stringify(data) });
 *   if (!res.ok) throw new Error("Envoi impossible");
 */
export async function submitContact(data: ContactData): Promise<{ ok: true }> {
  // Honeypot rempli → on fait semblant de réussir sans rien envoyer.
  if (data.website) return { ok: true };
  // Simulation réseau (à supprimer une fois le vrai service branché).
  await new Promise((resolve) => setTimeout(resolve, 1400));
  return { ok: true };
}
