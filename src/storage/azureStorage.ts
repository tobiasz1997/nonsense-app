export class StorageError extends Error {
	constructor(readonly status: number) {
		super(`Storage request failed (${status})`);
	}
}

export const createAzureStorage = (resource: 'finances') => {
	const url = `/api/storage/${resource}`;

	return {
		get: async () => {
			const response = await fetch(url, { cache: 'no-store' });
			if (response.status === 404) {
				return null;
			}
			const etag = readVersion(response);
			return { data: await response.text(), etag };
		},
		save: async (data: string, etag: string | null) => {
			const response = await fetch(url, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/octet-stream',
					...(etag === null ? { 'If-None-Match': '*' } : { 'If-Match': etag })
				},
				body: data
			});
			return readVersion(response);
		},
		remove: async (etag: string) => {
			const response = await fetch(url, {
				method: 'DELETE',
				headers: { 'If-Match': etag }
			});
			if (!response.ok) {
				throw new StorageError(response.status);
			}
		}
	};
};

const readVersion = (response: Response) => {
	if (!response.ok) {
		throw new StorageError(response.status);
	}
	const etag = response.headers.get('ETag');
	if (!etag) {
		throw new Error('Missing storage version');
	}
	return etag;
};
