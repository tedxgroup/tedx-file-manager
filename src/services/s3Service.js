import {
  S3Client,
  ListObjectsV2Command,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

let s3Client = null;
let currentConfig = null;

export const initializeS3Client = (config) => {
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

export const listObjects = async (prefix = '') => {
  if (!s3Client || !currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const command = new ListObjectsV2Command({
    Bucket: currentConfig.bucketName,
    Prefix: prefix,
    Delimiter: '/',
  });

  const response = await s3Client.send(command);

  const folders = (response.CommonPrefixes || []).map((item) => ({
    key: item.Prefix,
    name: item.Prefix.replace(prefix, '').replace('/', ''),
    type: 'folder',
  }));

  const files = (response.Contents || [])
    .filter((item) => item.Key !== prefix)
    .map((item) => ({
      key: item.Key,
      name: item.Key.replace(prefix, ''),
      type: getFileType(item.Key),
      size: item.Size,
      lastModified: item.LastModified,
    }));

  return { folders, files };
};

export const uploadFile = async (file, prefix = '') => {
  if (!s3Client || !currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const key = prefix + file.name;

  const command = new PutObjectCommand({
    Bucket: currentConfig.bucketName,
    Key: key,
    Body: file,
    ContentType: file.type,
  });

  await s3Client.send(command);
  return key;
};

export const deleteObject = async (key) => {
  if (!s3Client || !currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const command = new DeleteObjectCommand({
    Bucket: currentConfig.bucketName,
    Key: key,
  });

  await s3Client.send(command);
};

export const createFolder = async (folderName, prefix = '') => {
  if (!s3Client || !currentConfig) {
    throw new Error('S3 client not initialized');
  }

  const key = prefix + folderName + '/';

  const command = new PutObjectCommand({
    Bucket: currentConfig.bucketName,
    Key: key,
    Body: '',
  });

  await s3Client.send(command);
  return key;
};

export const getPublicUrl = (key) => {
  if (!currentConfig) {
    throw new Error('S3 client not initialized');
  }

  return `https://${currentConfig.bucketName}.s3.${currentConfig.region}.amazonaws.com/${encodeURIComponent(key).replace(/%2F/g, '/')}`;
};

const getFileType = (key) => {
  const extension = key.split('.').pop()?.toLowerCase();

  const videoExtensions = ['mp4', 'mov', 'avi', 'mkv', 'webm'];
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];

  if (videoExtensions.includes(extension)) return 'video';
  if (imageExtensions.includes(extension)) return 'image';
  return 'file';
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
