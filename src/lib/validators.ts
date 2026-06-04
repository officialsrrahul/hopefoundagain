import { z } from 'zod'

export const foundItemSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(120),
  category: z.enum([
    'WALLET', 'PHONE', 'BAG', 'KEYS', 'DOCUMENTS',
    'JEWELRY', 'CLOTHING', 'ELECTRONICS', 'PET', 'OTHER',
  ]),
  publicDescription: z.string().min(10, 'Please describe the item (min 10 chars)').max(1000),
  privateDescription: z.string().max(1000).optional(),
  generalLocation: z.string().min(2, 'Please enter a city or area').max(200),
  exactLocationHidden: z.string().max(500).optional(),
  dateFound: z.string().refine((v) => !isNaN(Date.parse(v)), { message: 'Invalid date' }),
  imageUrls: z.array(z.string().url()).max(5).optional(),
  verificationQuestions: z.array(z.string().min(5).max(300)).min(1, 'Add at least one verification question').max(5),
})

export const claimSchema = z.object({
  lostLocation: z.string().min(2, 'Please enter where you lost it').max(300),
  lostDate: z.string().optional(),
  description: z.string().min(10, 'Please describe your item').max(1000),
  proofImageUrl: z.string().url().optional(),
  answers: z.array(
    z.object({
      questionId: z.string(),
      answer: z.string().min(1, 'Please answer this question').max(500),
    })
  ).min(1),
})

export const messageSchema = z.object({
  content: z.string().min(1).max(2000),
})

export type FoundItemInput = z.infer<typeof foundItemSchema>
export type ClaimInput = z.infer<typeof claimSchema>
export type MessageInput = z.infer<typeof messageSchema>
