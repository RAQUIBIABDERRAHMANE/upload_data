import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import mime from 'mime-types';

// Storage base path from environment or default
const STORAGE_BASE_PATH = process.env.STORAGE_BASE_PATH || '/var/www/media/data';

export const config = {
    api: {
        responseLimit: false, // Essential for large files
        externalResolver: true,
    },
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
    return new Promise<void>((resolve) => {
        try {
            // Get the path from the query parameter (handled by Next.js file based routing)
            const { path: urlPath } = req.query;

            if (!urlPath || !Array.isArray(urlPath)) {
                res.status(400).json({ error: 'Invalid path' });
                return resolve();
            }

            // Construct the full file path
            // urlPath is an array like ['pdfs', 'filename.pdf']
            const filePath = path.join(STORAGE_BASE_PATH, ...urlPath);

            // Security check: Prevent directory traversal
            const relativePath = path.relative(STORAGE_BASE_PATH, filePath);
            if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
                res.status(403).json({ error: 'Access denied' });
                return resolve();
            }

            if (!fs.existsSync(filePath)) {
                res.status(404).json({ error: 'File not found' });
                return resolve();
            }

            const stat = fs.statSync(filePath);
            const fileSize = stat.size;
            const range = req.headers.range;
            const mimeType = mime.lookup(filePath) || 'application/octet-stream';

            // Handle Range requests (critical for video seeking)
            if (range) {
                const parts = range.replace(/bytes=/, "").split("-");
                const start = parseInt(parts[0], 10);
                const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
                const chunksize = (end - start) + 1;
                const file = fs.createReadStream(filePath, { start, end });
                const head = {
                    'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                    'Accept-Ranges': 'bytes',
                    'Content-Length': chunksize,
                    'Content-Type': mimeType,
                };

                res.writeHead(206, head);
                file.pipe(res);
                file.on('end', () => resolve());
                file.on('error', (err) => {
                    console.error(err);
                    res.end();
                    resolve();
                });
            } else {
                // Handle normal requests
                const head = {
                    'Content-Length': fileSize,
                    'Content-Type': mimeType,
                };
                res.writeHead(200, head);
                fs.createReadStream(filePath).pipe(res)
                    .on('finish', () => resolve())
                    .on('error', (err) => {
                        console.error(err);
                        res.end();
                        resolve();
                    });
            }
        } catch (error) {
            console.error('File serve error:', error);
            res.status(500).json({ error: 'Internal server error' });
            resolve();
        }
    });
}
