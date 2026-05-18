// Storage abstraction.
// In production, set S3-compatible env vars (works with AWS S3, Cloudflare R2,
// Backblaze B2, MinIO). If they are not set, fall back to local-disk storage
// for development.

import fs from "fs";
import path from "path";
import {
  S3Client,
  PutObjectCommand,
  CreateBucketCommand,
  HeadBucketCommand,
} from "@aws-sdk/client-s3";
import { env } from "./env";

export interface StorageProvider {
  putObject(key: string, body: Buffer, contentType: string): Promise<string>;
  getPublicUrl(key: string): string;
}

class LocalDiskStorage implements StorageProvider {
  private root = path.resolve(process.cwd(), ".uploads");
  constructor() {
    if (!fs.existsSync(this.root)) fs.mkdirSync(this.root, { recursive: true });
  }
  async putObject(key: string, body: Buffer): Promise<string> {
    const full = path.join(this.root, key);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body);
    return this.getPublicUrl(key);
  }
  getPublicUrl(key: string): string {
    return `/files/${key}`;
  }
}

class S3CompatibleStorage implements StorageProvider {
  private client: S3Client;
  private bucket: string;
  private publicBaseUrl: string;

  constructor() {
    this.bucket = env.s3.bucket;
    this.client = new S3Client({
      region: env.s3.region,
      endpoint: env.s3.endpoint || undefined,
      forcePathStyle: env.s3.forcePathStyle,
      credentials: {
        accessKeyId: env.s3.accessKey,
        secretAccessKey: env.s3.secretKey,
      },
    });
    // If a CDN/public bucket URL is provided, prefer that.
    this.publicBaseUrl =
      env.s3.publicBaseUrl ||
      (env.s3.forcePathStyle
        ? `${env.s3.endpoint}/${this.bucket}`
        : `https://${this.bucket}.s3.${env.s3.region}.amazonaws.com`);

    // Best-effort: ensure bucket exists (no-op if it does).
    void this.ensureBucket();
  }

  private async ensureBucket(): Promise<void> {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
    } catch {
      try {
        await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
        // eslint-disable-next-line no-console
        console.log(`[storage] created bucket ${this.bucket}`);
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn(`[storage] could not auto-create bucket ${this.bucket}:`, (e as Error).message);
      }
    }
  }

  async putObject(key: string, body: Buffer, contentType: string): Promise<string> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );
    return this.getPublicUrl(key);
  }

  getPublicUrl(key: string): string {
    return `${this.publicBaseUrl}/${key}`;
  }
}

const useS3 = Boolean(env.s3.accessKey && env.s3.secretKey && env.s3.bucket);

export const storage: StorageProvider = useS3
  ? new S3CompatibleStorage()
  : new LocalDiskStorage();

// eslint-disable-next-line no-console
console.log(`[storage] using ${useS3 ? "S3-compatible" : "local-disk"} provider`);

export const STORAGE_PUBLIC_PREFIX = "/files";
export const STORAGE_BUCKET = env.s3.bucket;
