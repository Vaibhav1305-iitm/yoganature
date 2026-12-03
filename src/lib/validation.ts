import { z } from "zod";

export const guestbookSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name (at least 2 characters).").max(80),
  email: z.string().trim().email("Please enter a valid email address.").max(120),
  comment: z.string().trim().min(4, "Please enter your comments (at least 4 characters).").max(1000),
  website: z.string().max(0).optional(), // honeypot
});

export const consultationSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(80),
  email: z.string().trim().email("Please enter a valid email address.").max(120),
  topic: z.enum([
    "Yoga",
    "Ayurveda",
    "Naturopathy",
    "Homeopathy",
    "Diet & Lifestyle",
    "Other Therapies",
  ]),
  question: z
    .string()
    .trim()
    .min(10, "Please describe your wellness question in at least 10 characters.")
    .max(2000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().email("Please enter a valid email address.").max(120),
  message: z.string().trim().min(5, "Please enter your message.").max(1500),
});

export const shareSchema = z.object({
  articleSno: z.number().int().positive(),
  senderName: z.string().trim().min(2, "Please enter your name.").max(80),
  senderEmail: z.string().trim().email("Please enter a valid sender email.").max(120),
  recipientEmail: z.string().trim().email("Please enter a valid recipient email.").max(120),
  note: z.string().trim().max(400).optional(),
});
