import type { NextApiRequest, NextApiResponse } from 'next';
import {
	MAX_TASKS_BYTES,
	parseTasksData
} from '@components/features/Todo/taskData';
import { getAuthorizedSession } from '@utils/auth';
import {
	getStorageErrorStatus,
	getUserBlob
} from '../../../server/storage/blobStorage';

export const config = {
	api: { bodyParser: false, responseLimit: '1mb' }
};

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse
) {
	res.setHeader('Cache-Control', 'private, no-store');
	if (req.method !== 'GET' && req.method !== 'PUT') {
		res.setHeader('Allow', 'GET, PUT');
		return res.status(405).end();
	}

	try {
		const session = await getAuthorizedSession(req, res);
		if (!session) {
			return res.status(401).end();
		}
		const { id, tenantId } = session.user;
		if (req.headers['x-storage-owner'] !== `${tenantId}:${id}`) {
			return res.status(403).end();
		}
		const blob = getUserBlob(id, 'tasks/tasks.json');
		if (req.method === 'GET') {
			const { data, etag } = await blob.get(MAX_TASKS_BYTES);
			res.setHeader('ETag', etag);
			res.setHeader('Content-Type', 'application/json');
			return res.status(200).end(data);
		}
		const match = req.headers['if-match'];
		const noneMatch = req.headers['if-none-match'];
		const creating = noneMatch === '*' && match === undefined;
		if (
			!creating &&
			(!match || noneMatch !== undefined || !/^"0x[0-9a-f]+"$/i.test(match))
		) {
			return res.status(428).end();
		}
		if (req.headers['content-type'] !== 'application/octet-stream') {
			return res.status(415).end();
		}
		const chunks: Buffer[] = [];
		let size = 0;
		for await (const chunk of req) {
			size += chunk.length;
			if (size > MAX_TASKS_BYTES) {
				return res.status(413).end();
			}
			chunks.push(chunk);
		}
		let data: Buffer;
		try {
			data = Buffer.from(
				JSON.stringify(
					parseTasksData(JSON.parse(Buffer.concat(chunks).toString('utf8')))
				)
			);
		} catch {
			return res.status(400).end();
		}
		if (data.length > MAX_TASKS_BYTES) {
			return res.status(413).end();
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
