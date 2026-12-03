import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const RESUME_UPLOAD_PATH = path.resolve(__dirname, '../../uploads/resumes');
export const COMPANY_DOCUMENT_UPLOAD_PATH = path.resolve(__dirname, '../../uploads/company-documents');

for (const directory of [RESUME_UPLOAD_PATH, COMPANY_DOCUMENT_UPLOAD_PATH]) {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, RESUME_UPLOAD_PATH);
  },
  filename: (req, file, cb) => {
    const randomHex = crypto.randomBytes(16).toString('hex');
    cb(null, `resume-${randomHex}.pdf`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isPdfExt = ext === '.pdf';
  const isPdfMime = file.mimetype === 'application/pdf';

  if (isPdfExt && isPdfMime) {
    cb(null, true);
  } else {
    cb(new Error('Invalid document format. Only PDF documents (.pdf) up to 5 MB are permitted.'), false);
  }
};

export const uploadResumeMiddleware = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter,
});

const companyDocumentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, COMPANY_DOCUMENT_UPLOAD_PATH);
  },
  filename: (req, file, cb) => {
    cb(null, `company-${crypto.randomBytes(16).toString('hex')}.pdf`);
  },
});

const companyDocumentFilter = (req, file, cb) => {
  if (path.extname(file.originalname).toLowerCase() === '.pdf' && file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF documents are accepted for company verification.'));
  }
};

export const uploadCompanyDocumentMiddleware = multer({
  storage: companyDocumentStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: companyDocumentFilter,
});
