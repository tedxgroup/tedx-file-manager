import {
  S3Client,
  ListObjectsV2Command,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

export interface S3Config {
  bucketName: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export interface S3Object {
  key: string;
  name: string;
  type: 'folder' | 'video' | 'image' | 'file';
  size?: number;
  lastModified?: Date;
}

let s3Client: S3Client | null = null;
let currentConfig: S3Config | null = null;

export const initializeS3Client = (config: S3Config) => {
  currentConfig = config;
  s3Client = new S3Client({
    region: config.region,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
  return s3Client;
};

export const getS3Client = () => s3Client;
export const getConfig = () => currentConfig;

export const listObjects = async (prefix: string = '') => {
  if (!s3Client || !currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const command = new ListObjectsV2Command({
    Bucket: currentConfig.bucketName,
    Prefix: prefix,
    Delimiter: '/',
  });

  const response = await s3Client.send(command);

  const folders: S3Object[] = (response.CommonPrefixes || []).map((item) => ({
    key: item.Prefix || '',
    name: (item.Prefix || '').replace(prefix, '').replace('/', ''),
    type: 'folder' as const,
  }));

  const files: S3Object[] = (response.Contents || [])
    .filter((item) => item.Key !== prefix)
    .map((item) => ({
      key: item.Key || '',
      name: (item.Key || '').replace(prefix, ''),
      type: getFileType(item.Key || ''),
      size: item.Size,
      lastModified: item.LastModified,
    }));

  return { folders, files };
};

export const uploadFile = async (file: File, prefix: string = '') => {
  if (!s3Client || !currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const key = prefix + file.name;
  const arrayBuffer = await file.arrayBuffer();

  const command = new PutObjectCommand({
    Bucket: currentConfig.bucketName,
    Key: key,
    Body: new Uint8Array(arrayBuffer),
    ContentType: file.type,
  });

  await s3Client.send(command);
  return key;
};

export const deleteObject = async (key: string) => {
  if (!s3Client || !currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const command = new DeleteObjectCommand({
    Bucket: currentConfig.bucketName,
    Key: key,
  });

  await s3Client.send(command);
};

export const createFolder = async (folderName: string, prefix: string = '') => {
  if (!s3Client || !currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const key = prefix + folderName + '/';

  const command = new PutObjectCommand({
    Bucket: currentConfig.bucketName,
    Key: key,
    Body: new Uint8Array(0),
  });

  await s3Client.send(command);
  return key;
};

export const getPublicUrl = (key: string) => {
  if (!currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const encodedKey = key
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');

  return `https://${currentConfig.bucketName}.s3.${currentConfig.region}.amazonaws.com/${encodedKey}`;
};

const getFileType = (key: string): 'video' | 'image' | 'file' => {
  const extension = key.split('.').pop()?.toLowerCase();

  const videoExtensions = ['mp4', 'mov', 'avi', 'mkv', 'webm', 'flv', 'wmv'];
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'];

  if (videoExtensions.includes(extension || '')) return 'video';
  if (imageExtensions.includes(extension || '')) return 'image';
  return 'file';
};

export const formatFileSize = (bytes: number | undefined): string => {
  if (!bytes || bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
