import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
import { useThemeContext } from '@providers/ThemeProvider';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

const WIDGET_URL =
	'https://www.tradingview-widget.com/embed-widget/market-overview/';
const SYMBOLS = {
	global: [
		{ s: 'NASDAQ:NVDA', d: 'NVIDIA' },
		{ s: 'NASDAQ:ANT', d: 'Anthropic' },
		{ s: 'NASDAQ:MSFT', d: 'Microsoft' },
		{ s: 'NASDAQ:META', d: 'Meta' },
		{ s: 'NASDAQ:GOOGL', d: 'Alphabet (A)' }
	],
	etf: [
		{ s: 'XETR:VWCE', d: 'Vanguard FTSE All-World UCITS ETF' },
		{ s: 'XETR:SXRV', d: 'iShares NASDAQ 100 UCITS ETF' },
		{ s: 'XETR:SXR8', d: 'iShares Core S&P 500 UCITS ETF' }
	],
	wig: [
		{ s: 'GPW:NTT', d: 'NTT System' },
		{ s: 'GPW:ASB', d: 'Asbis' },
		{ s: 'GPW:CBF', d: 'cyber_Folks' },
		{ s: 'GPW:ALE', d: 'Allegro' },
		{ s: 'GPW:CDR', d: 'CD Projekt' },
		{ s: 'GPW:JSW', d: 'JSW' },
		{ s: 'GPW:PZU', d: 'PZU' },
		{ s: 'GPW:XTB', d: 'XTB' },
		{ s: 'GPW:PKO', d: 'PKO BP' }
	]
};

const TradingViewSection = () => {
	const t = useTranslations('tradingView');
	const locale = useLocale();
	const [frameState, setFrameState] = useState<{
		url: string;
		status: 'ready' | 'error';
	} | null>(null);
	const { theme } = useThemeContext();

	const widgetLocale = locale === 'pl' ? 'pl' : 'en';
	const globalTitle = t('global');
	const etfTitle = t('etf');
	const wigTitle = t('wig');

	const configuration = JSON.stringify({
		colorTheme: theme,
		dateRange: '1M',
		locale: widgetLocale,
		isTransparent: true,
		showChart: true,
		showFloatingTooltip: true,
		showSymbolLogo: true,
		width: '100%',
		height: 550,
		tabs: [
			{ title: globalTitle, symbols: SYMBOLS.global },
			{ title: etfTitle, symbols: SYMBOLS.etf },
			{ title: wigTitle, symbols: SYMBOLS.wig }
		]
	});
	const frameUrl = `${WIDGET_URL}?locale=${widgetLocale}#${encodeURIComponent(configuration)}`;
	const status = frameState?.url === frameUrl ? frameState.status : 'loading';

	return (
		<section
			className="w-full space-y-4 text-green-dark dark:text-pistachio"
			aria-label={t('title')}
		>
			<Header as="h2" title={t('title')} />
			<CustomBox className="overflow-hidden rounded-2xl! max-sm:p-3 dark:bg-zinc-800!">
				<div className="relative">
					{status === 'loading' && (
						<output className="absolute inset-0 flex items-center justify-center">
							{t('loading')}
						</output>
					)}
					{status === 'error' && (
						<p
							role="alert"
							className="absolute inset-0 flex items-center justify-center p-5 text-center"
						>
							{t('error')}
						</p>
					)}
					<iframe
						key={frameUrl}
						title={t('title')}
						sandbox="allow-scripts allow-same-origin"
						referrerPolicy="no-referrer"
						src={frameUrl}
						onLoad={() =>
							setFrameState((current) =>
								current?.url === frameUrl && current.status === 'error'
									? current
									: { url: frameUrl, status: 'ready' }
							)
						}
						onError={() => setFrameState({ url: frameUrl, status: 'error' })}
						className="block h-[550px] w-full border-0"
					/>
				</div>
				<div className="tradingview-widget-copyright mt-3 text-center text-xs">
					<a
						href="https://www.tradingview.com/markets/"
						target="_blank"
						rel="noopener noreferrer nofollow"
						className="rounded underline focus-visible:outline-2 focus-visible:outline-offset-4"
					>
						{t('attribution')}
					</a>
				</div>
			</CustomBox>
		</section>
	);
};

export default TradingViewSection;
