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

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0A0A0A',
    padding: '24px',
  },
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '24px',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: '0.875rem',
    marginTop: '4px',
  },
  headerButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    backgroundColor: '#252525',
    border: '1px solid #1C1C1C',
    borderRadius: '8px',
    color: '#D1D5DB',
    cursor: 'pointer',
    fontSize: '0.875rem',
    transition: 'all 0.2s',
  },
  primaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    background: 'linear-gradient(135deg, #10B981, #059669)',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontWeight: '500',
    cursor: 'pointer',
    fontSize: '0.875rem',
    transition: 'opacity 0.2s',
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '24px',
  },
  breadcrumbs: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flexWrap: 'wrap',
  },
  breadcrumbButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 8px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '6px',
    color: '#9CA3AF',
    cursor: 'pointer',
    fontSize: '0.875rem',
    transition: 'all 0.2s',
  },
  breadcrumbActive: {
    color: '#10B981',
    fontWeight: '500',
  },
  dropZone: {
    position: 'relative',
    backgroundColor: '#252525',
    border: '2px dashed #1C1C1C',
    borderRadius: '12px',
    minHeight: '400px',
    transition: 'all 0.2s',
  },
  dropZoneActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '16px',
    padding: '16px',
  },
  card: {
    position: 'relative',
    backgroundColor: '#0A0A0A',
    border: '1px solid #1C1C1C',
    borderRadius: '12px',
    padding: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  cardContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  fileName: {
    color: '#E5E7EB',
    fontSize: '0.875rem',
    fontWeight: '500',
    marginTop: '12px',
    marginBottom: '4px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    width: '100%',
  },
  fileSize: {
    color: '#6B7280',
    fontSize: '0.75rem',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(10, 10, 10, 0.9)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  copyButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    background: 'linear-gradient(135deg, #10B981, #059669)',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  deleteButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '8px',
    color: '#F87171',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  modal: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    padding: '16px',
  },
  modalContent: {
    backgroundColor: '#252525',
    border: '1px solid #1C1C1C',
    borderRadius: '12px',
    padding: '24px',
    maxWidth: '400px',
    width: '100%',
  },
  modalTitle: {
    fontSize: '1.125rem',
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: '8px',
  },
  modalText: {
    color: '#9CA3AF',
    fontSize: '0.875rem',
    marginBottom: '24px',
  },
  modalButtons: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
  },
  input: {
    width: '100%',
    backgroundColor: '#0A0A0A',
    border: '1px solid #1C1C1C',
    borderRadius: '8px',
    padding: '12px 16px',
    color: '#ffffff',
    fontSize: '0.95rem',
    outline: 'none',
    marginBottom: '16px',
    boxSizing: 'border-box',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '400px',
    textAlign: 'center',
  },
  error: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '2px solid rgba(16, 185, 129, 0.3)',
    borderTopColor: '#10B981',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};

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
    const iconStyle = { width: '32px', height: '32px' };
    switch (type) {
      case 'video':
        return <Video style={{ ...iconStyle, color: '#A78BFA' }} />;
      case 'image':
        return <Image style={{ ...iconStyle, color: '#60A5FA' }} />;
      default:
        return <File style={{ ...iconStyle, color: '#9CA3AF' }} />;
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>
            <span className="gradient-text">TEDx</span>{' '}
            <span style={{ color: '#ffffff' }}>File Manager</span>
          </h1>
          <p style={styles.subtitle}>
            {config?.bucketName} ({config?.region})
          </p>
        </div>

        <div style={styles.headerButtons}>
          <button
            onClick={loadObjects}
            style={styles.button}
            onMouseEnter={(e) => (e.target.style.color = '#ffffff')}
            onMouseLeave={(e) => (e.target.style.color = '#D1D5DB')}
          >
            <RefreshCw
              style={{
                width: '16px',
                height: '16px',
                animation: isLoading ? 'spin 1s linear infinite' : 'none',
              }}
            />
            Refresh
          </button>

          <button
            onClick={onLogout}
            style={styles.button}
            onMouseEnter={(e) => (e.target.style.color = '#F87171')}
            onMouseLeave={(e) => (e.target.style.color = '#D1D5DB')}
          >
            <LogOut style={{ width: '16px', height: '16px' }} />
            Logout
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div style={styles.toolbar}>
        {/* Breadcrumbs */}
        <nav style={styles.breadcrumbs}>
          {getBreadcrumbs().map((crumb, index, arr) => (
            <div key={crumb.path} style={{ display: 'flex', alignItems: 'center' }}>
              <button
                onClick={() => setCurrentPath(crumb.path)}
                style={{
                  ...styles.breadcrumbButton,
                  ...(index === arr.length - 1 ? styles.breadcrumbActive : {}),
                }}
              >
                {index === 0 && <Home style={{ width: '16px', height: '16px' }} />}
                {crumb.name}
              </button>
              {index < arr.length - 1 && (
                <ChevronRight style={{ width: '16px', height: '16px', color: '#4B5563' }} />
              )}
            </div>
          ))}
        </nav>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={() => setShowFolderModal(true)} style={styles.button}>
            <FolderPlus style={{ width: '16px', height: '16px' }} />
            New Folder
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            style={{
              ...styles.primaryButton,
              opacity: isUploading ? 0.5 : 1,
              cursor: isUploading ? 'not-allowed' : 'pointer',
            }}
          >
            {isUploading ? (
              <div style={{ ...styles.spinner, width: '16px', height: '16px' }} />
            ) : (
              <Upload style={{ width: '16px', height: '16px' }} />
            )}
            Upload
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div style={styles.error}>
          <AlertCircle style={{ width: '24px', height: '24px', color: '#F87171', flexShrink: 0 }} />
          <div>
            <h3 style={{ color: '#F87171', fontWeight: '500', marginBottom: '4px' }}>
              Connection Error
            </h3>
            <p style={{ color: 'rgba(248, 113, 113, 0.8)', fontSize: '0.875rem' }}>{error}</p>
            <p style={{ color: '#6B7280', fontSize: '0.75rem', marginTop: '12px' }}>
              Tip: Make sure your bucket has proper CORS configuration and your IAM user has the
              necessary S3 permissions.
            </p>
          </div>
        </div>
      )}

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          ...styles.dropZone,
          ...(isDragging ? styles.dropZoneActive : {}),
        }}
      >
        {isDragging && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(10, 10, 10, 0.8)',
              borderRadius: '12px',
              zIndex: 10,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <Upload style={{ width: '48px', height: '48px', color: '#10B981', margin: '0 auto 12px' }} />
              <p style={{ color: '#10B981', fontWeight: '500' }}>Drop files here to upload</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px' }}>
            <div style={styles.spinner} />
          </div>
        ) : folders.length === 0 && files.length === 0 ? (
          <div style={styles.emptyState}>
            <Folder style={{ width: '64px', height: '64px', color: '#4B5563', marginBottom: '16px' }} />
            <p style={{ color: '#9CA3AF', marginBottom: '8px' }}>This folder is empty</p>
            <p style={{ color: '#4B5563', fontSize: '0.875rem' }}>
              Drag and drop files here or use the upload button
            </p>
          </div>
        ) : (
          <div style={styles.grid}>
            {/* Folders */}
            {folders.map((folder) => (
              <div
                key={folder.key}
                onDoubleClick={() => navigateToFolder(folder.key)}
                style={styles.card}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)';
                  e.currentTarget.style.backgroundColor = '#1A1A1A';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#1C1C1C';
                  e.currentTarget.style.backgroundColor = '#0A0A0A';
                }}
              >
                <div style={styles.cardContent}>
                  <Folder style={{ width: '48px', height: '48px', color: '#10B981' }} />
                  <p style={styles.fileName}>{folder.name}</p>
                </div>
              </div>
            ))}

            {/* Files */}
            {files.map((file) => (
              <div
                key={file.key}
                onMouseEnter={() => setHoveredItem(file.key)}
                onMouseLeave={() => setHoveredItem(null)}
                style={styles.card}
              >
                <div style={styles.cardContent}>
                  {getFileIcon(file.type)}
                  <p style={styles.fileName}>{file.name}</p>
                  <p style={styles.fileSize}>{formatFileSize(file.size)}</p>
                </div>

                {/* Action Overlay */}
                {hoveredItem === file.key && (
                  <div style={styles.overlay}>
                    <button onClick={() => handleCopyLink(file.key)} style={styles.copyButton}>
                      <Link style={{ width: '14px', height: '14px' }} />
                      Copy Link
                    </button>
                    <button onClick={() => setShowDeleteModal(file)} style={styles.deleteButton}>
                      <Trash2 style={{ width: '14px', height: '14px' }} />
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
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h3 style={styles.modalTitle}>Delete File?</h3>
            <p style={styles.modalText}>
              Are you sure you want to delete{' '}
              <span style={{ color: '#ffffff', fontWeight: '500' }}>{showDeleteModal.name}</span>?
              This action cannot be undone.
            </p>
            <div style={styles.modalButtons}>
              <button
                onClick={() => setShowDeleteModal(null)}
                style={styles.button}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteModal.key)}
                style={styles.deleteButton}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ ...styles.modalTitle, marginBottom: 0 }}>Create New Folder</h3>
              <button
                onClick={() => {
                  setShowFolderModal(false);
                  setNewFolderName('');
                }}
                style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer' }}
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              style={styles.input}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFolder();
              }}
            />
            <div style={styles.modalButtons}>
              <button
                onClick={() => {
                  setShowFolderModal(false);
                  setNewFolderName('');
                }}
                style={styles.button}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFolder}
                disabled={!newFolderName.trim()}
                style={{
                  ...styles.primaryButton,
                  opacity: !newFolderName.trim() ? 0.5 : 1,
                  cursor: !newFolderName.trim() ? 'not-allowed' : 'pointer',
                }}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
};

export default FileExplorer;
