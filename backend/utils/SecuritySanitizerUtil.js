const path = require('path');

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
const MAX_SANITIZE_DEPTH = 20;

const ALLOWED_EXTENSIONS = new Set([
    'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'zip',
    'png', 'jpg', 'jpeg', 'webp', 'gif', 'mp4', 'webm'
]);

const DANGEROUS_EXTENSIONS = new Set([
    'exe', 'bat', 'cmd', 'sh', 'bash', 'zsh', 'com', 'pif', 'dll', 'so', 'dylib',
    'php', 'phtml', 'php3', 'php4', 'php5', 'phps', 'phar',
    'asp', 'aspx', 'ashx', 'asmx', 'jsp', 'jspx', 'cgi', 'pl', 'py', 'rb',
    'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx',
    'html', 'htm', 'shtml', 'xhtml', 'mhtml', 'svg', 'svgz', 'xml', 'xsl', 'xslt',
    'vbs', 'vbe', 'wsf', 'wsh', 'jar', 'war', 'ear', 'msi', 'msp', 'scr', 'hta',
    'ps1', 'psm1', 'psd1', 'reg', 'lnk', 'inf', 'swf'
]);

const MIME_MAP = {
    pdf: 'application/pdf',
    zip: 'application/zip',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    txt: 'text/plain; charset=utf-8',
    csv: 'text/csv; charset=utf-8',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif',
    mp4: 'video/mp4',
    webm: 'video/webm'
};

const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// Client payloads must never inject arbitrary external/javascript: file URLs on create
const CLIENT_FORBIDDEN_URL_KEYS = new Set([
    'fileUrl',
    'fileUrls',
    'additionalFileUrls',
    'authorizedSignatorySignatureUrl',
    'piSignatureUrl',
    'headOfInstituteSignatureUrl'
]);

const createValidationError = (message) => {
    const err = new Error(message);
    err.status = 400;
    return err;
};

/**
 * Strips XSS vectors (HTML/script/SVG/iframe tags, JS event handlers, javascript:/vbscript:/data:html URIs,
 * null bytes, and control chars) while preserving legitimate English, Sinhala, and Tamil plain text.
 */
