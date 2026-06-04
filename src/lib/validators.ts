import { z } from 'zod';
import { Category, ClaimStatus, ItemStatus } from '@prisma/client';

// ─── Found Item ───────────────────────────────────────────────────────────────

export const createFoundItemSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(120),
  category: z.nativeEnum(Category),
  generalLocation: z.string().min(2, 'Please provide a general location').max(200),
  exactLocationHidden: z.string().max(500).optional(),
  dateFound: z.string().refine((v) => !isNaN(Date.parse(v)), { message: 'Invalid date' }),
  publicDescription: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  privateDescription: z.string().max(1000).optional(),
  imageUrls: z.array(z.string().url()).max(6, 'Maximum 6 images allowed'),
  verificationQuestions: z
    .array(z.string().min(5).max(300))
    .min(1, 'At least one verification question is required')
    .max(5),
});

export const updateFoundItemSchema = z.object({
  title: z.string().min(3).max(120).optional(),
  category: z.nativeEnum(Category).optional(),
  generalLocation: z.string().min(2).max(200).optional(),
  exactLocationHidden: z.string().max(500).optional(),
  dateFound: z
    .string()
    .refine((v) => !isNaN(Date.parse(v)), { message: 'Invalid date' })
    .optional(),
  publicDescription: z.string().min(10).max(1000).optional(),
  privateDescription: z.string().max(1000).optional(),
  status: z.nativeEnum(ItemStatus).optional(),
});

// ─── Claim ────────────────────────────────────────────────────────────────────

export const createClaimSchema = z.object({
  lostLocation: z.string().min(2, 'Please describe where you lost the item').max(300),
  lostDate: z
    .string()
    .refine((v) => !isNaN(Date.parse(v)), { message: 'Invalid date' })
    .optional(),
  description: z.string().min(10, 'Please describe the item').max(2000),
  proofImageUrl: z.string().url().optional(),
  answers: z.array(
    z.object({
      questionId: z.string().cuid(),
      answer: z.string().min(1, 'Answer is required').max(500),
    })
  ),
});

export const updateClaimStatusSchema = z.object({
  status: z.nativeEnum(ClaimStatus),
  note: z.string().max(500).optional(),
});

// ─── Message ──────────────────────────────────────────────────────────────────

export const createMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(2000),
});

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const signUpSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// ─── Export types ─────────────────────────────────────────────────────────────

export type CreateFoundItemInput = z.infer<typeof createFoundItemSchema>;
export type UpdateFoundItemInput = z.infer<typeof updateFoundItemSchema>;
export type CreateClaimInput = z.infer<typeof createClaimSchema>;
export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
