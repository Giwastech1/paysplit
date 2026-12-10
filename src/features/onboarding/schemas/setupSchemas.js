import { z } from 'zod'

function parsePositiveNumber(value) {
  const cleaned = String(value ?? '').replace(/[^0-9.]/g, '')
  const num = Number.parseFloat(cleaned)
  return Number.isFinite(num) ? num : Number.NaN
}

export const incomeSetupSchema = z.object({
  employerName: z
    .string()
    .trim()
    .min(1, 'Employer name is required')
    .max(120, 'Employer name is too long'),
  monthlyAmountNaira: z
    .string()
    .trim()
    .refine((val) => {
      const n = parsePositiveNumber(val)
      return !Number.isNaN(n) && n > 0
    }, 'Enter a valid monthly salary amount'),
  paydayDay: z.coerce
    .number()
    .int()
    .min(1, 'Select payday (1-31)')
    .max(31, 'Select payday (1-31)'),
})

export const walletSetupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Wallet name is required')
      .max(60, 'Wallet name must be 60 characters or less'),
    categoryId: z.string().min(1, 'Select a category'),
    noTarget: z.boolean().default(false),
    targetAmountNaira: z.string().optional().default(''),
    accentColor: z.string().min(1, 'Select an accent color'),
  })
  .refine(
    (values) => {
      if (values.noTarget) return true
      const n = parsePositiveNumber(values.targetAmountNaira)
      return !Number.isNaN(n) && n > 0
    },
    {
      path: ['targetAmountNaira'],
      message: 'Enter a target amount or check "No Targeted Amount"',
    },
  )

export const beneficiarySetupSchema = z.object({
  bankCode: z.string().min(1, 'Select a bank'),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Account number must be 10 digits'),
  categoryId: z.string().min(1, 'Select a category'),
  narration: z
    .string()
    .trim()
    .max(100, 'Narration must be 100 characters or less')
    .optional()
    .default(''),
})

export const splitRuleSetupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Rule name is required')
      .max(80, 'Rule name must be 80 characters or less'),
    priority: z.coerce.number().int().min(1).max(10),
    destinationType: z.enum(['wallet', 'beneficiary']),
    walletId: z.string().optional().default(''),
    beneficiaryId: z.string().optional().default(''),
    method: z.enum(['fixed', 'percentage']),
    valueInput: z.string().trim().min(1, 'Enter an allocation value'),
  })
  .superRefine((values, ctx) => {
    if (values.destinationType === 'wallet' && !values.walletId) {
      ctx.addIssue({
        code: 'custom',
        path: ['walletId'],
        message: 'Select a destination wallet',
      })
    }
    if (values.destinationType === 'beneficiary' && !values.beneficiaryId) {
      ctx.addIssue({
        code: 'custom',
        path: ['beneficiaryId'],
        message: 'Select a destination beneficiary',
      })
    }

    const num = parsePositiveNumber(values.valueInput)
    if (Number.isNaN(num) || num <= 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['valueInput'],
        message: 'Enter a positive value',
      })
      return
    }

    if (values.method === 'percentage' && num > 100) {
      ctx.addIssue({
        code: 'custom',
        path: ['valueInput'],
        message: 'Percentage cannot exceed 100%',
      })
    }
  })
