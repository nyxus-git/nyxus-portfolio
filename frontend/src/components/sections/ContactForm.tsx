"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { sendContactMessage, type About, type ContactFormData } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  subject: z.string().optional(),
  message: z.string().min(10, { message: "Message must be at least 10 characters." }),
});
type Values = z.infer<typeof schema>;

const FIELDS = [
  { name: "name", label: "Name", type: "text", auto: "name" },
  { name: "email", label: "Email", type: "email", auto: "email" },
  { name: "subject", label: "Subject (optional)", type: "text", auto: "off" },
  { name: "message", label: "Message", type: "area", auto: "off" },
] as const;

export function ContactForm({ about }: { about: About | null }) {
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  async function send(values: Values) {
    setStatus(null);
    try {
      const res = await sendContactMessage(values as ContactFormData);
      setStatus({ ok: true, text: res.message || "Your message has been sent." });
      reset();
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : "Failed to send your message. Please try again." });
    }
  }

  const links = [
    ["GitHub", about?.github_url ?? "https://github.com/nyxus-git"],
    ["LinkedIn", about?.linkedin_url ?? "https://www.linkedin.com/in/nyxus-link/"],
    ["X", about?.twitter_url ?? "https://x.com/NyxusXplore"],
    ["YouTube", about?.youtube_url ?? "https://www.youtube.com/@nyxus-linux"],
    ["LeetCode", about?.leetcode_url ?? "https://leetcode.com/u/nyxus-dsa/"],
  ];

  return (
    <section id="contact" className="band wrap sec">
      <div className="split">
        <div>
          <h2 className="h2">Contact</h2>
          <p className="small mt-3">{about?.phone ?? "+91 9356216808"}</p>
          <p className="small">{about?.location ?? "Pune, Maharashtra"}</p>
          <ul className="mt-3">
            {links.map(([name, url]) => (
              <li key={name}><a className="link small inline-block py-1" href={url} target="_blank" rel="noreferrer">{name}</a></li>
            ))}
          </ul>
        </div>
        <form onSubmit={handleSubmit(send)} noValidate className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((f) => {
            const error = errors[f.name]?.message;
            const props = {
              id: f.name,
              className: "field mt-1",
              autoComplete: f.auto,
              "aria-invalid": Boolean(error),
              "aria-describedby": error ? `${f.name}-error` : undefined,
              ...register(f.name),
            };
            return (
              <div key={f.name} className={f.name === "subject" || f.name === "message" ? "sm:col-span-2" : ""}>
                <label htmlFor={f.name} className="label">{f.label}</label>
                {f.type === "area" ? <textarea rows={5} {...props} /> : <input type={f.type} {...props} />}
                {error && <p id={`${f.name}-error`} className="status small mt-1">{error}</p>}
              </div>
            );
          })}
          <div className="sm:col-span-2">
            <button type="submit" className="btn btn-solid" disabled={isSubmitting}>{isSubmitting ? "Sending" : "Send message"}</button>
            <p role="status" className="small mt-3">{status && <span className={status.ok ? "" : "status"}>{status.text}</span>}</p>
          </div>
        </form>
      </div>
    </section>
  );
}
