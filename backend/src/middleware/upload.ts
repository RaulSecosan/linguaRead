import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.join(__dirname, '../../uploads');

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const dir = file.fieldname === 'cover' ? 'covers' : 'books';
    cb(null, path.join(uploadsRoot, dir));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const allowedBookTypes = [
  'application/pdf',
  'application/epub+zip',
  'text/plain',
  'application/x-epub+zip',
];

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export const uploadBook = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.fieldname === 'cover') {
      cb(null, allowedImageTypes.includes(file.mimetype));
    } else {
      cb(null, allowedBookTypes.includes(file.mimetype) || file.originalname.endsWith('.txt'));
    }
  },
});

export function getFormatFromFile(filename: string, mimetype: string): 'pdf' | 'epub' | 'txt' | null {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.pdf' || mimetype === 'application/pdf') return 'pdf';
  if (ext === '.epub' || mimetype.includes('epub')) return 'epub';
  if (ext === '.txt' || mimetype === 'text/plain') return 'txt';
  return null;
}
