import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';
import { logger } from '../utils/logger';

interface UploadOptions {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  folder?: string;
}

interface ImageVariant {
  suffix: string;
  width: number;
  height?: number;
  quality?: number;
}

class ImageUploadService {
  private s3Client: S3Client;
  private bucketName: string;
  private cloudFrontUrl?: string;

  constructor() {
    this.bucketName = process.env.AWS_S3_BUCKET || '';
    this.cloudFrontUrl = process.env.AWS_CLOUDFRONT_URL;

    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'eu-central-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      },
    });
  }

  async uploadImage(options: UploadOptions): Promise<string[]> {
    const { buffer, mimetype, originalname, folder = 'menu-items' } = options;
    
    // Generate unique filename
    const fileExtension = originalname.split('.').pop();
    const baseFileName = `${uuidv4()}`;
    
    // Define image variants
    const variants: ImageVariant[] = [
      { suffix: 'original', width: 1200, quality: 90 },
      { suffix: 'large', width: 800, quality: 85 },
      { suffix: 'medium', width: 400, quality: 85 },
      { suffix: 'thumb', width: 200, height: 200, quality: 80 },
    ];

    const uploadedUrls: string[] = [];

    try {
      // Process and upload each variant
      for (const variant of variants) {
        const processedBuffer = await this.processImage(buffer, variant);
        const key = `${folder}/${baseFileName}-${variant.suffix}.${fileExtension}`;
        
        const command = new PutObjectCommand({
          Bucket: this.bucketName,
          Key: key,
          Body: processedBuffer,
          ContentType: mimetype,
          CacheControl: 'max-age=31536000', // 1 year
          Metadata: {
            originalName: originalname,
            variant: variant.suffix,
          },
        });

        await this.s3Client.send(command);
        
        const url = this.getImageUrl(key);
        uploadedUrls.push(url);
        
        logger.info('Image variant uploaded', { 
          key, 
          variant: variant.suffix,
          size: processedBuffer.length 
        });
      }

      return uploadedUrls;
    } catch (error) {
      logger.error('Failed to upload image', { error, originalname });
      throw new Error('Image upload failed');
    }
  }

  async deleteImage(imageUrl: string): Promise<void> {
    try {
      // Extract key from URL
      const key = this.extractKeyFromUrl(imageUrl);
      
      if (!key) {
        throw new Error('Invalid image URL');
      }

      // Delete all variants
      const baseKey = key.replace(/-\w+\.\w+$/, '');
      const variants = ['original', 'large', 'medium', 'thumb'];
      
      for (const variant of variants) {
        const variantKey = `${baseKey}-${variant}.${key.split('.').pop()}`;
        
        const command = new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: variantKey,
        });

        await this.s3Client.send(command);
      }

      logger.info('Image deleted', { key });
    } catch (error) {
      logger.error('Failed to delete image', { error, imageUrl });
      throw new Error('Image deletion failed');
    }
  }

  private async processImage(buffer: Buffer, variant: ImageVariant): Promise<Buffer> {
    let sharpInstance = sharp(buffer);

    // Resize image
    if (variant.height) {
      // Crop to exact dimensions
      sharpInstance = sharpInstance.resize(variant.width, variant.height, {
        fit: 'cover',
        position: 'center',
      });
    } else {
      // Resize width, maintain aspect ratio
      sharpInstance = sharpInstance.resize(variant.width, null, {
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    // Convert to WebP for better compression
    sharpInstance = sharpInstance.webp({
      quality: variant.quality || 85,
    });

    return sharpInstance.toBuffer();
  }

  private getImageUrl(key: string): string {
    if (this.cloudFrontUrl) {
      return `${this.cloudFrontUrl}/${key}`;
    }
    
    return `https://${this.bucketName}.s3.${process.env.AWS_REGION || 'eu-central-1'}.amazonaws.com/${key}`;
  }

  private extractKeyFromUrl(url: string): string | null {
    if (this.cloudFrontUrl && url.startsWith(this.cloudFrontUrl)) {
      return url.replace(this.cloudFrontUrl + '/', '');
    }
    
    const s3UrlPattern = new RegExp(`https://${this.bucketName}\\.s3\\.[^.]+\\.amazonaws\\.com/(.+)`);
    const match = url.match(s3UrlPattern);
    
    return match ? match[1] : null;
  }

  // Helper method to generate signed URLs for private buckets
  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    // Implementation for signed URLs if needed
    // This would use @aws-sdk/s3-request-presigner
    return this.getImageUrl(key);
  }
}

export const imageUploadService = new ImageUploadService();