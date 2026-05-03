import { v2 as cloudinary } from "cloudinary";
import { env, cloudinaryEnabled } from "../config/env";

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export async function uploadToCloudinary(buffer: Buffer, mime: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: env.cloudinary.folder, resource_type: "image" },
      (err, res) => {
        if (err || !res) return reject(err);
        resolve(res.secure_url);
      }
    );
    stream.end(buffer);
  });
}

export { cloudinaryEnabled };
