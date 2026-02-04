import type { NextApiRequest, NextApiResponse } from 'next';
import formidable, { File as FormidableFile } from 'formidable';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import mime from 'mime-types';

// Disable Next.js body parser for formidable
export const config = {
    api: {
        bodyParser: false,
        // Support large files (5GB)
        responseLimit: false,
    },
};

interface UploadResponse {
    url?: string;
    error?: string;
}

// Get storage paths from environment variables
const STORAGE_BASE_PATH = process.env.STORAGE_BASE_PATH || '/var/www/media/data';
const PUBLIC_URL_BASE = process.env.PUBLIC_URL_BASE || 'https://upload.raquibi.com/data';

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<UploadResponse>
) {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        // Parse the form data using formidable
        const { file, fileType } = await parseForm(req);

        if (!file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Validate file type
        if (!fileType) {
            return res.status(400).json({ error: 'Invalid file type. Only PDF and video files are allowed.' });
        }

        // Generate unique filename with original extension
        const extension = path.extname(file.originalFilename || '');
        const filename = `${randomUUID()}${extension}`;

        // Determine storage directory based on file type
        const storageDir = path.join(STORAGE_BASE_PATH, fileType);

        // Ensure directory exists
        if (!fs.existsSync(storageDir)) {
            fs.mkdirSync(storageDir, { recursive: true });
        }

        // Final file path
        const finalPath = path.join(storageDir, filename);

        // Move file from temp location to final destination
        fs.copyFileSync(file.filepath, finalPath);

        // Delete temp file
        fs.unlinkSync(file.filepath);

        // Generate public URL
        const publicUrl = `${PUBLIC_URL_BASE}/${fileType}/${filename}`;

        return res.status(200).json({ url: publicUrl });

    } catch (error) {
        console.error('Upload error:', error);
        return res.status(500).json({
            error: error instanceof Error ? error.message : 'Upload failed'
        });
    }
}

// Parse form data with formidable
function parseForm(req: NextApiRequest): Promise<{
    file: FormidableFile | null;
    fileType: 'pdfs' | 'videos' | null;
}> {
    return new Promise((resolve, reject) => {
        const form = formidable({
            // Allow large files (5GB)
            maxFileSize: 5 * 1024 * 1024 * 1024, // 5GB in bytes
            keepExtensions: true,
            multiples: false,
        });

        form.parse(req, (err, fields, files) => {
            if (err) {
                reject(err);
                return;
            }

            // Get the uploaded file
            const uploadedFile = Array.isArray(files.file) ? files.file[0] : files.file;

            if (!uploadedFile) {
                resolve({ file: null, fileType: null });
                return;
            }

            // Detect file type from MIME type
            const mimeType = uploadedFile.mimetype || '';
            let fileType: 'pdfs' | 'videos' | null = null;

            if (mimeType === 'application/pdf') {
                fileType = 'pdfs';
            } else if (mimeType.startsWith('video/')) {
                fileType = 'videos';
            }

            resolve({ file: uploadedFile, fileType });
        });
    });
}
