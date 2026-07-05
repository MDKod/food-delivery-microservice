import { z } from 'zod';

const envSchema = z.object({
	PORT: z.coerce.number().int().positive(),
	MONGODB_URI: z.string().min(1, 'MONGODB_URI gerekli'),
	JWT_SECRET: z.string().min(16, 'JWT_SECRET en az 16 karakter olmalı'),
	RABBITMQ_URI: z.string().min(1, 'RABBITMQ gerekli'),
	RATE_LIMIT_WINDOW: z.coerce.number().int().positive(),
	RATE_LIMIT_MAX_REQ: z.coerce.number().int().positive(),
});
export type Env = z.infer<typeof envSchema>;

export function validateEnv(): Env {
	const result = envSchema.safeParse(process.env);
	if (!result.success) {
		console.log('Geçersiz environment konfigürasyonu');
		console.log(z.prettifyError(result.error));
		process.exit(1);
	}
	return result.data;
}
