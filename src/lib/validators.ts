import { z } from 'zod'

export const CategoryEnum = z.enum([
  'WALLET', 'PHONE', 'BAG', 'KEYS', 'DOCUMENTS',
  'JEWELRY', 'CLOTHING', 'ELECTRONICS', 'PET', 'OTHER',
])

export const createFoundItemSchema = z.object({
  title: z.string().min(3).max(100),
  category: CategoryEnum,
  publicDescription: z.string().min(10).max(1000),
  privateDescription: z.string().max(1000).optional(),
  generalLocation: z.string().min(2).max(200),
  exactLocationHidden: z.string().max(500).optional(),
  dateFound: z.string().datetime(),
  questions: z.array(z.string().min(5)).min(1).max(5),
})

export const createClaimSchema = z.object({
  lostLocation: z.string().min(2).max(200),
  lostDate: z.string().datetime().optional(),
  description: z.string().min(10).max(1000),
  proofImageUrl: z.string().url().optional(),
  answers: z.array(
    z.object({
      questionId: z.string(),
      answer: z.string().min(1).max(500),
    })
  ).min(1),
})

export const sendMessageSchema = z.object({
  content: z.string().min(1).max(2000),
})

export const signUpSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
})
