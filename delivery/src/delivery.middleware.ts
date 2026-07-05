import type { Request, Response, NextFunction } from 'express';
import { AppError } from './utils/app.error.js';
import jwt from 'jsonwebtoken';
import type { JWTPayload, UserRole } from './types/index.js';

// Error Middleware
export const errorMiddleware = (
	err: Error,
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const statusCode = err instanceof AppError ? err.statusCode : 500;
	const message = err.message || 'Bir şeyler ters gitti';

	if (statusCode >= 500) {
		console.error('[ERROR]', err);
	} else {
		console.log('[ERROR]', message);
	}
	res.status(statusCode).json({ status: 'error', message });
};

//*404 Middleware
export const notFoundMiddleware = (
	err: Error,
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	res
		.status(404)
		.json({ status: 'error', message: 'İstek attığınız adres bulunamadı' });
};
//*Authenticate Middleware:JWT kontrolü
export const authenticate = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	//Token var mı kontrolü
	try {
		const accessToken = req.cookies.token;
		if (!accessToken) throw new AppError('Token bulunamadı', 401);

		//Token geçerli mi kontrolü
		const decoded = jwt.verify(
			accessToken,
			process.env.JWT_SECRET,
		) as JWTPayload;

		//Kullanıcıya controller'da erişebilmek için
		req.user = decoded;
		next();
	} catch (error) {
		if (error instanceof AppError) throw error;
		if (error instanceof jwt.TokenExpiredError)
			throw new AppError('Token.ın süresi doldu', 401);
		throw new AppError('Token geçersiz', 401);
	}
};
//*Rol Kontrol Middleware
export const authorize = (roles: UserRole[]) => {
	//İstek atan kullanıcının bilgilerine req üzerinden erişmek için route handler fonksiyonu tanımladık
	return (req: Request, res: Response, next: NextFunction): void => {
		//Kullanıcı yoksa
		if (!req.user) throw new AppError('Kullanıcı bulunamadı');
		//Rolü yetersizse
		if (!roles.includes(req.user.role))
			throw new AppError('Bu işlemi gerçekleştirmek için yetkiniz yok', 403);
		//Rolü yeterliyse
		next();
	};
};
