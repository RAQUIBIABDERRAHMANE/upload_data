import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Storage paths
const STORAGE_BASE_PATH = process.env.STORAGE_BASE_PATH || '/var/www/media/data';
const PUBLIC_URL_BASE = process.env.PUBLIC_URL_BASE || 'https://upload.raquibi.com/data';

interface FileInfo {
    name: string;
    url: string;
    size: number;
    date: string;
}

export async function GET() {
    try {
        const pdfsDir = path.join(STORAGE_BASE_PATH, 'pdfs');
        const videosDir = path.join(STORAGE_BASE_PATH, 'videos');

        const getFiles = (dir: string, type: 'pdfs' | 'videos'): FileInfo[] => {
            if (!fs.existsSync(dir)) return [];

            return fs.readdirSync(dir)
                .filter(file => !file.startsWith('.')) // Ignore hidden files
                .map(file => {
                    const filePath = path.join(dir, file);
                    const stats = fs.statSync(filePath);

                    return {
                        name: file,
                        url: `${PUBLIC_URL_BASE}/${type}/${file}`,
                        size: stats.size,
                        date: stats.mtime.toISOString(),
                    };
                })
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Newest first
        };

        const pdfs = getFiles(pdfsDir, 'pdfs');
        const videos = getFiles(videosDir, 'videos');

        return NextResponse.json({ pdfs, videos });
    } catch (error) {
        console.error('Error listing files:', error);
        return NextResponse.json({ error: 'Failed to list files' }, { status: 500 });
    }
}
