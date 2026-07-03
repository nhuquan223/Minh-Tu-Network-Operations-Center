const crypto = require('crypto');
const ALGORITHM = 'aes-256-cbc';

/**
 * Gets the 32-byte encryption key from environment variables.
 * @returns {Buffer}
 */
const getEncryptionKey = () => {
  const hexKey = process.env.ENCRYPTION_KEY;
  if (!hexKey) {
    throw new Error('ENCRYPTION_KEY is not defined in environment variables');
  }
  if (hexKey.length !== 64) {
    throw new Error('ENCRYPTION_KEY must be exactly 64 hex characters (32 bytes)');
  }
  return Buffer.from(hexKey, 'hex');
};

/**
 * Encrypts plain text using AES-256-CBC.
 * @param {string} text
 * @returns {string|null} iv:ciphertext formatted string
 */
function encrypt(text) {
  if (text === null || text === undefined) return null;
  const stringText = String(text);
  if (stringText.trim() === '') return '';

  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(16); // 16 bytes IV for CBC
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    let encrypted = cipher.update(stringText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Return iv and ciphertext separated by a colon
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt sensitive data');
  }
}

/**
 * Decrypts cipher text using AES-256-CBC.
 * @param {string} encryptedText iv:ciphertext formatted string
 * @returns {string|null}
 */
function decrypt(encryptedText) {
  if (!encryptedText) return encryptedText;

  try {
    const key = getEncryptionKey();
    const parts = encryptedText.split(':');
    
    // If not in the iv:ciphertext format, return as is (could be legacy/unencrypted)
    if (parts.length !== 2) {
      return encryptedText;
    }

    const iv = Buffer.from(parts[0], 'hex');
    const ciphertext = parts[1];
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    // If decryption fails, return as is rather than crashing, but log the warning
    console.warn('Decryption failed, returning raw value:', error.message);
    return encryptedText;
  }
}

module.exports = { encrypt, decrypt };
