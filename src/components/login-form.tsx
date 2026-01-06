"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, MapPin, Key, Lock, LogIn, Loader2 } from "lucide-react";
import { S3Config } from "@/lib/s3";

interface LoginFormProps {
  onLogin: (config: S3Config) => Promise<void>;
  error: string | null;
}

export function LoginForm({ onLogin, error }: LoginFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<S3Config>({
    bucketName: "",
    region: "",
    accessKeyId: "",
    secretAccessKey: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof S3Config, string>>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof S3Config]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof S3Config, string>> = {};

    if (!formData.bucketName.trim()) newErrors.bucketName = "Required";
    if (!formData.region.trim()) newErrors.region = "Required";
    if (!formData.accessKeyId.trim()) newErrors.accessKeyId = "Required";
    if (!formData.secretAccessKey.trim()) newErrors.secretAccessKey = "Required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      await onLogin(formData);
    } finally {
      setIsLoading(false);
    }
  };

  const fields = [
    {
      name: "bucketName" as const,
      label: "Bucket Name",
      placeholder: "my-s3-bucket",
      icon: Cloud,
      type: "text",
    },
    {
      name: "region" as const,
      label: "Region",
      placeholder: "us-east-1",
      icon: MapPin,
      type: "text",
    },
    {
      name: "accessKeyId" as const,
      label: "Access Key ID",
      placeholder: "AKIAIOSFODNN7EXAMPLE",
      icon: Key,
      type: "text",
    },
    {
      name: "secretAccessKey" as const,
      label: "Secret Access Key",
      placeholder: "wJalrXUtnFEMI/K7MDENG...",
      icon: Lock,
      type: "password",
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0a]">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 mb-4 shadow-lg shadow-emerald-500/25">
            <Cloud className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            <span className="gradient-text">TEDx</span>{" "}
            <span className="text-white">File Manager</span>
          </h1>
          <p className="text-zinc-400">
            Connect to your S3 bucket to manage files
          </p>
        </div>

        {/* Form Card */}
        <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">AWS Credentials</CardTitle>
            <CardDescription>
              Enter your S3 bucket details to connect
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {fields.map((field) => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={field.name}>{field.label}</Label>
                  <div className="relative">
                    <field.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                      id={field.name}
                      name={field.name}
                      type={field.type}
                      placeholder={field.placeholder}
                      value={formData[field.name]}
                      onChange={handleChange}
                      className={`pl-10 ${errors[field.name] ? "border-red-500 focus:ring-red-500/50" : ""}`}
                    />
                  </div>
                  {errors[field.name] && (
                    <p className="text-red-400 text-xs">{errors[field.name]}</p>
                  )}
                </div>
              ))}

              {error && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    Connect to Bucket
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-zinc-500 text-xs mt-6">
          Your credentials are stored locally in your browser
        </p>
      </div>
    </div>
  );
}
