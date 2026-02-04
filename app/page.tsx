'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedUrl, setUploadedUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const validateFile = (file: File): boolean => {
    const isPdf = file.type === 'application/pdf';
    const isVideo = file.type.startsWith('video/');

    if (!isPdf && !isVideo) {
      setError('Only PDF and video files are allowed');
      return false;
    }

    setError('');
    return true;
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && validateFile(droppedFile)) {
      setFile(droppedFile);
      setUploadedUrl('');
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile);
      setUploadedUrl('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');
    setUploadedUrl('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentage = Math.round((e.loaded / e.total) * 100);
          setProgress(percentage);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          setUploadedUrl(response.url);
          setFile(null);
          setProgress(100);
        } else {
          const response = JSON.parse(xhr.responseText);
          setError(response.error || 'Upload failed');
        }
        setUploading(false);
      });

      xhr.addEventListener('error', () => {
        setError('Network error occurred during upload');
        setUploading(false);
      });

      xhr.open('POST', '/api/upload');
      xhr.send(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setUploading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(uploadedUrl);
      alert('URL copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8 relative">
          <Link
            href="/files"
            className="absolute right-0 top-0 text-sm font-medium text-purple-300 hover:text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-all duration-300 flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            View Gallery
          </Link>
          <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
            File Upload Platform
          </h1>
          <p className="text-purple-200 text-lg">
            Upload PDF and video files to secure cloud storage
          </p>
        </div>

        {/* Main Card */}
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8">
          {/* Drag & Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              relative border-2 border-dashed rounded-2xl p-12 mb-6 transition-all duration-300
              ${isDragging
                ? 'border-pink-400 bg-pink-500/20 scale-105'
                : 'border-purple-300/50 bg-white/5 hover:bg-white/10'
              }
            `}
          >
            <input
              type="file"
              id="file-input"
              accept="application/pdf,video/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <label
              htmlFor="file-input"
              className="cursor-pointer flex flex-col items-center"
            >
              {/* Upload Icon */}
              <div className="mb-4 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full blur-xl opacity-50 animate-pulse"></div>
                <svg
                  className="w-16 h-16 text-white relative z-10"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>

              <p className="text-xl font-semibold text-white mb-2">
                {file ? file.name : 'Drop your file here'}
              </p>
              <p className="text-purple-200 text-sm mb-2">
                or click to browse
              </p>
              <p className="text-purple-300/70 text-xs">
                Supports PDF and Video files (up to 5GB)
              </p>

              {file && (
                <div className="mt-4 text-pink-200 text-sm font-medium">
                  Size: {formatFileSize(file.size)}
                </div>
              )}
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl">
              <p className="text-red-200 text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Progress Bar */}
          {uploading && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-white text-sm font-medium">Uploading...</span>
                <span className="text-purple-200 text-sm">{progress}%</span>
              </div>
              <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-300 ease-out rounded-full"
                  style={{ width: `${progress}%` }}
                >
                  <div className="h-full w-full bg-white/30 animate-shimmer"></div>
                </div>
              </div>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className={`
              w-full py-4 rounded-xl font-semibold text-lg transition-all duration-300 shadow-lg
              ${!file || uploading
                ? 'bg-gray-500/50 text-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:from-pink-600 hover:to-purple-700 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]'
              }
            `}
          >
            {uploading ? 'Uploading...' : 'Upload File'}
          </button>

          {/* Success Result */}
          {uploadedUrl && (
            <div className="mt-6 p-6 bg-green-500/20 border border-green-500/50 rounded-xl backdrop-blur-sm animate-slideIn">
              <p className="text-green-200 font-semibold mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Upload Successful!
              </p>
              <div className="bg-black/30 rounded-lg p-3 mb-3 break-all">
                <code className="text-purple-200 text-sm">{uploadedUrl}</code>
              </div>
              <button
                onClick={copyToClipboard}
                className="w-full py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors duration-200 flex items-center justify-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy URL
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-purple-300/60 text-sm">
            Powered by{' '}
            <a
              href="https://www.raquibi.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-200 hover:text-white font-semibold transition-colors duration-200 underline decoration-purple-400/50 hover:decoration-purple-200"
            >
              Raquibi Abderrahmane
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
