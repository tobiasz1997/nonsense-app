import { AzureCliCredential, ManagedIdentityCredential } from '@azure/identity';
import { ContainerClient, isRestError } from '@azure/storage-blob';

let container: ContainerClient | undefined;

export const getUserBlob = (ownerId: string, path: string) => {
	const blob = getContainer().getBlockBlobClient(`${ownerId}/${path}`);

	return {
		get: async (maxBytes: number) => {
			const { readableStreamBody, etag, contentLength } = await blob.download();
			if (
				!readableStreamBody ||
				!etag ||
				!contentLength ||
				contentLength > maxBytes
			) {
				readableStreamBody?.destroy();
				throw new Error('Invalid blob response');
			}
			const chunks: Buffer[] = [];
			for await (const chunk of readableStreamBody) {
				chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
			}
			const data = Buffer.concat(chunks);
			if (data.length !== contentLength) {
				throw new Error('Incomplete blob');
			}
			return { data, etag };
		},
		save: async (data: Buffer, etag: string | null) => {
			const result = await blob.upload(data, data.length, {
				conditions: etag === null ? { ifNoneMatch: '*' } : { ifMatch: etag }
			});
			if (!result.etag) {
				throw new Error('Missing blob version');
			}
			return result.etag;
		},
		remove: async (etag: string) => {
			await blob.delete({ conditions: { ifMatch: etag } });
		}
	};
};

export const getStorageErrorStatus = (error: unknown) => {
	if (isRestError(error)) {
		if (error.code === 'BlobNotFound') {
			return 404;
		}
		if (error.statusCode === 412 || error.code === 'BlobAlreadyExists') {
			return 412;
		}
	}
	return 503;
};

const getContainer = () => {
	if (container) {
		return container;
	}
	const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
	const name = process.env.AZURE_STORAGE_CONTAINER_NAME;
	if (
		!account ||
		!/^[a-z0-9]{3,24}$/.test(account) ||
		!name ||
		!/^[a-z0-9-]{3,63}$/.test(name)
	) {
		throw new Error('Invalid storage configuration');
	}
	const credential =
		process.env.NODE_ENV === 'production'
			? new ManagedIdentityCredential()
			: new AzureCliCredential();
	container = new ContainerClient(
		`https://${account}.blob.core.windows.net/${name}`,
		credential
	);
	return container;
};
