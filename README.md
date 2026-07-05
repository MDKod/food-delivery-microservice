## Food Delivery Microservice Backend
Yemek sipariş işlemlerini RabbitMQ tabanlı event-driven microservice mimarisinde geliştirilmiş bir Node.js backend sistemi
Bu projede RabbitMQ'nun gerçek dünya kullanım kalıpları (DLX,prefetch,idempotency,gracefull shutdown,reconnect,atomic update) kullanılacak

 ## Sistem Yapısı
**API Gateway** (Port:3000)-Merkezi giriş noktası,sadece proxy
**Auth Service** (Port:3001)-Kullanıcı kayıt/giriş,JWT (RabbitMQ Producer)
**Delivery Service** (Port:3002)-Kurye ve teslimat takibi (RabbitMQ Consumer + Producer)
**Order Service** (Port:3003)-Sipariş işlemleri(RabbitMQ Producer)
**Restaurant Service** (Port:3004)-Restoran ve menü yönetimi (RabbitMQ yok)

## Event Akışı

```
Auth Service           RabbitMQ              Delivery Service
--------------         ----------            ----------------
register(courier)  --> courier.created  --> create courier record

Order Service          RabbitMQ              Delivery Service
-------------          ----------            ----------------
createOrder       --> order.created     --> create delivery + assign courier
updateStatus      --> order.ready       --> update status = READY
```

Exchange tipi **topic**,routing key patternleri;
- `order.*` -->`delivery_queue` (delivery servisi dinler)
- `courier.*` -->`courier_queue` (delivery servisi dinler)

# Kurulum

### Gereksinimler
- Node.js 20+
- MongoDB 
- RabbitMQ
- Docker

## Kurulum Komutları
```bash
npm i -D typescript
npx tsc --init
npm install express mongoose jsonwebtoken amqplib bcrypt zod dotenv cookie-parser helmet morgan cors express-rate-limit
npm install -D @types/mongoose @types/express @types/jsonwebtoken @types/amqplib @types/bcrypt @types/cookie-parser @types/node @types/morgan @types/cors tsx nodemon
```

## Ortam Değişkenleri
```bash
PORT=3001
MONGODB_URI=mongodb://localhost:27017/food_ms_auth
JWT_SECRET=bu-deger-gizli
RABBITMQ_URI=amqp://localhost
RATE_LIMIT_WINDOW=600000
RATE_LIMIT_MAX_REQ=100
```
Tüm servisler başlatılırken environment değişkenleri **Zod schema validation** ile doğrulanır. Eksik veya hatalı formatta bir değişken tespit edilmesi durumunda servis **fail-fast** prensibiyle tamamen durdurulur ve başlatılmaz.



![gif](/food-delivery.png)