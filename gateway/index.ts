import dotenv from 'dotenv';
import express from 'express';
import proxy from 'express-http-proxy';

//Değişkenleri yükle
dotenv.config();


//Express uygulaması oluştur
const app=express();

//Gerekli yönlendirmeleri ayarla
app.use("/api/auth",proxy(process.env.AUTH_SERVICE_URL!))
app.use("/api/delivery",proxy(process.env.DELIVERY_SERVICE_URL!))
app.use("/api/order",proxy(process.env.ORDER_SERVICE_URL!))
app.use("/api/restaurants",proxy(process.env.RESTAURANT_SERVICE_URL!))

//Gateway portunu ayarla
app.listen(process.env.PORT,()=>{
  console.log(`🚪 Gateway ${process.env.PORT} portunda çalışıyor`)
})