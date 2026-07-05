import dotenv from 'dotenv';
import { validateEnv } from './utils/env.js';
import mongoose from 'mongoose';
import RabbitMQService from './rabbitmq.service.js';
import express from 'express';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import deliveryRoutes from './delivery.routes.js'
import { errorMiddleware } from './delivery.middleware.js';
import { notFoundMiddleware } from './delivery.middleware.js';
import rabbitmqService from './rabbitmq.service.js';

/*
 *  Service
 * -------------
 * Servis Başlatma Sırası
 *
 * 1. Environment değişkenleri yüklenir
 * 2. Environment konfigürasyonu Zod schema validation ile doğrulanır
 *    - Eksik, hatalı veya beklenen formata uymayan bir değer tespit edilirse,
 *      servis fail-fast prensibiyle anında sonlandırılır ve kesinlikle başlatılmaz.
 * 3. MongoDB bağlantısı kurulur
 * 4. RabbitMQ bağlantısı kurulur
 * 5. Sadece tüm kritik bağımlılıklar (MongoDB & RabbitMQ) başarılı şekilde ayağa kalkarsa Express server başlatılır
 * 6. Docker, çalışma ortamının (runtime) orchestration katmanıdır
 */
//1.env yükle
dotenv.config();

//2.env değişkenlerini kontrol et
const env = validateEnv();
async function bootstrap() {
	try {
		//3.MongoDb
		await mongoose.connect(env.MONGODB_URI);
		console.log("💚 🌸 🌱 MongoDB'ye bağlandık");
	} catch (err) {
		console.error("🙅🏻‍♀️ MongoDB'ye bağlanılamadık", err);
	}
	//4.RabbitMQ
	await RabbitMQService.initialize();

	//5.Express başlat
	const app = express();

	const limiter = rateLimit({
		windowMs: env.RATE_LIMIT_WINDOW,
		max: env.RATE_LIMIT_MAX_REQ,
	});

	//Middleawre.leri tanımla
	app.use(express.json());
	app.use(cookieParser());
	app.use(cors());
	app.use(helmet());
	app.use(morgan('dev'));
	app.use(limiter);

	app.use('/', deliveryRoutes);

	app.use(errorMiddleware);
	app.use(notFoundMiddleware);

	const server = app.listen(env.PORT, () => {
		console.log(`✅ Delivery Service ${env.PORT} portunda çalışıyor`);
	});

	//Graceful shutdown
	//Docker container ı kapatınca SIGTERM sinyali gönderir bu sinyali yakalamadan kapatırsa devam eden istekler yarım kalır.
	//*Sağlıklı bir şekilde servisin kapanması için sırasıyla yeni istekler almayı durdururuz,
	//* RabbitMQ kanalını kapatırız.
	//* MongoDB bağlantısını sonlandırırız.

	const shutdown = async (signal: string) => {
		console.log(`⚡️ ${signal} alındı,kapatılıyor...`);

		server.close(async () => {
			await mongoose.disconnect();
			await rabbitmqService.close();
			
			console.log('Tüm bağlantılar kapatıldı,hoşçakal');
			process.exit(0);
		});
	};

	process.on('SIGTERM', () => shutdown('SIGTERM'));
	process.on('SIGINT', () => shutdown('SIGINT'));
}
bootstrap().catch((err) => {
	console.error('Bootstrap hatası', err);
	process.exit(1);
});
