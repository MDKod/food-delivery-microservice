import { courierStatusSchema, deliveryUpdateSchema, validateDTO } from './delivery.dto.js';
import deliveryService from './delivery.service.js';
import catchAsync from './utils/catch-async.js';

class DeliveryController {
	getAvailableDeliveries = catchAsync(async (req, res, next) => {
		//Servis methodunu kullan
		const result = await deliveryService.getAvailableDeliveries();
		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Boştaki siparişler',
			data: result,
		});
	});

	acceptDelivery = catchAsync(async (req, res, next) => {
		//Client.dan gelen verileri al
		const orderId = req.params.orderId as string;
		const courierId = req.user?.userId as string;

		//Servis fonk.çağır
		const result = await deliveryService.acceptDelivery(orderId, courierId);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Sipariş kuryeye atandı',
			data: result,
		});
	});

	updateDelivery = catchAsync(async (req, res, next) => {
		//Body verisini doğrula
		const body = await validateDTO(deliveryUpdateSchema, req.body);
		const courierId = req.user!.userId;
		const orderId = req.params.orderId as string;

		//Servis fonk.çağır
		const result = await deliveryService.updateDelivery(orderId, courierId, body);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Sipariş durumu güncellendi',
			data: result,
		});
	});

	trackDelivery = catchAsync(async (req, res, next) => {
		//İd parametresini al
		const orderId = req.params.orderId as string;

		//Servis fonksiyonunu çağır
		const result = await deliveryService.trackDelivery(orderId);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Sipariş detayları',
			data: result,
		});
	});

	updateCourier = catchAsync(async (req, res, next) => {
		const body = await validateDTO(courierStatusSchema, req.body);
		const courierId = req.user?.userId as string;

		const result = await deliveryService.updateCourierStatus(courierId, body);
		res.status(200).json({
			status: 'success',
			message: 'Kurye durumu güncellendi',
			data: result,
		});
	});
}
export default new DeliveryController();
