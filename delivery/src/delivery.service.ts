import type { CourierStatusInput, DeliveryUpdateInput } from './delivery.dto.js';
import { Courier, Delivery } from './delivery.model.js';
import { AppError } from './utils/app.error.js';

//* Delivery Service -Business Logic
class DeliveryService {
	async getAvailableDeliveries() {
		return await Delivery.find({
			status: { $in: ['pending', 'preparing', 'ready'] },
			courierId: null,
		});
	}
	async acceptDelivery(orderId: string, courierId: string) {
		//Kurye müsait mi,kontrol et +busy yap
		const courier = await Courier.findOneAndUpdate({ _id: courierId, status: 'available' }, { status: 'busy' }, { new: true });
		if (!courier) {
			throw new AppError('Kurye müsait değil', 409);
		}

		//Teslimatı kuryeye ata
		const delivery = await Delivery.findOneAndUpdate(
			{ orderId, courierId: null },
			{ courierId, status: 'assigned', acceptedAt: new Date() },
			{ new: true },
		);
		//Teslimat zaten başka bir kuryeye atanmışsa hata döndür
		if (!delivery) {
			await Courier.findByIdAndUpdate(courierId, { status: 'available' });
			throw new AppError('Bu sipariş zaten başka bir kuryeye atanmış', 409);
		}
		return delivery;
	}

	async updateDelivery(orderId: string, courierId: string, deliveryData: DeliveryUpdateInput) {
		//Teslimat veritabanına kayıtlı mı?
		const delivery = await Delivery.findOne({ orderId });

		//Teslimat bulunamadıysa
		if (!delivery) throw new AppError('Sipariş bulunamadı', 404);

		//İstek atan kurye teslimattaki kurye ile aynı kişi mi?
		if (delivery.courierId !== courierId) throw new AppError('Bu siparişi güncellemek için yetkiniz yok', 403);

		//Kurye siparişi alıp yola çıktıysa (status ve locationu gönderir) güncelle
		if (deliveryData.status === 'on_the_way') {
			return await Delivery.findOneAndUpdate({ orderId }, { status: 'on_the_way', location: deliveryData.location }, { new: true });
		}

		//Kurye teslimatı tamamladıysa
		if (deliveryData.status === 'delivered') {
			await Courier.findByIdAndUpdate(courierId, { status: 'available' });
			return await Delivery.findOneAndUpdate({ orderId }, { status: 'delivered', actualDeliveryTime: new Date() }, { new: true });
		}
		//Kurye siparişi iptal ettiyse (status,notes(neden iptal etti)) güncelle ve kuryeyi boşa çıkar
		if (deliveryData.status === 'cancelled') {
			await Courier.findByIdAndUpdate(courierId, { status: 'available' });
			return await Delivery.findOneAndUpdate(
				{ orderId },
				{ status: 'cancelled', courierId: null, acceptedAt: null, notes: deliveryData.notes },
				{ new: true },
			);
		}
	}
	async trackDelivery(orderId: string) {
		const delivery = await Delivery.findOne({ orderId });

		if (!delivery) {
			throw new AppError('Sipariş bulunamadı', 404);
		}

		return delivery;
	}

	async updateCourierStatus(courierId: string, body: CourierStatusInput) {
		//Kurye kendini offline yapmak istiyorsa aktif teslimatı var mı kontrol et
		//Atanmış (assigned) ya da yolda (on_the_way) teslimatı varsa engelle
		if (body.status === 'offline') {
			const activeDelivery = await Delivery.findOne({ courierId, status: { $in: ['assigned', 'on_the_way'] } });

			if (activeDelivery) throw new AppError('Aktif teslimatınız varken offline moduna geçemezsiniz', 409);
		}
		const courier = await Courier.findByIdAndUpdate(courierId, { status: body.status }, { new: true });

		if (!courier) throw new AppError('Kurye bulunamadı', 404);

		return courierId;
	}
}

export default new DeliveryService();
