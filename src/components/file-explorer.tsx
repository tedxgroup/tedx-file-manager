"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  listObjects,
  uploadFile,
  deleteObject,
  createFolder,
  getPublicUrl,
  formatFileSize,
  getConfig,
  S3Object,
} from "@/lib/s3";

interface FileExplorerProps {
  onLogout: () => void;
}

export function FileExplorer({ onLogout }: FileExplorerProps) {
  const [currentPath, setCurrentPath] = useState("");
  const [folders, setFolders] = useState<S3Object[]>([]);
  const [files, setFiles] = useState<S3Object[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteModal, setDeleteModal] = useState<S3Object | null>(null);
  const [folderModal, setFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const config = getConfig();

  const loadObjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await listObjects(currentPath);
      setFolders(result.folders);
      setFiles(result.files);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      if (message.includes("CORS") || message.includes("NetworkError")) {
        setError("CORS Error: Check your S3 bucket CORS configuration.");
      } else if (message.includes("Access Denied")) {
        setError("Access Denied: Check your AWS credentials and permissions.");
      } else {
        setError(`Error: ${message}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [currentPath]);

  useEffect(() => {
    loadObjects();
  }, [loadObjects]);

  const getBreadcrumbs = () => {
    const parts = currentPath.split("/").filter(Boolean);
    const breadcrumbs = [{ name: "Home", path: "" }];

    let accumulatedPath = "";
    parts.forEach((part) => {
      accumulatedPath += part + "/";
      breadcrumbs.push({ name: part, path: accumulatedPath });
    });

    return breadcrumbs;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    await handleUpload(droppedFiles);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    await handleUpload(selectedFiles);
    e.target.value = "";
  };

  const handleUpload = async (filesToUpload: File[]) => {
    if (filesToUpload.length === 0) return;

    setIsUploading(true);

    try {
      for (const file of filesToUpload) {
        await uploadFile(file, currentPath);
      }
      toast.success(`${filesToUpload.length} file(s) uploaded successfully!`);
      await loadObjects();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast.error(`Upload failed: ${message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;

    try {
      await deleteObject(deleteModal.key);
      toast.success("File deleted successfully!");
      setDeleteModal(null);
      await loadObjects();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast.error(`Delete failed: ${message}`);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      await createFolder(newFolderName.trim(), currentPath);
      toast.success("Folder created successfully!");
      setFolderModal(false);
      setNewFolderName("");
      await loadObjects();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast.error(`Failed to create folder: ${message}`);
    }
  };

  const handleCopyLink = async (key: string) => {
    const url = getPublicUrl(key);
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="w-8 h-8 text-purple-400" />;
      case "image":
        return <Image className="w-8 h-8 text-blue-400" />;
      default:
        return <File className="w-8 h-8 text-zinc-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 md:p-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">
            <span className="gradient-text">TEDx</span>{" "}
            <span className="text-white">File Manager</span>
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            {config?.bucketName} ({config?.region})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={loadObjects} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline ml-2">Refresh</span>
          </Button>

          <Button variant="outline" size="sm" onClick={onLogout} className="text-red-400 hover:text-red-300 hover:border-red-500/50">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline ml-2">Logout</span>
          </Button>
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
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md transition-all text-sm ${
                  index === arr.length - 1
                    ? "text-emerald-400 font-medium"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                }`}
              >
                {index === 0 && <Home className="w-4 h-4" />}
                {crumb.name}
              </button>
              {index < arr.length - 1 && (
                <ChevronRight className="w-4 h-4 text-zinc-600" />
              )}
            </div>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setFolderModal(true)}>
            <FolderPlus className="w-4 h-4" />
            <span className="hidden sm:inline ml-2">New Folder</span>
          </Button>

          <Button size="sm" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
            {isUploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span className="hidden sm:inline ml-2">Upload</span>
          </Button>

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
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 mb-6">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-red-400 font-medium mb-1">Connection Error</h3>
            <p className="text-red-300/80 text-sm">{error}</p>
            <p className="text-zinc-500 text-xs mt-2">
              Tip: Make sure your bucket has proper CORS configuration.
            </p>
          </div>
        </div>
      )}

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed min-h-[400px] transition-all ${
          isDragging
            ? "border-emerald-500 bg-emerald-500/5"
            : "border-zinc-800 bg-zinc-900/30"
        }`}
      >
        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]/80 rounded-xl z-10">
            <div className="text-center">
              <Upload className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <p className="text-emerald-400 font-medium">Drop files here to upload</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center h-[400px]">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : folders.length === 0 && files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[400px] text-center">
            <Folder className="w-16 h-16 text-zinc-700 mb-4" />
            <p className="text-zinc-400 mb-2">This folder is empty</p>
            <p className="text-zinc-600 text-sm">
              Drag and drop files here or use the upload button
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 p-4">
            {/* Folders */}
            {folders.map((folder) => (
              <div
                key={folder.key}
                onDoubleClick={() => setCurrentPath(folder.key)}
                className="file-card group relative bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 cursor-pointer"
              >
                <div className="flex flex-col items-center text-center">
                  <Folder className="w-12 h-12 text-emerald-400 mb-3" />
                  <p className="text-zinc-200 text-sm font-medium truncate w-full">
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
                className="file-card group relative bg-zinc-900/50 border border-zinc-800 rounded-xl p-4"
              >
                <div className="flex flex-col items-center text-center">
                  {getFileIcon(file.type)}
                  <p className="text-zinc-200 text-sm font-medium truncate w-full mt-3 mb-1">
                    {file.name}
                  </p>
                  <p className="text-zinc-500 text-xs">
                    {formatFileSize(file.size)}
                  </p>
                </div>

                {/* Hover Actions */}
                {hoveredItem === file.key && (
                  <div className="absolute inset-0 bg-zinc-900/95 rounded-xl flex items-center justify-center gap-2 animate-fade-in">
                    <Button
                      size="sm"
                      onClick={() => handleCopyLink(file.key)}
                      className="text-xs"
                    >
                      <Link className="w-3.5 h-3.5 mr-1" />
                      Copy Link
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteModal(file)}
                      className="px-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={!!deleteModal} onOpenChange={() => setDeleteModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete File?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="text-white font-medium">{deleteModal?.name}</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModal(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Folder Modal */}
      <Dialog open={folderModal} onOpenChange={setFolderModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Folder</DialogTitle>
            <DialogDescription>
              Enter a name for the new folder
            </DialogDescription>
          </DialogHeader>
          <Input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name"
            onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setFolderModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateFolder} disabled={!newFolderName.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
