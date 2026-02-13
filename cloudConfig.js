const cloudinaryModule = require("cloudinary");
const multer = require("multer");

const cloudinaryStorage = require("multer-storage-cloudinary");


// configure cloudinary v2 API
cloudinaryModule.v2.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

// IMPORTANT: pass the ROOT module
const storage = cloudinaryStorage({
  cloudinary: cloudinaryModule,
  folder: "wanderlust_DEV",
  allowedFormats: ["jpeg", "png", "jpg"],
});

module.exports = {
  cloudinary: cloudinaryModule.v2,
  storage,
};