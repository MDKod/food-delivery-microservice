import mongoose from 'mongoose';
import type {
	CreateMenuItemInput,
	CreateRestaurantInput,
	QueryParamsInput,
	UpdateMenuItemInput,
} from './restaurant.dto.js';
import { MenuItem, Restaurant } from './restaurant.model.js';
import { AppError } from './utils/app.error.js';

//* Restaurant Service -Business Logic

class RestaurantService {
	async createRestaurant(body: CreateRestaurantInput, ownerId: string) {
		return await Restaurant.create({ ...body, ownerId });
	}

	async getAllRestaurants(queryParams: QueryParamsInput) {
		//Sayfalama değişkenleri
		const page = queryParams.page;
		const limit = queryParams.limit;
		const skip = (page - 1) * limit;

		//Filtreleme değişkenleri
		const filters: Record<string, any> = {};
		if (queryParams.name)
			filters.name = { $regex: queryParams.name, $options: 'i' };
		if (queryParams.categories)
			filters.categories = { $in: queryParams.categories.split(',') };
		if (queryParams.deliveryTime)
			filters.deliveryTime = { $lte: queryParams.deliveryTime };
		if (queryParams.minOrderPrice)
			filters.minOrderPrice = { $lte: queryParams.minOrderPrice };

		//Veritabanı sorguları
		const [restaurants, total] = await Promise.all([
			Restaurant.find(filters).skip(skip).limit(limit),
			Restaurant.countDocuments(filters),
		]);
		// client'a gönderilecek cevabı oluştur
		return {
			page,
			limit,
			totalItems: total,
			totalPage: Math.ceil(total / limit),
			restaurants,
		};

		return restaurants;
	}

	async getRestaurantById(id: string) {
		const restaurant = await Restaurant.findById(id);

		//Bulunamazsa hata ver
		if (!restaurant) throw new AppError('Restoran bulunamadı', 404);

		//Restoranı döndür
		return restaurant;
	}

	async createMenuItem(body: CreateMenuItemInput, restaurantId: string) {
		// restoranı veritabanında ara
		const restaurant = await Restaurant.findById(restaurantId);

		// restoran yoksa hata ver
		if (!restaurant) throw new AppError('Restoran bulunamadı', 404);

		// yeni ürünü veritabanına ekle
		return await MenuItem.create({ ...body, restaurantId });
	}

	async updateMenuItem(
		restaurantId: string,
		itemId: string,
		body: UpdateMenuItemInput,
	) {
		//Veritabanındaki ürünü güncelle
		const updatedItem = await MenuItem.findOneAndUpdate(
			{ _id: itemId, restaurantId },
			body,
			{ new: true },
		);
		//Ürün bulunamadıysa hata ver
		if (!updatedItem) throw new AppError('Ürün bulunamadı', 404);

		//Ürünü döndür
		return updatedItem;
	}

	async deleteMenuItem(restaurantId: string, itemId: string) {
		//Ürünü veritabanından kaldır
		const deletedItem = await MenuItem.findOneAndDelete({
			_id: itemId,
			restaurantId,
		});

		//Ürün bulunamadıysa hata fırlat
		if (!deletedItem) throw new AppError('Ürün bulunamadı', 404);

		//Ürünü return et
		return deletedItem;
	}
	async getRestaurantMenu(restaurantId: string, category?: string) {
		//Filtreleri hazırla
		const filters: { restaurantId: string; category?: string } = {
			restaurantId,
		};
		//Kategori parametresi varsa filtrelere ekle
		if (category) filters.category = category;

		//Ürünleri veritabanından al
		return await MenuItem.find(filters);
	}
}

export default new RestaurantService();
