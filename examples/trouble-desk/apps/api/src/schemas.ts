import { z } from 'zod';
import { priorities, resolutionCodes, defaultPolicy } from '@desk/contracts';
export const uuid = z.uuid();
export const text = (max = 10000) => z.string().trim().min(1).max(max);
export const createTicket = z
  .object({
    subject: text(200),
    description: text(),
    categoryId: uuid,
    priority: z.enum(priorities).default('Normal'),
  })
  .strict();
export const assignTicket = z
  .object({ teamId: uuid, ownerId: uuid.nullable(), reason: text(1000) })
  .strict();
export const transitionTicket = z
  .object({
    action: z.enum(['start', 'resolve', 'close', 'reopen']),
    reason: text().optional(),
    summary: text().optional(),
    resolutionCode: z.enum(resolutionCodes).optional(),
    duplicateId: uuid.optional(),
  })
  .strict();
export const commentTicket = z
  .object({ body: text(), visibility: z.enum(['public', 'internal']) })
  .strict();
export const updateTicket = z
  .object({
    categoryId: uuid.optional(),
    priority: z.enum(priorities).optional(),
    reason: text(1000),
  })
  .strict()
  .refine((x) => x.categoryId || x.priority, 'Provide a category or priority.');
export const loginSchema = z
  .object({ email: z.email().max(200), password: z.string().min(1).max(200) })
  .strict();
const targetSchema = z
  .object({
    response: z.number().int().min(60).max(31536000),
    resolution: z.number().int().min(60).max(31536000),
  })
  .strict();
export const policySchema = z
  .object({
    targets: z
      .object({
        Critical: targetSchema,
        High: targetSchema,
        Normal: targetSchema,
        Low: targetSchema,
      })
      .strict(),
    closeDays: z.number().int().min(1).max(365),
    reopenDays: z.number().int().min(1).max(365),
  })
  .strict();
