// Storage abstraction. Default impl is a local-disk stub for dev.
// Swap with AWS S3 / MinIO using @aws-sdk/client-s3 in production.

import fs from "fs";
import path from "path";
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

// In production swap this with an S3 implementation that uses env.s3.*
export const storage: StorageProvider = new LocalDiskStorage();

export const STORAGE_PUBLIC_PREFIX = "/files";
export const STORAGE_BUCKET = env.s3.bucket;
