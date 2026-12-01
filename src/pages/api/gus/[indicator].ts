import type {
	EconomicHistory,
	EconomicIndicator,
	EconomicPoint
} from '@api/gus.api';
import type { NextApiRequest, NextApiResponse } from 'next';
import { unstable_cache } from 'next/cache';

type GusRow = Record<string, unknown>;
type GusPage = { data: GusRow[] };
type Period = { year: number; period: number; date: string };

const GUS_URL = 'https://api-dbw.stat.gov.pl/api/1.2.0';
const DAY_SECONDS = 86_400;
const pending = new Map<EconomicIndicator, Promise<EconomicHistory>>();
const retryAfter = new Map<EconomicIndicator, number>();
let nextRequestAt = 0;

const getCachedHistory = unstable_cache(
	async (indicator: EconomicIndicator) => loadHistory(indicator),
	['gus-economic-history-v1'],
	{ revalidate: DAY_SECONDS }
);

const handler = async (
	req: NextApiRequest,
	res: NextApiResponse<EconomicHistory | { error: string }>
) => {
	if (req.method !== 'GET') {
		res.setHeader('Allow', 'GET');
		return res.status(405).json({ error: 'Method not allowed' });
	}
	const indicator = req.query.indicator;
	if (indicator !== 'inflation' && indicator !== 'gdp') {
		return res.status(404).json({ error: 'Unknown indicator' });
	}
	try {
		let request = pending.get(indicator);
		if (!request) {
			request = getCachedHistory(indicator);
			pending.set(indicator, request);
		}
		const data = await request;
		res.setHeader(
			'Cache-Control',
			`public, max-age=0, s-maxage=${DAY_SECONDS}, stale-while-revalidate=3600`
		);
		return res.status(200).json(data);
	} catch {
		res.setHeader('Cache-Control', 'no-store');
		res.setHeader('Retry-After', '900');
		return res.status(503).json({ error: 'GUS data temporarily unavailable' });
	} finally {
		pending.delete(indicator);
	}
};

export default handler;

const loadHistory = async (
	indicator: EconomicIndicator
): Promise<EconomicHistory> => {
	if (Date.now() < (retryAfter.get(indicator) ?? 0)) {
		throw new Error('GUS retry cooldown');
	}
	const periods = getPeriods(indicator);
	const points: EconomicPoint[] = [];
	let index = 0;
	let failed = false;
	const worker = async () => {
		while (index < periods.length && !failed) {
			const period = periods[index++];
			try {
				const point = await getPeriod(indicator, period);
				if (point) {
					points.push(point);
				}
			} catch (error) {
				failed = true;
				throw error;
			}
		}
	};
	try {
		await Promise.all([worker(), worker(), worker(), worker()]);
		const sorted = points.sort((a, b) => a.date.localeCompare(b.date));
		if (
			!sorted.some((point) => point.previous !== null) ||
			!sorted.some((point) => point.year !== null)
		) {
			throw new Error('Missing GUS series');
		}
		return {
			indicator,
			points: sorted.slice(indicator === 'inflation' ? -60 : -20)
		};
	} catch (error) {
		retryAfter.set(indicator, Date.now() + 15 * 60 * 1000);
		throw error;
	}
};

const getPeriods = (indicator: EconomicIndicator): Period[] => {
	const now = new Date();
	const isMonthly = indicator === 'inflation';
	const count = isMonthly ? 60 : 20;
	const currentMonth = now.getUTCMonth();
	const month = isMonthly ? currentMonth : Math.floor(currentMonth / 3) * 3;
	return Array.from({ length: count + 1 }, (_, index) => {
		const date = new Date(
			Date.UTC(now.getUTCFullYear(), month - index * (isMonthly ? 1 : 3), 1)
		);
		return {
			year: date.getUTCFullYear(),
			period: isMonthly
				? 247 + date.getUTCMonth()
				: 270 + date.getUTCMonth() / 3,
			date: date.toISOString().slice(0, 10)
		};
	});
};

const getPeriod = async (
	indicator: EconomicIndicator,
	period: Period
): Promise<EconomicPoint | null> => {
	const isInflation = indicator === 'inflation';
	// GUS changed the CPI classification in 2026. Both sections include total CPI.
	const section = isInflation ? (period.year >= 2026 ? 1722 : 739) : 16;
	const parameters = new URLSearchParams({
		'id-zmienna': isInflation ? '305' : '1038',
		'id-przekroj': String(section),
		'id-rok': String(period.year),
		'id-okres': String(period.period),
		'ile-na-stronie': '5000',
		'numer-strony': '0',
		lang: 'pl'
	});
	const rows: GusRow[] = [];
	for (let pageNumber = 0; pageNumber < 10; pageNumber++) {
		parameters.set('numer-strony', String(pageNumber));
		const page = await fetchPage(
			`${GUS_URL}/variable/variable-data-section?${parameters}`
		);
		if (!page) {
			break;
		}
		rows.push(...page.data);
		if (page.data.length < 5000) {
			break;
		}
		if (pageNumber === 9) {
			throw new Error('Unexpected GUS pagination');
		}
	}
	const totalRows = rows.filter((row) => {
		if (
			row['id-pozycja-1'] !== 33617 ||
			row['id-daty'] !== period.year ||
			row['id-okres'] !== period.period
		) {
			return false;
		}
		if (!isInflation) {
			return true;
		}
		return section === 739
			? row['id-pozycja-2'] === 6656078
			: row['id-pozycja-2'] === 14916914 && row['id-pozycja-3'] === 6902025;
	});
	// Indices have a base of 100. GDP q/q uses the seasonally adjusted series.
	const previous = getChange(totalRows, isInflation ? 2 : 390);
	const year = getChange(totalRows, isInflation ? 5 : 7);
	return previous === null && year === null
		? null
		: { date: period.date, previous, year };
};

const getChange = (rows: GusRow[], measure: number): number | null => {
	const row = rows.find(
		(entry) => entry['id-sposob-prezentacji-miara'] === measure
	);
	if (
		!row ||
		row['id-brak-wartosci'] !== 253 ||
		row['id-tajnosci'] !== 43 ||
		typeof row.wartosc !== 'number' ||
		!Number.isFinite(row.wartosc)
	) {
		return null;
	}
	return Number((row.wartosc - 100).toFixed(1));
};

const fetchPage = async (url: string): Promise<GusPage | null> => {
	const startAt = Math.max(Date.now(), nextRequestAt);
	nextRequestAt = startAt + 300;
	await new Promise((resolve) => setTimeout(resolve, startAt - Date.now()));
	const response = await fetch(url, {
		cache: 'no-store',
		signal: AbortSignal.timeout(15_000)
	});
	if (response.status === 404) {
		return null;
	}
	if (!response.ok) {
		throw new Error(`GUS HTTP ${response.status}`);
	}
	const body: unknown = await response.json();
	if (
		typeof body !== 'object' ||
		body === null ||
		!('data' in body) ||
		!Array.isArray(body.data) ||
		!body.data.every(
			(row): row is GusRow => typeof row === 'object' && row !== null
		)
	) {
		throw new Error('Invalid GUS response');
	}
	return { data: body.data };
};