const sanitizeText = (value) => {
    if (typeof value !== 'string') return value;

    let cleaned = value
        // Remove null bytes and non-printable control characters (keep \t, \n, \r)
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        // Remove dangerous paired blocks and their content
        .replace(/<\s*(script|style|iframe|object|embed|svg|math|applet|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
        // Remove any remaining HTML tags (opening, closing, self-closing, or HTML comments)
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<\/?[a-zA-Z!][^>]*>/g, '')
        // Neutralize dangerous URI schemes
        .replace(/\b(?:javascript|vbscript)\s*:/gi, '')
        .replace(/\bdata\s*:\s*text\/html/gi, '')
        // Neutralize inline event handler attributes if present outside tags
        .replace(/\bon(?:error|load|click|mouseover|focus|blur|submit|input|change|keydown|keyup)\s*=/gi, '');

    return cleaned;
};

/**
 * Recursively sanitizes a parsed JSON payload:
 * - Prevents prototype pollution (__proto__, constructor, prototype)
 * - Prevents NoSQL operator injection (keys starting with '$' or containing '.')
 * - Strips client-forged fileUrl fields on create
 * - Strips XSS payloads from all string values
 */
const sanitizePayloadDeep = (value, options = {}, depth = 0) => {
    if (depth > MAX_SANITIZE_DEPTH) {
        throw createValidationError('Payload exceeds maximum allowed nesting depth.');
    }

    const { stripClientFileUrls = true } = options;

    if (typeof value === 'string') {
        return sanitizeText(value);
    }

    if (Array.isArray(value)) {
        return value.map((item) => sanitizePayloadDeep(item, options, depth + 1));
    }

    if (value && typeof value === 'object' && !(value instanceof Date)) {
        const cleanObj = {};
        for (const [key, val] of Object.entries(value)) {
            if (FORBIDDEN_OBJECT_KEYS.has(key)) continue;
            if (key.startsWith('$') || key.includes('.')) continue;
            if (stripClientFileUrls && CLIENT_FORBIDDEN_URL_KEYS.has(key)) continue;

            cleanObj[key] = sanitizePayloadDeep(val, options, depth + 1);
        }
        return cleanObj;
    }

    return value;
};

const startsWithBytes = (buf, bytes, offset = 0) => {
    if (!buf || buf.length < offset + bytes.length) return false;
    for (let i = 0; i < bytes.length; i++) {
        if (buf[offset + i] !== bytes[i]) return false;
    }
    return true;
};

const hasExecutableMagicBytes = (buf) => {
    if (!buf || buf.length < 2) return false;
    // Windows PE / DOS executable ('MZ')
    if (startsWithBytes(buf, [0x4D, 0x5A])) return true;
    // Linux ELF executable
    if (startsWithBytes(buf, [0x7F, 0x45, 0x4C, 0x46])) return true;
    // Mach-O executables (32/64/universal)
    if (
        startsWithBytes(buf, [0xFE, 0xED, 0xFA, 0xCE]) ||
        startsWithBytes(buf, [0xFE, 0xED, 0xFA, 0xCF]) ||
        startsWithBytes(buf, [0xCE, 0xFA, 0xED, 0xFE]) ||
        startsWithBytes(buf, [0xCF, 0xFA, 0xED, 0xFE]) ||
        startsWithBytes(buf, [0xCA, 0xFE, 0xBA, 0xBE])
    ) {
        return true;
    }
    // Unix script shebang ('#!')
    if (startsWithBytes(buf, [0x23, 0x21])) return true;
    return false;
};

const containsActiveWebPayload = (textSnippet) => {
    const lower = textSnippet.toLowerCase();
    return (
        lower.includes('<script') ||
        lower.includes('<?php') ||
        lower.includes('<!doctype html') ||
        lower.includes('<html') ||
        lower.includes('<svg') ||
        lower.includes('<iframe') ||
        lower.includes('javascript:') ||
        /\bon(?:error|load|click|mouseover)\s*=/.test(lower)
    );
};

/**
 * Verifies binary magic bytes match the declared file extension.
 */
const matchesExtensionSignature = (ext, buf) => {
    if (!Buffer.isBuffer(buf) || buf.length === 0) return false;

    switch (ext) {
        case 'pdf':
            return startsWithBytes(buf, [0x25, 0x50, 0x44, 0x46, 0x2D]); // %PDF-
        case 'png':
            return startsWithBytes(buf, [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
        case 'jpg':
        case 'jpeg':
            return startsWithBytes(buf, [0xFF, 0xD8, 0xFF]);
        case 'gif':
            return (
                startsWithBytes(buf, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) || // GIF87a
                startsWithBytes(buf, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])    // GIF89a
            );
        case 'webp':
            return (
                startsWithBytes(buf, [0x52, 0x49, 0x46, 0x46], 0) && // RIFF
                startsWithBytes(buf, [0x57, 0x45, 0x42, 0x50], 8)    // WEBP
            );
        case 'zip':
        case 'docx':
        case 'xlsx':
        case 'pptx':
            return (
                startsWithBytes(buf, [0x50, 0x4B, 0x03, 0x04]) ||
                startsWithBytes(buf, [0x50, 0x4B, 0x05, 0x06]) ||
                startsWithBytes(buf, [0x50, 0x4B, 0x07, 0x08])
            );
        case 'doc':
        case 'xls':
        case 'ppt':
            return startsWithBytes(buf, [0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]);
        case 'mp4':
            return startsWithBytes(buf, [0x66, 0x74, 0x79, 0x70], 4); // ftyp at offset 4
        case 'webm':
            return startsWithBytes(buf, [0x1A, 0x45, 0xDF, 0xA3]); // EBML
        case 'txt':
        case 'csv': {
            // Disallow binary NUL bytes and active web/script payloads in plain text uploads
            if (buf.includes(0x00)) return false;
            const headText = buf.subarray(0, Math.min(buf.length, 8192)).toString('utf8');
            return !containsActiveWebPayload(headText);
        }
        default:
            return false;
    }
};

/**
 * Strictly validates uploaded filename, extensions (including double extensions),
 * file size, truncation flag, executable signatures, and magic-byte content match.
 * Returns { ext, sanitizedFileName, contentType }.
 */
const validateUploadedFile = (file, buffer) => {
    if (!file || typeof file.name !== 'string' || !file.name.trim()) {
        throw createValidationError('Invalid file payload.');
    }

    const rawName = file.name;
    if (
        rawName.includes('\0') ||
        rawName.includes('/') ||
        rawName.includes('\\') ||
        rawName.includes('..')
    ) {
        throw createValidationError('Invalid filename characters detected.');
    }

    if (file.truncated) {
        throw createValidationError('File exceeds maximum allowed upload size (50MB).');
    }

    const size = Buffer.isBuffer(buffer) ? buffer.length : Number(file.size || 0);
    if (size <= 0) {
        throw createValidationError(`Uploaded file '${rawName}' is empty.`);
    }
    if (size > MAX_FILE_SIZE_BYTES) {
        throw createValidationError(`Uploaded file '${rawName}' exceeds the 50MB limit.`);
    }

    const baseFileName = path.basename(rawName);
    const parts = baseFileName.split('.').filter(Boolean);
    if (parts.length < 2) {
        throw createValidationError(`File '${baseFileName}' must have a valid file extension.`);
    }

    const ext = parts[parts.length - 1].toLowerCase();
    if (DANGEROUS_EXTENSIONS.has(ext) || !ALLOWED_EXTENSIONS.has(ext)) {
        throw createValidationError(`File type '.${ext}' is not permitted for upload.`);
    }

    // Block double-extension spoofing such as shell.php.pdf, malware.exe.png, xss.html.jpg
    for (let i = 1; i < parts.length - 1; i++) {
        const innerExt = parts[i].toLowerCase();
        if (DANGEROUS_EXTENSIONS.has(innerExt)) {
            throw createValidationError(
                `Suspicious double extension '.${innerExt}.${ext}' is not permitted.`
            );
        }
    }

    if (hasExecutableMagicBytes(buffer)) {
        throw createValidationError(`Executable file content detected in '${baseFileName}'.`);
    }

    if (!matchesExtensionSignature(ext, buffer)) {
        throw createValidationError(
            `File content does not match the declared '.${ext}' format for '${baseFileName}'.`
        );
    }

    const baseName = baseFileName.slice(0, baseFileName.lastIndexOf('.')) || 'file';
    const sanitizedBase = baseName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100) || 'file';
    const sanitizedFileName = `${sanitizedBase}.${ext}`;
    const contentType = MIME_MAP[ext] || 'application/octet-stream';

    return { ext, sanitizedFileName, contentType };
};

const escapeRegex = (value) => {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

module.exports = {
    ALLOWED_EXTENSIONS,
    DANGEROUS_EXTENSIONS,
    MIME_MAP,
    MAX_FILE_SIZE_BYTES,
    sanitizeText,
    sanitizePayloadDeep,
    validateUploadedFile,
    matchesExtensionSignature,
    hasExecutableMagicBytes,
    escapeRegex
};
