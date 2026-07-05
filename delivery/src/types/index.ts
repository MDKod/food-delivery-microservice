import type { Request, Response, NextFunction } from 'express';

export type RouteParams = (
	req: Request,
	res: Response,
	next: NextFunction,
) => Promise<void>;
export type UserRole = 'customer' | 'restaurant_owner' | 'courier' | 'admin';

export interface IUser {
	id?: string;
	_id: string;
	email: string;
	password: string;
	firstName: string;
	lastName: string;
	phone: string;
	role: UserRole;
	isActive: boolean;
	lastLogin?: Date;
	createdAt: Date;
	updatedAt: Date;
}

export interface JWTPayload {
	userId: string;
	role: UserRole;
	iat: number;
	exp: number;
}

export type OrderStatus =
	| 'pending'
	| 'confirmed'
	| 'preparing'
	| 'ready'
	| 'assigned'
	| 'on_the_way'
	| 'delivered'
	| 'cancelled';

export interface IOrderItem {
	productId: string;
	name: string;
	price: number;
	quantity: number;
}

export interface IAddress {
	title: string;
	address: string;
	city: string;
	district: string;
	zipCode: string;
	isDefault?: boolean;
}
export interface IOrder {
	id: string;
	userId: string;
	restaurantId: string;
	items: IOrderItem[];
	deliveryFee: number;
	totalPrice?: number;
	deliveryAddress: IAddress;
	paymentMethod: 'credit_card' | 'cash' | 'mobile_payment';
	status: OrderStatus;
	specialInstructions: string | undefined;
}

export interface ICourier {
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
	status: 'available' | 'busy' | 'offline';
}

export interface ILocation {
	latitude: number;
	longitude: number;
}

export interface IDelivery {
	orderId: string;
	courierId?: string;
	status: OrderStatus;
	location?: ILocation;
	notes?: string;
	acceptedAt?: Date;
	actualDeliveryTime?: Date;
}
