/**
 * MovieBox Authentication System
 * Implements HMAC-MD5 signature generation and device fingerprinting
 */

import CryptoJS from 'crypto-js';

const MOVIEBOX_SECRET = 'ad8d8e58d3e91416662f566f31721e10229f42401d59d2c8b5cc13f6ab02515';
const DEVICE_ID = 'androiddevice';

/**
 * Build canonical string for HMAC signature
 * Follows MovieBox API authentication specification
 */
function buildCanonicalString(params: Record<string, string | number | boolean>): string {
  const sortedKeys = Object.keys(params).sort();
  const parts: string[] = [];

  for (const key of sortedKeys) {
    const value = params[key];
    if (value !== null && value !== undefined && value !== '') {
      parts.push(`${key}=${value}`);
    }
  }

  return parts.join('&');
}

/**
 * Generate HMAC-MD5 signature for request authentication
 */
export function generateSignature(params: Record<string, string | number | boolean>): string {
  const canonical = buildCanonicalString(params);
  const hash = CryptoJS.HmacMD5(canonical, MOVIEBOX_SECRET);
  return hash.toString(CryptoJS.enc.Hex);
}

/**
 * Generate X-Client-Token header
 * Token format: timestamp:md5(timestamp + secret)
 */
export function generateClientToken(): string {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const tokenString = timestamp + MOVIEBOX_SECRET;
  const hash = CryptoJS.MD5(tokenString).toString();
  return `${timestamp}:${hash}`;
}

/**
 * Get standard MovieBox request headers
 */
export function getMovieBoxHeaders(): Record<string, string> {
  return {
    'User-Agent':
      'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Content-Type': 'application/json',
    'X-Client-Token': generateClientToken(),
    'X-Device-Id': DEVICE_ID,
    'Origin': 'https://moviebox.fun',
    'Referer': 'https://moviebox.fun/',
  };
}

/**
 * Build authenticated request parameters
 */
export function buildAuthenticatedParams(
  baseParams: Record<string, string | number | boolean>
): Record<string, string | number | boolean> {
  const params = {
    ...baseParams,
    timestamp: Math.floor(Date.now() / 1000),
    deviceId: DEVICE_ID,
  };

  const signature = generateSignature(params);
  return {
    ...params,
    sign: signature,
  };
}

/**
 * Validate MovieBox API response signature (optional security check)
 */
export function validateResponseSignature(
  response: Record<string, any>,
  expectedSignature: string
): boolean {
  const { sign, ...dataWithoutSign } = response;
  const canonical = buildCanonicalString(dataWithoutSign);
  const computedSignature = CryptoJS.HmacMD5(canonical, MOVIEBOX_SECRET).toString(
    CryptoJS.enc.Hex
  );
  return computedSignature === expectedSignature;
}
