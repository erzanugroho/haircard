import { writeFile, readFile, mkdir } from "fs/promises";
import { dirname, join, resolve, sep } from "path";
import crypto from "crypto";

export interface StorageProvider {
  upload(buffer: Buffer, key: string, contentType: string): Promise<string>;
  getUrl(key: string): string;
  download(key: string): Promise<Buffer>;
}

// --- Local filesystem (dev fallback) ---
class LocalStorage implements StorageProvider {
  private dir: string;

  constructor() {
    this.dir = join(process.cwd(), ".storage");
  }

  private pathForKey(key: string): string {
    const normalizedKey = storageKeyFromUrl(key);
    const segments = normalizedKey.split("/").filter(Boolean);
    if (!segments.length || segments.some((segment) => segment === ".." || segment.includes("\\"))) {
      throw new Error("Invalid storage key");
    }

    const root = resolve(this.dir);
    const filePath = resolve(root, ...segments);
    if (filePath !== root && !filePath.startsWith(root + sep)) {
      throw new Error("Storage key escapes storage root");
    }
    return filePath;
  }

  async upload(buffer: Buffer, key: string, contentType: string): Promise<string> {
    void contentType;
    const filePath = this.pathForKey(key);
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, buffer);
    return key;
  }

  getUrl(key: string): string {
    return `/api/storage/${key}`;
  }

  async download(key: string): Promise<Buffer> {
    return readFile(this.pathForKey(key));
  }
}

// --- Cloudflare R2 (S3-compatible) ---
class R2Storage implements StorageProvider {
  private bucket: string;
  private endpoint: string;
  private accessKey: string;
  private secretKey: string;
  private publicUrl: string;

  constructor() {
    this.bucket = process.env.R2_BUCKET!;
    this.endpoint = process.env.R2_ENDPOINT!; // https://<account_id>.r2.cloudflarestorage.com
    this.accessKey = process.env.R2_ACCESS_KEY!;
    this.secretKey = process.env.R2_SECRET_KEY!;
    this.publicUrl = process.env.R2_PUBLIC_URL || "";
  }

  private sign(method: string, key: string, contentType: string, payloadHash: string): Record<string, string> {
    const now = new Date();
    const dateStamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const shortDate = dateStamp.slice(0, 8);
    const region = "auto";
    const service = "s3";
    const host = new URL(this.endpoint).host;
    const canonicalUri = `/${this.bucket}/${key}`;

    const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
    const canonicalHeaders = `content-type:${contentType}\nhost:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${dateStamp}\n`;
    const canonicalRequest = `${method}\n${canonicalUri}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;

    const scope = `${shortDate}/${region}/${service}/aws4_request`;
    const stringToSign = `AWS4-HMAC-SHA256\n${dateStamp}\n${scope}\n${crypto.createHash("sha256").update(canonicalRequest).digest("hex")}`;

    const kDate = crypto.createHmac("sha256", `AWS4${this.secretKey}`).update(shortDate).digest();
    const kRegion = crypto.createHmac("sha256", kDate).update(region).digest();
    const kService = crypto.createHmac("sha256", kRegion).update(service).digest();
    const kSigning = crypto.createHmac("sha256", kService).update("aws4_request").digest();
    const signature = crypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");

    return {
      "x-amz-date": dateStamp,
      "x-amz-content-sha256": payloadHash,
      "Content-Type": contentType,
      Authorization: `AWS4-HMAC-SHA256 Credential=${this.accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    };
  }

  async upload(buffer: Buffer, key: string, contentType: string): Promise<string> {
    const url = `${this.endpoint}/${this.bucket}/${key}`;
    const payloadHash = crypto.createHash("sha256").update(buffer).digest("hex");
    const headers = this.sign("PUT", key, contentType, payloadHash);

    const res = await fetch(url, {
      method: "PUT",
      headers: { ...headers, "Content-Length": buffer.length.toString() },
      body: new Uint8Array(buffer),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`R2 upload failed (${res.status}): ${text}`);
    }
    return key;
  }

  getUrl(key: string): string {
    if (this.publicUrl) return `${this.publicUrl}/${key}`;
    return `${this.endpoint}/${this.bucket}/${key}`;
  }

  async download(key: string): Promise<Buffer> {
    const url = `${this.endpoint}/${this.bucket}/${key}`;
    const payloadHash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"; // empty body
    const headers = this.sign("GET", key, "application/octet-stream", payloadHash);

    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`R2 download failed: ${res.status} ${await res.text()}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0) throw new Error(`R2 download returned empty file for key: ${key}`);
    return buf;
  }
}

// --- Factory ---
function createStorage(): StorageProvider {
  if (process.env.R2_BUCKET && process.env.R2_ENDPOINT) {
    return new R2Storage();
  }
  return new LocalStorage();
}

export const storage = createStorage();

export function storageKeyFromUrl(value: string): string {
  let key = value.trim();
  if (!key) throw new Error("Missing storage key");

  key = key.replace(/^\/api\/storage\//, "");

  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  if (publicUrl && key.startsWith(publicUrl + "/")) {
    key = key.slice(publicUrl.length + 1);
  }

  const endpoint = process.env.R2_ENDPOINT?.replace(/\/+$/, "");
  const bucket = process.env.R2_BUCKET;
  if (endpoint && bucket && key.startsWith(`${endpoint}/${bucket}/`)) {
    key = key.slice(`${endpoint}/${bucket}/`.length);
  }

  if (/^https?:\/\//i.test(key)) {
    const url = new URL(key);
    key = url.pathname.replace(/^\/+/, "");
    if (bucket && key.startsWith(`${bucket}/`)) {
      key = key.slice(bucket.length + 1);
    }
  }

  return decodeURIComponent(key).replace(/^\/+/, "");
}

export function generateKey(prefix: string, ext: string): string {
  const id = crypto.randomBytes(16).toString("hex");
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "/");
  return `${prefix}/${date}/${id}.${ext}`;
}
