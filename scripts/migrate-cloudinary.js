require("dotenv").config();

const fs = require("fs");
const os = require("os");
const path = require("path");
const mongoose = require("mongoose");
const Listing = require("../models/listing");
const { cloudinary } = require("../cloudConfig");

const PLACEHOLDER_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6i8AAAAASUVORK5CYII=";

function ensureLocalSource(filename) {
  const uploadPath = path.join(__dirname, "..", "public", "uploads", filename);

  if (fs.existsSync(uploadPath)) {
    return { filePath: uploadPath, usedPlaceholder: false };
  }

  const ext = path.extname(filename).toLowerCase() || ".png";
  const tempPath = path.join(os.tmpdir(), `cloudinary-migrate-${Date.now()}-${filename}`);

  if (ext === ".png") {
    fs.writeFileSync(tempPath, Buffer.from(PLACEHOLDER_PNG_BASE64, "base64"));
    return { filePath: tempPath, usedPlaceholder: true };
  }

  return null;
}

async function migrate() {
  await mongoose.connect(process.env.DB_URL);

  const listings = await Listing.find({
    "image.url": { $regex: "^/uploads/" },
  });

  if (!listings.length) {
    console.log("No local upload images found to migrate.");
    await mongoose.connection.close();
    return;
  }

  let migrated = 0;
  let placeholders = 0;
  let skipped = 0;

  for (const listing of listings) {
    const filename = listing.image?.filename || path.basename(listing.image?.url || "");
    const source = ensureLocalSource(filename);

    if (!source) {
      skipped += 1;
      console.log(`Skipped "${listing.title}" because source file is missing: ${filename}`);
      continue;
    }

    const uploadResult = await cloudinary.uploader.upload(source.filePath, {
      folder: "wanderlust_DEV",
    });

    listing.image = {
      url: uploadResult.secure_url,
      filename: uploadResult.public_id,
    };
    await listing.save();

    migrated += 1;
    if (source.usedPlaceholder) {
      placeholders += 1;
      console.log(`Migrated "${listing.title}" with a placeholder image because ${filename} was missing locally.`);
      fs.unlinkSync(source.filePath);
    } else {
      console.log(`Migrated "${listing.title}" to Cloudinary.`);
    }
  }

  console.log(`Done. Migrated ${migrated} listing(s), including ${placeholders} placeholder upload(s). Skipped ${skipped}.`);
  await mongoose.connection.close();
}

migrate().catch(async (err) => {
  console.error(err);
  await mongoose.connection.close();
  process.exit(1);
});
