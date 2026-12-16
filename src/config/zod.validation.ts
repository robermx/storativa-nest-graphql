import { z } from 'zod';

const port = z.coerce.number().int().min(1).max(65535);
const requiredString = z.string().trim().min(1);

export const zodValidationSchema = z.object({
  NODE_ENV: z.enum(['dev', 'prod', 'local']).default('local'),
  PORT: port.default(3000),
  MONGODB_DATABASE: requiredString,
  MONGODB_PORT: port,
  MONGODB_URI: requiredString,
  RESEND_API_KEY: requiredString,
  RESEND_FROM_EMAIL: z.email(),
  RESEND_FROM_NAME: requiredString,
  FRONTEND_URL: z.url({ protocol: /^https?$/ }),
});
