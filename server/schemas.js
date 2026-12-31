import { z } from 'zod';
import {
  CATEGORY_VALUES,
  ORDER_STATUSES,
  PAYMENT_METHOD_VALUES,
  PRODUCT_ART_VALUES,
  SORT_VALUES,
  TONE_VALUES
} from '../shared/catalog.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product id');

const queryNumber = z.preprocess(
  (value) => (value === undefined || value === null || value === '' ? undefined : Number(value)),
  z.number().min(0).max(1000000).optional()
);

const queryInteger = (maximum, fallback) =>
  z.coerce.number().int().min(1).max(maximum).default(fallback);

const variantSchema = z.object({
  name: z.string().trim().min(1).max(120),
  color: z.string().trim().max(60).optional().default(''),
  size: z.string().trim().max(60).optional().default(''),
  price: z.number().positive().max(1000000),
  stock: z.number().int().min(0).max(100000).default(10),
  image: z.string().trim().max(10000000).nullable().optional()
});

const specsSchema = z
  .array(
    z.object({
      label: z.string().min(1).max(60),
      value: z.string().min(1).max(120)
    })
  )
  .max(12)
  .default([]);

const productBaseSchema = z.object({
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(60),
  category: z.enum(CATEGORY_VALUES),
  image: z.string().trim().max(10000000).nullable().optional(),
  shortDescription: z.string().trim().min(10).max(180),
  description: z.string().trim().min(20).max(2000),
  price: z.number().positive().max(1000000),
  oldPrice: z.number().positive().max(1000000).nullable().optional(),
  stock: z.number().int().min(0).max(100000).default(0),
  rating: z.number().min(0).max(5).default(4.7),
  reviewCount: z.number().int().min(0).default(0),
  tags: z.array(z.string().trim().min(1).max(30)).max(12).default([]),
  specs: specsSchema,
  featured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  art: z.enum(PRODUCT_ART_VALUES).default('box'),
  colorway: z.enum(TONE_VALUES).default('aurora'),
  badge: z.string().trim().max(30).nullable().optional(),
  warranty: z.string().trim().max(80).default('1 year warranty'),
  variants: z.array(variantSchema).max(20).default([])
});

function validatePrice(data, context) {
  if (data.oldPrice != null && data.price != null && data.oldPrice <= data.price) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['oldPrice'],
      message: 'Old price must be greater than the current price'
    });
  }
}

export const productCreateSchema = productBaseSchema.superRefine(validatePrice);
export const productUpdateSchema = productBaseSchema.partial().superRefine(validatePrice);

export const productQuerySchema = z
  .object({
    page: queryInteger(1000, 1),
    limit: queryInteger(1000, 12),
    category: z.enum(CATEGORY_VALUES).optional(),
    q: z.string().trim().max(80).optional(),
    minPrice: queryNumber,
    maxPrice: queryNumber,
    sort: z.enum(SORT_VALUES).default('featured'),
    featured: z.enum(['true', 'false']).optional(),
    isNewArrival: z.enum(['true', 'false']).optional()
  })
  .refine(
    (data) => data.minPrice == null || data.maxPrice == null || data.minPrice <= data.maxPrice,
    { path: ['maxPrice'], message: 'Maximum price must be greater than minimum price' }
  );

export const orderCreateSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(120).transform((value) => value.toLowerCase()),
    phone: z
      .string()
      .trim()
      .min(7)
      .max(25)
      .regex(/^[+0-9\s()-]+$/, 'Enter a valid phone number'),
    address: z.string().trim().min(5).max(240),
    city: z.string().trim().min(2).max(80),
    notes: z.string().trim().max(500).optional().default('')
  }),
  items: z
    .array(
      z.object({
        productId: objectId,
        variantName: z.string().trim().max(120).nullable().optional(),
        quantity: z.number().int().min(1).max(20)
      })
    )
    .min(1)
    .max(30),
  coupon: z
    .string()
    .trim()
    .max(30)
    .transform((value) => value.toUpperCase())
    .nullable()
    .optional(),
  paymentMethod: z.enum(PAYMENT_METHOD_VALUES).default('cash-on-delivery')
});

export const orderQuerySchema = z.object({
  page: queryInteger(1000, 1),
  limit: queryInteger(1000, 20),
  status: z.enum(ORDER_STATUSES).optional(),
  q: z.string().trim().max(80).optional()
});

export const statusSchema = z.object({
  status: z.enum(ORDER_STATUSES)
});

export const moyasarChargeSchema = z.object({
  orderNumber: z.string().trim().min(4).max(60),
  // Optional UUID used as Moyasar's given_id so retries never double-charge.
  idempotencyKey: z.string().uuid('Invalid idempotency key').optional(),
  card: z.object({
    name: z.string().trim().min(2).max(100),
    number: z
      .string()
      .transform((v) => v.replace(/\s+/g, ''))
      .refine((v) => /^\d{13,19}$/.test(v), 'Enter a valid 13–19 digit card number'),
    month: z
      .string()
      .trim()
      .regex(/^(0?[1-9]|1[0-2])$/, 'Enter a valid expiry month (01–12)')
      .transform((v) => v.padStart(2, '0')),
    year: z
      .string()
      .trim()
      .regex(/^(\d{2}|\d{4})$/, 'Enter a valid expiry year')
      .transform((v) => (v.length === 2 ? `20${v}` : v)),
    cvc: z
      .string()
      .trim()
      .regex(/^\d{3,4}$/, 'Enter a valid 3 or 4 digit CVC')
  })
});

export const moyasarVerifySchema = z.object({
  orderNumber: z.string().trim().min(4).max(60),
  paymentId: z.string().trim().min(4).max(120)
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(120).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(200)
});

export const inquirySchema = z
  .object({
    type: z.enum(['contact', 'newsletter']).default('contact'),
    name: z.string().trim().max(100).nullable().optional(),
    email: z.string().trim().email().max(120).transform((value) => value.toLowerCase()),
    phone: z.string().trim().max(25).nullable().optional(),
    message: z.string().trim().max(1000).nullable().optional()
  })
  .superRefine((data, context) => {
    if (data.type === 'contact') {
      if (!data.name) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: ['name'], message: 'Name is required' });
      }
      if (!data.message) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: ['message'], message: 'Message is required' });
      }
    }
  });
