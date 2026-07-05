import {
	createMenuItemSchema,
	createRestaurantSchema,
	queryParamsSchema,
	updateMenuItemSchema,
	validateDTO,
} from './restaurant.dto.js';
import restaurantService from './restaurant.service.js';
import catchAsync from './utils/catch-async.js';

class RestaurantController {
	createRestaurant = catchAsync(async (req, res, next) => {
		//Client.tan gelen veriyi kontrol et
		const body = await validateDTO(createRestaurantSchema, req.body);

		//Servis işlemlerini yap
		const result = await restaurantService.createRestaurant(
			body,
			req.user!.userId,
		);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Restoran oluşturuldu',
			data: result,
		});
	});

	getAllRestaurants = catchAsync(async (req, res, next) => {
		//Arama parametrelerini kontrol et
		const queryParams = await validateDTO(queryParamsSchema, req.query);

		//Servis ile iletişime geç
		const result = await restaurantService.getAllRestaurants(queryParams);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Restoranlar listelendi',
			data: result,
		});
	});

	getRestaurantById = catchAsync(async (req, res, next) => {
		//Parametre olarak gelen id.yi al
		const id = req.params!.id as string;

		//Servis fonksiyonu çağır
		const result = await restaurantService.getRestaurantById(id);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Restoran bulundu',
			data: result,
		});
	});

	createMenuItem = catchAsync(async (req, res, next) => {
		//Body verisi geçerli mi kontrol et
		const body = await validateDTO(createMenuItemSchema, req.body);
		const restaurantId = req.params.id as string;

		//Servis fonksiyonunu çağır
		const result = await restaurantService.createMenuItem(body, restaurantId);

		//Client.a cevap gönder
		res.status(201).json({
			status: 'success',
			message: 'Ürün menüye eklendi',
			data: result,
		});
	});

	updateMenuItem = catchAsync(async (req, res, next) => {
		//Body verisi geçerli mi kontrol et
		const body = await validateDTO(updateMenuItemSchema, req.body);
		const restaurantId = req.params.id as string;
		const itemId = req.params.itemId as string;

		//Servis methodunu çağır
		const result = await restaurantService.updateMenuItem(
			restaurantId,
			itemId,
			body,
		);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Güncelleme başarıyla tamamlandı',
			data: result,
		});
	});

	deleteMenuItem = catchAsync(async (req, res, next) => {
		//Parametreleri al
		const restaurantId = req.params.id as string;
		const itemId = req.params.itemId as string;

		//Servis fonksiyonunu çağır
		const result = await restaurantService.deleteMenuItem(restaurantId, itemId);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Ürün kaldırıldı',
			data: result,
		});
	});

	getRestaurantMenu = catchAsync(async (req, res, next) => {
		//Parametreleri al
		const restaurantId = req.params.id as string;
		const category = req.query.category as string | undefined;

		//Servis fonksiyonunu çağır
		const result = await restaurantService.getRestaurantMenu(
			restaurantId,
			category,
		);

		//Client.a cevap gönder
		res.status(200).json({
			status: 'success',
			message: 'Restoran menüsü',
			data: result,
		});
	});
}
export default new RestaurantController();
