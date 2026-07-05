import { orderSchema, validateDTO } from './order.dto.js';
import orderService from './order.service.js';
import type { OrderStatus } from './types/index.js';
import catchAsync from './utils/catch-async.js';

class OrderController {
	createOrder = catchAsync(async (req, res, next) => {
		//Body verisini validate et
		const body = await validateDTO(orderSchema, req.body);
		const userId = req.user!.userId;

		//Servis fonksiyonunu çağır
		const result = await orderService.createOrder(body, userId);

		//Client.a cevap gönder
		res.status(201).json({
			status: 'success',
			message: 'Sipariş oluşturuldu',
			data: result,
		});
	});

	getUserOrders = catchAsync(async (req, res, next) => {
		//Parametre olarak userId al
		const userId = req.params.userId as string;

		//Servis fonksiyonunu çağır
		const result = await orderService.getUserOrders(userId);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Kullanıcı siparişleri getirildi',
			data: result,
		});
	});

	getOrderById = catchAsync(async (req, res, next) => {
		//Parametre olarak orderId al
		const orderId = req.params.orderId as string;

		//Servis fonksiyonunu çağır
		const result = await orderService.getOrderById(orderId);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Sipariş bulundu',
			data: result,
		});
	});

	updateOrderStatus = catchAsync(async (req, res, next) => {
		//Client.tan gelen body verisini al
		const orderId = req.params.orderId as string;
		const status = req.body.status as OrderStatus;

		//Servis fonksiyonunu çağır
		const result = await orderService.updateOrderStatus(orderId, status);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Sipariş durumu güncellendi',
			data: result,
		});
	});
}
export default new OrderController();
