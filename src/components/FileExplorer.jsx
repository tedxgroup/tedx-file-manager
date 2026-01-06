import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Folder,
  File,
  Video,
  Image,
  ChevronRight,
  Home,
  Upload,
  Trash2,
  FolderPlus,
  Link,
  LogOut,
  RefreshCw,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  listObjects,
  uploadFile,
  deleteObject,
  createFolder,
  getPublicUrl,
  formatFileSize,
  getConfig,
} from '../services/s3Service';
import Toast from './Toast';

const FileExplorer = ({ onLogout }) => {
  const [currentPath, setCurrentPath] = useState('');
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [hoveredItem, setHoveredItem] = useState(null);

  const fileInputRef = useRef(null);
  const config = getConfig();

  const loadObjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await listObjects(currentPath);
      setFolders(result.folders);
      setFiles(result.files);
    } catch (err) {
      console.error('Error loading objects:', err);
      if (err.name === 'NetworkError' || err.message.includes('CORS')) {
        setError(
          'CORS Error: Please check your S3 bucket CORS configuration. Make sure your bucket allows requests from this origin.'
        );
      } else if (
        err.name === 'AccessDenied' ||
        err.message.includes('Access Denied')
      ) {
        setError(
          'Access Denied: Please check your AWS credentials and bucket permissions.'
        );
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [currentPath]);

  useEffect(() => {
    loadObjects();
  }, [loadObjects]);

  const navigateToFolder = (folderKey) => {
    setCurrentPath(folderKey);
  };

  const navigateUp = () => {
    const parts = currentPath.split('/').filter(Boolean);
    parts.pop();
    setCurrentPath(parts.length > 0 ? parts.join('/') + '/' : '');
  };

  const getBreadcrumbs = () => {
    const parts = currentPath.split('/').filter(Boolean);
    const breadcrumbs = [{ name: 'Home', path: '' }];

    let accumulatedPath = '';
    parts.forEach((part) => {
      accumulatedPath += part + '/';
      breadcrumbs.push({ name: part, path: accumulatedPath });
    });

    return breadcrumbs;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    await handleUpload(droppedFiles);
  };

  const handleFileSelect = async (e) => {
    const selectedFiles = Array.from(e.target.files);
    await handleUpload(selectedFiles);
    e.target.value = '';
  };

  const handleUpload = async (filesToUpload) => {
    if (filesToUpload.length === 0) return;

    setIsUploading(true);

    try {
      for (const file of filesToUpload) {
        await uploadFile(file, currentPath);
      }

      setToast({
        message: `${filesToUpload.length} file(s) uploaded successfully!`,
        type: 'success',
      });

      await loadObjects();
    } catch (err) {
      console.error('Upload error:', err);
      setToast({
        message: `Upload failed: ${err.message}`,
        type: 'error',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (key) => {
    try {
      await deleteObject(key);
      setToast({
        message: 'File deleted successfully!',
        type: 'success',
      });
      setShowDeleteModal(null);
      await loadObjects();
    } catch (err) {
      console.error('Delete error:', err);
      setToast({
        message: `Delete failed: ${err.message}`,
        type: 'error',
      });
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      await createFolder(newFolderName.trim(), currentPath);
      setToast({
        message: 'Folder created successfully!',
        type: 'success',
      });
      setShowFolderModal(false);
      setNewFolderName('');
      await loadObjects();
    } catch (err) {
      console.error('Create folder error:', err);
      setToast({
        message: `Failed to create folder: ${err.message}`,
        type: 'error',
      });
    }
  };

  const handleCopyLink = async (key) => {
    const url = getPublicUrl(key);

    try {
      await navigator.clipboard.writeText(url);
      setToast({
        message: 'Link copiado!',
        type: 'success',
      });
    } catch (err) {
      console.error('Copy error:', err);
      setToast({
        message: 'Failed to copy link',
        type: 'error',
      });
    }
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'video':
        return <Video className="w-8 h-8 text-purple-400" />;
      case 'image':
        return <Image className="w-8 h-8 text-blue-400" />;
      default:
        return <File className="w-8 h-8 text-gray-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] p-4 md:p-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">
            <span className="gradient-text">TEDx</span>{' '}
            <span className="text-white">File Manager</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {config?.bucketName} ({config?.region})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadObjects}
            className="flex items-center gap-2 px-4 py-2 bg-[#252525] border border-[#1C1C1C] rounded-lg text-gray-300 hover:text-white hover:border-gray-600 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 bg-[#252525] border border-[#1C1C1C] rounded-lg text-gray-300 hover:text-red-400 hover:border-red-500/50 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1 flex-wrap">
          {getBreadcrumbs().map((crumb, index, arr) => (
            <div key={crumb.path} className="flex items-center">
              <button
                onClick={() => setCurrentPath(crumb.path)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md transition-all ${
                  index === arr.length - 1
                    ? 'text-emerald-400 font-medium'
                    : 'text-gray-400 hover:text-white hover:bg-[#252525]'
                }`}
              >
                {index === 0 && <Home className="w-4 h-4" />}
                {crumb.name}
              </button>
              {index < arr.length - 1 && (
                <ChevronRight className="w-4 h-4 text-gray-600" />
              )}
            </div>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFolderModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#252525] border border-[#1C1C1C] rounded-lg text-gray-300 hover:text-white hover:border-gray-600 transition-all"
          >
            <FolderPlus className="w-4 h-4" />
            <span className="hidden sm:inline">New Folder</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-4 py-2 gradient-bg text-white font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isUploading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Upload</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-red-400 font-medium mb-1">Connection Error</h3>
              <p className="text-red-300/80 text-sm">{error}</p>
              <p className="text-gray-500 text-xs mt-3">
                Tip: Make sure your bucket has proper CORS configuration and your
                IAM user has the necessary S3 permissions.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative bg-[#252525] border-2 border-dashed rounded-xl min-h-[400px] transition-all ${
          isDragging
            ? 'border-emerald-500 bg-emerald-500/5'
            : 'border-[#1C1C1C]'
        }`}
      >
        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0A0A0A]/80 rounded-xl z-10">
            <div className="text-center">
              <Upload className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <p className="text-emerald-400 font-medium">Drop files here to upload</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center h-[400px]">
            <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          </div>
        ) : folders.length === 0 && files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[400px] text-center">
            <Folder className="w-16 h-16 text-gray-600 mb-4" />
            <p className="text-gray-400 mb-2">This folder is empty</p>
            <p className="text-gray-600 text-sm">
              Drag and drop files here or use the upload button
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 p-4">
            {/* Folders */}
            {folders.map((folder) => (
              <div
                key={folder.key}
                onDoubleClick={() => navigateToFolder(folder.key)}
                className="group relative bg-[#0A0A0A] border border-[#1C1C1C] rounded-xl p-4 cursor-pointer hover:border-emerald-500/30 hover:bg-[#1A1A1A] transition-all"
              >
                <div className="flex flex-col items-center text-center">
                  <Folder className="w-12 h-12 text-emerald-400 mb-3" />
                  <p className="text-gray-200 text-sm font-medium truncate w-full">
                    {folder.name}
                  </p>
                </div>
              </div>
            ))}

            {/* Files */}
            {files.map((file) => (
              <div
                key={file.key}
                onMouseEnter={() => setHoveredItem(file.key)}
                onMouseLeave={() => setHoveredItem(null)}
                className="group relative bg-[#0A0A0A] border border-[#1C1C1C] rounded-xl p-4 hover:border-gray-600 transition-all"
              >
                <div className="flex flex-col items-center text-center">
                  {getFileIcon(file.type)}
                  <p className="text-gray-200 text-sm font-medium truncate w-full mt-3 mb-1">
                    {file.name}
                  </p>
                  <p className="text-gray-500 text-xs">
                    {formatFileSize(file.size)}
                  </p>
                </div>

                {/* Action Overlay */}
                {hoveredItem === file.key && (
                  <div className="absolute inset-0 bg-[#0A0A0A]/90 rounded-xl flex items-center justify-center gap-2 animate-fade-in">
                    <button
                      onClick={() => handleCopyLink(file.key)}
                      className="flex items-center gap-1.5 px-3 py-2 gradient-bg text-white text-xs font-medium rounded-lg hover:opacity-90 transition-opacity"
                    >
                      <Link className="w-3.5 h-3.5" />
                      Copy Link
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(file)}
                      className="flex items-center gap-1.5 px-3 py-2 bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-medium rounded-lg hover:bg-red-500/30 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#252525] border border-[#1C1C1C] rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-white mb-2">
              Delete File?
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Are you sure you want to delete{' '}
              <span className="text-white font-medium">
                {showDeleteModal.name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="px-4 py-2 bg-[#0A0A0A] border border-[#1C1C1C] rounded-lg text-gray-300 hover:text-white hover:border-gray-600 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteModal.key)}
                className="px-4 py-2 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#252525] border border-[#1C1C1C] rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                Create New Folder
              </h3>
              <button
                onClick={() => {
                  setShowFolderModal(false);
                  setNewFolderName('');
                }}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="w-full bg-[#0A0A0A] border border-[#1C1C1C] rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all mb-4"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFolder();
              }}
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowFolderModal(false);
                  setNewFolderName('');
                }}
                className="px-4 py-2 bg-[#0A0A0A] border border-[#1C1C1C] rounded-lg text-gray-300 hover:text-white hover:border-gray-600 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFolder}
                disabled={!newFolderName.trim()}
                className="px-4 py-2 gradient-bg text-white font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default FileExplorer;
