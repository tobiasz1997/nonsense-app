import type { FinanceData } from '@interfaces/finance';
import { isFinanceData } from '@components/features/Finances/financeValidators';

export const MAX_BACKUP_BYTES = 10_000_000;
const ITERATIONS = 600_000;
const FORMAT_VERSION = 1;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const MAGIC = [78, 70, 87]; // NFW
// v1: NFW | version | PBKDF2 iterations (uint32, big endian) | salt | IV | ciphertext + tag
const SALT_OFFSET = 8;
const IV_OFFSET = SALT_OFFSET + SALT_BYTES;
const HEADER_BYTES = IV_OFFSET + IV_BYTES;

export class WalletError extends Error {
	constructor(
		readonly reason:
			| 'size'
			| 'invalid'
			| 'version'
			| 'password'
			| 'unavailable'
			| 'short'
	) {
		super(reason);
	}
}

export const importPassword = async (password: string) => {
	if (!globalThis.crypto?.subtle) {
		throw new WalletError('unavailable');
	}
	if (Array.from(password).length < 8) {
		throw new WalletError('short');
	}
	return crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(password),
		'PBKDF2',
		false,
		['deriveKey']
	);
};

export const encryptWallet = async (wallet: FinanceData, secret: CryptoKey) => {
	if (!isFinanceData(wallet)) {
		throw new WalletError('invalid');
	}
	const bytes = new TextEncoder().encode(JSON.stringify(wallet));
	const size = HEADER_BYTES + bytes.length + TAG_BYTES;
	if (4 * Math.ceil(size / 3) > MAX_BACKUP_BYTES) {
		throw new WalletError('size');
	}
	const header = new Uint8Array(HEADER_BYTES);
	header.set(MAGIC);
	header[3] = FORMAT_VERSION;
	new DataView(header.buffer).setUint32(4, ITERATIONS);
	crypto.getRandomValues(header.subarray(SALT_OFFSET));
	const key = await derive(secret, header);
	const ciphertext = await crypto.subtle.encrypt(
		parameters(header),
		key,
		bytes
	);
	const output = new Uint8Array(size);
	output.set(header);
	output.set(new Uint8Array(ciphertext), HEADER_BYTES);
	return encode(output);
};

export const decryptWallet = async (token: string, password: string) => {
	if (token.length > MAX_BACKUP_BYTES) {
		throw new WalletError('size');
	}
	const bytes = decode(token.trim());
	if (
		bytes.length <= HEADER_BYTES + TAG_BYTES ||
		!MAGIC.every((n, i) => n === bytes[i])
	) {
		throw new WalletError('invalid');
	}
	if (bytes[3] !== FORMAT_VERSION) {
		throw new WalletError('version');
	}
	if (new DataView(bytes.buffer).getUint32(4) !== ITERATIONS) {
		throw new WalletError('invalid');
	}
	const header = bytes.subarray(0, HEADER_BYTES);
	const secret = await importPassword(password);
	const key = await derive(secret, header);
	const plain = await crypto.subtle
		.decrypt(parameters(header), key, bytes.subarray(HEADER_BYTES))
		.catch(() => {
			throw new WalletError('password');
		});
	let data: unknown;
	try {
		data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plain));
	} catch {
		throw new WalletError('invalid');
	}
	if (!isFinanceData(data)) {
		throw new WalletError('invalid');
	}
	return { data, secret };
};

const derive = (secret: CryptoKey, header: Uint8Array<ArrayBuffer>) =>
	crypto.subtle.deriveKey(
		{
			name: 'PBKDF2',
			salt: header.subarray(SALT_OFFSET, IV_OFFSET),
			iterations: ITERATIONS,
			hash: 'SHA-256'
		},
		secret,
		{ name: 'AES-GCM', length: 256 },
		false,
		['encrypt', 'decrypt']
	);

const parameters = (header: Uint8Array<ArrayBuffer>) => ({
	name: 'AES-GCM',
	iv: header.subarray(IV_OFFSET),
	additionalData: header,
	tagLength: TAG_BYTES * 8
});

const encode = (bytes: Uint8Array) => {
	const parts: string[] = [];
	for (let i = 0; i < bytes.length; i += 8192) {
		parts.push(String.fromCharCode(...bytes.subarray(i, i + 8192)));
	}
	return btoa(parts.join(''));
};

const decode = (text: string) => {
	let raw: string;
	try {
		raw = atob(text);
	} catch {
		throw new WalletError('invalid');
	}
	if (btoa(raw) !== text) {
		throw new WalletError('invalid');
	}
	const bytes = new Uint8Array(raw.length);
	for (let index = 0; index < raw.length; index++) {
		bytes[index] = raw.charCodeAt(index);
	}
	return bytes;
};
