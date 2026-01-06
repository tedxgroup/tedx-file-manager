"use client";

import { useState, useEffect } from "react";
import { LoginForm } from "@/components/login-form";
import { FileExplorer } from "@/components/file-explorer";
import { initializeS3Client, listObjects, S3Config } from "@/lib/s3";
import { Loader2 } from "lucide-react";

const STORAGE_KEY = "tedx-file-manager-credentials";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const savedCredentials = localStorage.getItem(STORAGE_KEY);

    if (savedCredentials) {
      try {
        const credentials = JSON.parse(savedCredentials) as S3Config;
        initializeS3Client(credentials);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Failed to load saved credentials:", error);
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    setIsLoading(false);
  }, []);

  const handleLogin = async (credentials: S3Config) => {
    setLoginError(null);

    try {
      initializeS3Client(credentials);
      await listObjects("");

      localStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));
      setIsAuthenticated(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";

      if (message.includes("CORS") || message.includes("fetch") || message.includes("NetworkError")) {
        setLoginError(
          "Connection failed. This may be a CORS issue. Please ensure your S3 bucket has proper CORS configuration."
        );
      } else if (message.includes("InvalidAccessKeyId")) {
        setLoginError("Invalid Access Key ID. Please check your AWS credentials.");
      } else if (message.includes("SignatureDoesNotMatch")) {
        setLoginError("Invalid Secret Access Key. Please check your AWS credentials.");
      } else if (message.includes("Access Denied")) {
        setLoginError("Access denied. Please check your IAM permissions for the S3 bucket.");
      } else if (message.includes("NoSuchBucket") || message.includes("bucket does not exist")) {
        setLoginError("Bucket not found. Please check the bucket name and region.");
      } else {
        setLoginError(`Connection failed: ${message}`);
      }

      throw error;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsAuthenticated(false);
    setLoginError(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return isAuthenticated ? (
    <FileExplorer onLogout={handleLogout} />
  ) : (
    <LoginForm onLogin={handleLogin} error={loginError} />
  );
}
