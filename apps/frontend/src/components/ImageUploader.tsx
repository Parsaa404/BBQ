'use client';

import React, { useState, useRef } from 'react';
import { Upload, X, ImageIcon, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface ImageUploaderProps {
  value: string | null;
  onChange: (url: string | null) => void;
}

export default function ImageUploader({ value, onChange }: ImageUploaderProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side validations
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimeTypes.includes(file.type)) {
      setError('Invalid file type. Only JPEG, PNG, GIF, and WEBP are allowed.');
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File is too large. Maximum size is 5MB.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await api.uploadImage(file);
      onChange(response.url);
    } catch (err: any) {
      setError(err.message || 'Failed to upload image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimeTypes.includes(file.type)) {
      setError('Invalid file type. Only JPEG, PNG, GIF, and WEBP are allowed.');
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File is too large. Maximum size is 5MB.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await api.uploadImage(file);
      onChange(response.url);
    } catch (err: any) {
      setError(err.message || 'Failed to upload image.');
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const fullImageUrl = value ? `${api.baseUrl}${value}` : null;

  return (
    <div className="space-y-3">
      <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider">
        Food Image
      </label>

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs font-medium text-red-400">
          {error}
        </div>
      )}

      {fullImageUrl ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fullImageUrl}
            alt="Preview"
            className="h-full w-full object-cover object-center"
          />
          <button
            type="button"
            onClick={removeImage}
            className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950/80 text-zinc-400 hover:text-white hover:bg-zinc-950 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex aspect-[16/9] w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 text-zinc-500 hover:border-orange-500/50 hover:bg-zinc-900/50 transition-all duration-200`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
              <span className="text-xs font-semibold text-zinc-400">Uploading to server...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400">
                <Upload className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-zinc-300">
                Drag & drop or <span className="text-orange-500">browse</span>
              </p>
              <p className="text-[10px] text-zinc-500 font-medium">
                Supports JPG, PNG, GIF or WEBP up to 5MB
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
