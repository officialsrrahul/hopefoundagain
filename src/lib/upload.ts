import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

/**
 * Uploads a File object to Cloudinary and returns the secure URL.
 * Used by /api/upload route handler.
 */
export async function uploadImage(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'hopefoundagain',
        resource_type: 'image',
        // Auto-optimize quality and format
        quality: 'auto',
        fetch_format: 'auto',
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error('Upload failed'));
        resolve(result.secure_url);
      }
    );
    uploadStream.end(buffer);
  });
}

/**
 * Deletes an image from Cloudinary by its public ID.
 * Useful when a post is deleted.
 */
export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

/**
 * Extracts the Cloudinary public_id from a secure_url.
 * Example: https://res.cloudinary.com/demo/image/upload/v123/hopefoundagain/abc.jpg
 * Returns: hopefoundagain/abc
 */
export function extractPublicId(url: string): string {
  const parts = url.split('/');
  const uploadIndex = parts.indexOf('upload');
  // Skip the version segment (vXXXXXX)
  const afterVersion = parts.slice(uploadIndex + 2);
  const withoutExtension = afterVersion.join('/').replace(/\.[^.]+$/, '');
  return withoutExtension;
}
