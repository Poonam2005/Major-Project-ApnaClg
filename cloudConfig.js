const cloudinaryModule = require("cloudinary");
const cloudinaryStorage = require("multer-storage-cloudinary");

cloudinaryModule.v2.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = cloudinaryStorage({
  cloudinary: cloudinaryModule,
  folder: "wanderlust_DEV",
  allowedFormats: ["jpeg", "png", "jpg"],
});

module.exports = {
  cloudinary: cloudinaryModule.v2,
  storage,
};
