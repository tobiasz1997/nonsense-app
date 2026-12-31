import type { NextApiRequest, NextApiResponse } from 'next';
import { MAX_BACKUP_BYTES } from '@crypto/financeCrypto';
import { getAuthorizedSession } from '@utils/auth';
import {
	getStorageErrorStatus,
	getUserBlob
} from '../../../server/storage/blobStorage';

export const config = {
	api: { bodyParser: false, responseLimit: '10mb' }
};

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse
) {
	res.setHeader('Cache-Control', 'private, no-store');
	if (!['GET', 'PUT', 'DELETE'].includes(req.method ?? '')) {
		res.setHeader('Allow', 'GET, PUT, DELETE');
		return res.status(405).end();
	}

	try {
		const session = await getAuthorizedSession(req, res);
		if (!session) {
			return res.status(401).end();
		}
		const blob = getUserBlob(session.user.id, 'finances/wallet.enc');
		if (req.method === 'GET') {
			const { data, etag } = await blob.get(MAX_BACKUP_BYTES);
			res.setHeader('ETag', etag);
			res.setHeader('Content-Type', 'application/octet-stream');
			return res.status(200).end(data);
		}

		const match = req.headers['if-match'];
		const noneMatch = req.headers['if-none-match'];
		const creating =
			req.method === 'PUT' && noneMatch === '*' && match === undefined;
		if (
			!creating &&
			(!match || noneMatch !== undefined || !/^"0x[0-9a-f]+"$/i.test(match))
		) {
			return res.status(428).end();
		}
		if (req.method === 'DELETE' && match) {
			await blob.remove(match);
			return res.status(204).end();
		}

		if (req.headers['content-type'] !== 'application/octet-stream') {
			return res.status(415).end();
		}
		const chunks: Buffer[] = [];
		let size = 0;
		for await (const chunk of req) {
			size += chunk.length;
			if (size > MAX_BACKUP_BYTES) {
				return res.status(413).end();
			}
			chunks.push(chunk);
		}
		const data = Buffer.concat(chunks);
		if (!isWalletBackup(data)) {
			return res.status(400).end();
		}
		const etag = await blob.save(data, match ?? null);
		res.setHeader('ETag', etag);
		return res.status(creating ? 201 : 204).end();
	} catch (error) {
		const status = getStorageErrorStatus(error);
		if (status === 404 && req.headers['if-match']) {
			return res.status(412).end();
		}
		return res.status(status).end();
	}
}

// Check the public NFW v1 envelope. Only the browser can authenticate its contents.
const isWalletBackup = (data: Buffer) => {
	const token = data.toString('latin1');
	const bytes = Buffer.from(token, 'base64');
	return (
		bytes.length > 52 &&
		bytes.toString('latin1', 0, 3) === 'NFW' &&
		bytes[3] === 1 &&
		bytes.readUInt32BE(4) === 600_000 &&
		bytes.toString('base64') === token
	);
};
