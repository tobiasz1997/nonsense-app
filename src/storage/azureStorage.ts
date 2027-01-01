export class StorageError extends Error {
	constructor(readonly status: number) {
		super(`Storage request failed (${status})`);
	}
}

export const createAzureStorage = (
	resource: 'finances' | 'tasks',
	owner?: string
) => {
	const url = `/api/storage/${resource}`;
	const ownerHeaders: Record<string, string> = owner
		? { 'X-Storage-Owner': owner }
		: {};

	return {
		get: async () => {
			const response = await fetch(url, {
				cache: 'no-store',
				headers: ownerHeaders
			});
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
					...ownerHeaders,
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
				headers: { ...ownerHeaders, 'If-Match': etag }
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
