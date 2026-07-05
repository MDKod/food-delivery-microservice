import z from 'zod';

//* DTO: Data Transfer Object -Veri Taşıyan Nesne
//*Bu dosyada bu tarz frontend'den geken verilerin validasyonunu yapan şemalar yer alacak

//*Zod schema
export const orderItemSchema = z.object({
	productId: z.string().min(1, 'Başlık alanı zorunludur'),
	name: z.string().min(1, 'Ürün alanı zorunludur'),
	price: z.coerce.number().min(1, "Fiyat 1 TL'den küçük olamaz"),
	quantity: z.coerce.number().min(1, "Miktar 1'den küçük olamaz"),
});

export const addressSchema = z.object({
	title: z.string().min(1, 'Başlık alanı zorunludur'),
	address: z.string().min(1, 'Adres alanı zorunludur'),
	city: z.string().min(1, 'Şehir alanı zorunludur'),
	district: z.string().min(1, 'İlçe alanı zorunludur'),
	zipCode: z.string().min(1, 'Posta kodu alanı zorunludur'),
	isDefault: z.boolean().default(true),
});

export type OrderStatus =
	| 'pending'
	| 'confirmed'
	| 'preparing'
	| 'ready'
	| 'on_the_way'
	| 'delivered'
	| 'cancelled';

export const orderSchema = z.object({
	restaurantId: z.string().min(1, "Restoran id'si zorunludur"),
	items: z.array(orderItemSchema).min(1, 'En az bir ürün seçilmelidir'),
	deliveryFee: z.coerce
		.number()
		.min(0, "Teslimat ücreti 0 TL'den küçük olamaz"),
	deliveryAddress: addressSchema,
	paymentMethod: z.enum(['credit_card', 'cash', 'mobile_payment']),
	specialInstructions: z.string().optional(),
});

//İnfer type
export type AddressInput=z.infer<typeof addressSchema>;
export type OrderItemInput=z.infer<typeof orderItemSchema>;
export type OrderInput=z.infer<typeof orderSchema>;

//*Bir şema ve veri alıp verinin şemaya uygun olup olmadığını kontrol eden fonksiyon
export async function validateDTO<T>(schema: z.ZodSchema<T>, data: unknown) {
	try {
		return schema.parse(data);
	} catch (error) {
		if (error instanceof z.ZodError) {
			throw new Error(z.prettifyError(error));
		}
		throw error;
	}
}
