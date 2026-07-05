import type { OrderInput } from './order.dto.js';
import Order from './order.model.js';
import rabbitmqService from './rabbitmq.service.js';
import type { OrderStatus } from './types/index.js';
import { AppError } from './utils/app.error.js';

//* Order Service -Business Logic

class OrderService {
	async createOrder(body: OrderInput, userId: string) {
		//Veritabanına sipariş kaydetme işlemleri burada yapılacak
		const newOrder = await Order.create({ ...body, userId });

		//Sipariş oluşturulduktan sonra, yeni siparişin bilgilerini döndür.delivery servisine haber gönder
		//Routing key: order.created -> delivery servisinde kuyruya abone olan servisler bu mesajı alacak
		await rabbitmqService.publishMessage('order.created', newOrder);

		//Yeni siparişi döndür
		return newOrder;
	}

	async getUserOrders(userId: string) {
		//veritabanından userId'ye ait siparişleri getir
		const orders = await Order.find({ userId });

		//Eğer sipariş bulunamazsa hata fırlat
		if (!orders || orders.length === 0)
			throw new AppError('Sipariş bulunamadı', 404);

		//Siparişleri döndür
		return orders;
	}

	async getOrderById(id: string) {
		const order = await Order.findById(id);

		if (!order) throw new AppError('Sipariş bulunamadı', 404);

		return order;
	}

	async updateOrderStatus(id: string, status: OrderStatus) {
		//Veritabanından siparişi güncelle
		const order = await Order.findByIdAndUpdate(id, { status }, { new: true });

		//Sipariş bulunmazsa hata fırlat
		if (!order) throw new AppError('Sipariş bulunamadı', 404);

		//Sipariş güncellemesini delivery servisine haber gönder(bütün güncelleme durumlarını)

		await rabbitmqService.publishMessage('order.updated', order);

		return order;
	}
}

export default new OrderService();
