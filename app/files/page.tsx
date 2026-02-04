'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface FileInfo {
    name: string;
    url: string;
    size: number;
    date: string;
}

interface FileData {
    pdfs: FileInfo[];
    videos: FileInfo[];
}

export default function FilesPage() {
    const [data, setData] = useState<FileData>({ pdfs: [], videos: [] });
    const [activeTab, setActiveTab] = useState<'videos' | 'pdfs'>('videos');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchFiles();
    }, []);

    const fetchFiles = async () => {
        try {
            const res = await fetch('/api/files');
            if (!res.ok) throw new Error('Failed to fetch files');
            const jsonData = await res.json();
            setData(jsonData);
        } catch (err) {
            setError('Could not load files');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = async (url: string) => {
        try {
            await navigator.clipboard.writeText(url);
            alert('URL copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy', err);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const currentFiles = activeTab === 'videos' ? data.videos : data.pdfs;

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-4xl font-bold text-white tracking-tight">Media Library</h1>
                        <p className="text-purple-200 mt-2">Browse and manage your uploaded files</p>
                    </div>
                    <Link
                        href="/"
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl backdrop-blur-sm transition-all duration-300 font-medium flex items-center"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        Upload New
                    </Link>
                </div>

                {/* Tabs */}
                <div className="flex space-x-4 mb-8">
                    {(['videos', 'pdfs'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`
                px-8 py-3 rounded-xl font-semibold capitalize text-lg transition-all duration-300
                ${activeTab === tab
                                    ? 'bg-white text-purple-900 shadow-xl scale-105'
                                    : 'bg-black/30 text-purple-200 hover:bg-black/40 hover:text-white'
                                }
              `}
                        >
                            {tab} ({tab === 'videos' ? data.videos.length : data.pdfs.length})
                        </button>
                    ))}
                </div>

                {/* Content */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent"></div>
                    </div>
                ) : error ? (
                    <div className="text-red-200 bg-red-500/20 p-6 rounded-2xl border border-red-500/50 text-center">
                        {error}
                    </div>
                ) : currentFiles.length === 0 ? (
                    <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
                        <div className="mb-4 text-white/20">
                            <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <p className="text-purple-200 text-lg">No {activeTab} found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {currentFiles.map((file, idx) => (
                            <div
                                key={idx}
                                className="group bg-white/10 hover:bg-white/15 backdrop-blur-md rounded-2xl p-5 border border-white/10 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
                            >
                                {/* Icon based on Type */}
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`
                    p-3 rounded-lg 
                    ${activeTab === 'videos' ? 'bg-pink-500/20 text-pink-300' : 'bg-blue-500/20 text-blue-300'}
                  `}>
                                        {activeTab === 'videos' ? (
                                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                            </svg>
                                        ) : (
                                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        )}
                                    </div>
                                    <span className="text-xs font-mono text-purple-300 bg-black/20 px-2 py-1 rounded">
                                        {formatFileSize(file.size)}
                                    </span>
                                </div>

                                {/* File Info */}
                                <h3 className="text-white font-medium truncate mb-2" title={file.name}>
                                    {file.name}
                                </h3>
                                <p className="text-purple-300/60 text-xs mb-4">
                                    Uploaded {formatDate(file.date)}
                                </p>

                                {/* Actions */}
                                <div className="flex space-x-2">
                                    <a
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-center text-white text-sm rounded-lg font-medium transition-colors"
                                    >
                                        View
                                    </a>
                                    <button
                                        onClick={() => copyToClipboard(file.url)}
                                        className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors border border-white/10"
                                        title="Copy URL"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Footer */}
                <div className="text-center mt-12">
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
