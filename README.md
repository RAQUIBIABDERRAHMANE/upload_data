# File Upload Platform

A production-ready Next.js application for uploading PDF and video files to VPS storage with instant public URL generation.

## 🚀 Features

- ✅ **Modern UI** - Beautiful gradient design with glassmorphism effects
- ✅ **Drag & Drop** - Intuitive file upload with visual feedback
- ✅ **Large Files** - Supports uploads up to 5GB
- ✅ **Progress Tracking** - Real-time upload progress with percentage
- ✅ **File Type Detection** - Automatic categorization (PDF/Video)
- ✅ **UUID Naming** - Secure file naming with unique identifiers
- ✅ **Public URLs** - Instant access via `https://upload.raquibi.com/data`
- ✅ **Error Handling** - Comprehensive validation and user-friendly errors

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router) + Tailwind CSS v4
- **Backend**: Next.js API Routes (Pages Router)
- **File Handling**: Formidable
- **Storage**: VPS Filesystem (`/var/www/media/data`)
- **Web Server**: Nginx

## 📦 Installation

### 1. Clone and Install Dependencies

```bash
cd d:/APPS/upload-data-platform
npm install
```

### 2. Configure Environment Variables

Create or update `.env.local`:

```env
# Production paths (on VPS)
STORAGE_BASE_PATH=/var/www/media/data
PUBLIC_URL_BASE=https://upload.raquibi.com/data

# Development paths (optional, for local testing)
# STORAGE_BASE_PATH=./uploads
# PUBLIC_URL_BASE=http://localhost:3000/uploads
```

### 3. Ensure Storage Directories Exist (VPS)

On your VPS, create the storage directories:

```bash
sudo mkdir -p /var/www/media/data/pdfs
sudo mkdir -p /var/www/media/data/videos

# Set permissions for Node.js process
sudo chown -R www-data:www-data /var/www/media/data
sudo chmod -R 755 /var/www/media/data
```

## 🚀 Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗️ Production Build

### 1. Build the Application

```bash
npm run build
```

### 2. Start Production Server

```bash
npm start
```

Or use PM2 for process management:

```bash
npm install -g pm2
pm2 start npm --name "upload-platform" -- start
pm2 save
pm2 startup
```

## 🌐 Nginx Configuration

Ensure your Nginx configuration serves the media files:

```nginx
server {
    listen 443 ssl http2;
    server_name upload.raquibi.com;

    # SSL configuration
    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/key.pem;

    # Serve uploaded files
    location /data/ {
        alias /var/www/media/data/;
        
        # CORS headers (if needed)
        add_header Access-Control-Allow-Origin *;
        
        # Cache headers for better performance
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 📁 Project Structure

```
upload-data-platform/
├── app/
│   ├── page.tsx          # Main upload page (App Router)
│   ├── layout.tsx        # Root layout with fonts & metadata
│   └── globals.css       # Global styles & animations
├── pages/
│   └── api/
│       └── upload.ts     # Upload API endpoint (Pages Router)
├── .env.local            # Environment variables
├── next.config.ts        # Next.js configuration
└── package.json          # Dependencies
```

## 🎨 UI Features

- **Gradient Background**: Modern purple/pink gradient with blur effects
- **Drag & Drop Zone**: Visual feedback on hover and drag
- **Progress Bar**: Animated progress with shimmer effect
- **Copy Button**: One-click URL copying to clipboard
- **Responsive Design**: Works on mobile and desktop
- **Error Messages**: Clear, user-friendly error notifications

## 📤 How It Works

1. **User uploads file** via drag & drop or file input
2. **Client-side validation** checks file type (PDF/video only)
3. **XHR upload** sends file with progress tracking
4. **Server receives file** via formidable (handles large files)
5. **File type detection** determines storage path (`pdfs` or `videos`)
6. **UUID naming** generates secure filename: `{uuid}.{ext}`
7. **File storage** moves to `/var/www/media/data/{type}/{filename}`
8. **Public URL returned**: `https://upload.raquibi.com/data/{type}/{filename}`
9. **User can copy URL** and access file immediately

## 🔒 Security Features

- File type validation (client & server)
- File size limits (5GB max)
- UUID-based naming prevents overwrites
- No directory traversal vulnerabilities
- Proper error handling without exposing internals

## 🐛 Troubleshooting

### Upload fails with "Permission denied"
```bash
# Fix file permissions
sudo chown -R www-data:www-data /var/www/media/data
sudo chmod -R 755 /var/www/media/data
```

### Files upload but URLs return 404
- Check Nginx configuration
- Verify `PUBLIC_URL_BASE` in `.env.local`
- Ensure Nginx is serving from correct path

### Large files timeout
- Increase Nginx `client_max_body_size`:
```nginx
client_max_body_size 5G;
```
- Check PM2/Node.js process limits

## 📁 File Serving

Files are served directly through Next.js via port 3000 (or whichever port you use) using a custom API proxy. 

- **URL Pattern**: `https://your-domain.com/data/type/filename`
- **Internal Mapping**: `/data/*` -> `pages/api/data/[...path].ts`
- **Features**: Supports video streaming (Range requests) and secure file access.

## 📝 API Reference

### POST `/api/upload`

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: Form data with `file` field

**Response:**
```json
{
  "url": "https://upload.raquibi.com/data/videos/abc-123-def.mp4"
}
```

**Error Response:**
```json
{
  "error": "Invalid file type. Only PDF and video files are allowed."
}
```

## 📄 License

This project is production-ready and can be used freely.

## 🙏 Credits

Built with Next.js, Tailwind CSS, and Formidable.

---

**Ready for deployment!** 🚀
