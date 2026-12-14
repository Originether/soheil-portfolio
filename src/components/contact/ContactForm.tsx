"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { contactSchema, submitContact, SUBJECTS, type ContactData, type ContactInput } from "@/lib/contact";
import { cn } from "@/lib/utils";

type Status = "idle" | "success" | "error";

const fieldBase =
  "peer w-full rounded-2xl border bg-bg-elev px-4 pb-3 pt-7 text-base text-fg outline-none transition-[border-color,box-shadow,background-color] duration-300 placeholder:text-transparent focus:border-fg focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--fg)_12%,transparent)]";

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      {children}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-4 top-2.5 text-xs font-medium text-fg-subtle transition-colors peer-focus:text-fg"
      >
        {label}
        {optional ? <span className="font-normal"> (optionnel)</span> : <span aria-hidden> *</span>}
      </label>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            className="mt-2 flex items-center gap-2 text-sm text-red-700 dark:text-red-400"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
              <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M8 4.5v4.5M8 11v.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ContactForm() {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const [status, setStatus] = useState<Status>("idle");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput, unknown, ContactData>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", company: "", subject: undefined, message: "", website: "" },
  });

  const onSubmit = async (data: ContactData) => {
    setStatus("idle");
    try {
      await submitContact(data);
      setStatus("success");
      reset();
    } catch {
      setStatus("error");
    }
  };

  const aria = (name: keyof ContactInput) => ({
    id: id(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
  });
  const border = (name: keyof ContactInput) =>
    errors[name] ? "border-red-600 dark:border-red-400" : "border-line hover:border-line-strong";

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div
            key="success"
            role="status"
            className="flex min-h-[28rem] flex-col items-start justify-center gap-6 rounded-3xl border border-line bg-bg-elev p-8 md:p-12"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.svg viewBox="0 0 52 52" className="size-14" aria-hidden>
              <motion.circle
                cx="26"
                cy="26"
                r="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6 }}
              />
              <motion.path
                d="M15 27l7 7 15-16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.4, delay: 0.5 }}
              />
            </motion.svg>
            <div>
              <h2 className="text-display-sm">Message envoyé</h2>
              <p className="mt-3 max-w-md text-fg-muted">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Merci, je vous réponds rapidement.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="inline-flex min-h-12 items-center rounded-full border border-line-strong px-6 text-sm hover:bg-fg hover:text-bg"
            >
              Envoyer un autre message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="grid gap-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-busy={isSubmitting}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={id("name")} label="Nom" error={errors.name?.message}>
                <input
                  {...register("name")}
                  {...aria("name")}
                  type="text"
                  autoComplete="name"
                  placeholder="Nom"
                  className={cn(fieldBase, border("name"))}
                />
              </Field>
              <Field id={id("email")} label="E-mail" error={errors.email?.message}>
                <input
                  {...register("email")}
                  {...aria("email")}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="E-mail"
                  className={cn(fieldBase, border("email"))}
                />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={id("company")} label="Entreprise" optional error={errors.company?.message}>
                <input
                  {...register("company")}
                  {...aria("company")}
                  type="text"
                  autoComplete="organization"
                  placeholder="Entreprise"
                  className={cn(fieldBase, border("company"))}
                />
              </Field>
              <Field id={id("subject")} label="Objet" error={errors.subject?.message}>
                <select
                  {...register("subject")}
                  {...aria("subject")}
                  defaultValue=""
                  className={cn(fieldBase, "appearance-none pr-10", border("subject"))}
                >
                  <option value="" disabled>
                    Sélectionnez…
                  </option>
                  {SUBJECTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <svg
                  viewBox="0 0 16 16"
                  className="pointer-events-none absolute right-4 top-7 size-4 text-fg-subtle"
                  aria-hidden
                >
                  <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </Field>
            </div>
            <Field id={id("message")} label="Message" error={errors.message?.message}>
              <textarea
                {...register("message")}
                {...aria("message")}
                rows={7}
                placeholder="Message"
                className={cn(fieldBase, "resize-y", border("message"))}
              />
            </Field>

            {/* Honeypot anti-spam : masqué aux humains, rempli par les robots */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={id("website")}>Site web (laisser vide)</label>
              <input {...register("website")} id={id("website")} type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="flex flex-col-reverse items-start gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-fg-subtle">* Champs obligatoires. Vos données ne servent qu&apos;à vous répondre.</p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="relative inline-flex min-h-12 min-w-44 items-center justify-center gap-3 overflow-hidden rounded-full bg-fg px-7 text-sm font-medium text-bg transition-[background-color,transform] hover:bg-fg/85 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isSubmitting ? (
                    <motion.span
                      key="loading"
                      className="flex items-center gap-3"
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                    >
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
                      Envoi en cours…
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                    >
                      Envoyer le message
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
            {status === "error" && (
              <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                Une erreur est survenue lors de l&apos;envoi. Réessayez ou écrivez-moi directement par e-mail.
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
