export const WEATHER_CITIES = [
	{ id: 'warszawa', name: 'Warszawa', latitude: 52.2297, longitude: 21.0122 },
	{ id: 'krakow', name: 'Kraków', latitude: 50.0647, longitude: 19.945 },
	{ id: 'lodz', name: 'Łódź', latitude: 51.7592, longitude: 19.456 },
	{ id: 'wroclaw', name: 'Wrocław', latitude: 51.1079, longitude: 17.0385 },
	{ id: 'poznan', name: 'Poznań', latitude: 52.4064, longitude: 16.9252 },
	{ id: 'gdansk', name: 'Gdańsk', latitude: 54.352, longitude: 18.6466 },
	{ id: 'szczecin', name: 'Szczecin', latitude: 53.4285, longitude: 14.5528 },
	{ id: 'bydgoszcz', name: 'Bydgoszcz', latitude: 53.1235, longitude: 18.0084 },
	{ id: 'lublin', name: 'Lublin', latitude: 51.2465, longitude: 22.5684 },
	{ id: 'bialystok', name: 'Białystok', latitude: 53.1325, longitude: 23.1688 },
	{ id: 'katowice', name: 'Katowice', latitude: 50.2649, longitude: 19.0238 },
	{ id: 'kielce', name: 'Kielce', latitude: 50.8661, longitude: 20.6286 },
	{ id: 'rzeszow', name: 'Rzeszów', latitude: 50.0412, longitude: 21.9991 },
	{ id: 'olsztyn', name: 'Olsztyn', latitude: 53.7784, longitude: 20.4801 },
	{ id: 'opole', name: 'Opole', latitude: 50.6751, longitude: 17.9213 },
	{ id: 'kluczbork', name: 'Kluczbork', latitude: 50.9728, longitude: 18.2182 }
];

export type WeatherCity = (typeof WEATHER_CITIES)[number];

export const MOUNTAIN_CITIES: WeatherCity[] = [
	{
		id: 'swieradow-zdroj',
		name: 'Świeradów-Zdrój',
		latitude: 50.9092,
		longitude: 15.34309
	},
	{
		id: 'szklarska-poreba',
		name: 'Szklarska Poręba',
		latitude: 50.82567,
		longitude: 15.52274
	},
	{ id: 'karpacz', name: 'Karpacz', latitude: 50.77669, longitude: 15.75594 },
	{
		id: 'walbrzych',
		name: 'Wałbrzych',
		latitude: 50.77141,
		longitude: 16.28432
	},
	{
		id: 'polanica-zdroj',
		name: 'Polanica-Zdrój',
		latitude: 50.40373,
		longitude: 16.51271
	},
	{
		id: 'ladek-zdroj',
		name: 'Lądek-Zdrój',
		latitude: 50.34371,
		longitude: 16.87946
	},
	{
		id: 'glucholazy',
		name: 'Głuchołazy',
		latitude: 50.31505,
		longitude: 17.38355
	},
	{ id: 'wisla', name: 'Wisła', latitude: 49.65629, longitude: 18.8591 },
	{ id: 'zywiec', name: 'Żywiec', latitude: 49.68529, longitude: 19.19243 },
	{
		id: 'bielsko-biala',
		name: 'Bielsko-Biała',
		latitude: 49.82245,
		longitude: 19.04686
	},
	{
		id: 'nowy-targ',
		name: 'Nowy Targ',
		latitude: 49.47783,
		longitude: 20.03228
	},
	{ id: 'zakopane', name: 'Zakopane', latitude: 49.29899, longitude: 19.94885 },
	{
		id: 'szczawnica',
		name: 'Szczawnica',
		latitude: 49.42437,
		longitude: 20.48487
	},
	{ id: 'muszyna', name: 'Muszyna', latitude: 49.35661, longitude: 20.89718 },
	{
		id: 'ustrzyki-gorne',
		name: 'Ustrzyki Górne',
		latitude: 49.10512,
		longitude: 22.64952
	}
];

export const WEATHER_PROFILES = {
	cities: { cities: WEATHER_CITIES, days: 3, cacheSeconds: 1800 },
	mountainsToday: { cities: MOUNTAIN_CITIES, days: 1, cacheSeconds: 1800 },
	mountainsWeekend: { cities: MOUNTAIN_CITIES, days: 14, cacheSeconds: 21_600 }
};

export type WeatherProfile = keyof typeof WEATHER_PROFILES;
