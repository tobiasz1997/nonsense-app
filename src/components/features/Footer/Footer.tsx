import { appRoutes } from '@routes/app.routes';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { FC } from 'react';

const CURRENT_YEAR = new Date().getFullYear();

const Footer: FC = () => {
	const t = useTranslations('footer');

	return (
		<footer className="bg-green-dark p-4 drop-shadow-lg">
			<div className="flex flex-col items-center justify-between gap-2 text-center text-sm font-bold text-yellow md:flex-row md:text-base">
				<p>
					{t('project')} · v{process.env.NEXT_PUBLIC_APP_VERSION}
				</p>
				<p>© {CURRENT_YEAR} Nonsense App</p>
				<Link
					href={appRoutes.privacy.path}
					className="rounded underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					{t('privacy')}
				</Link>
			</div>
		</footer>
	);
};

export default Footer;
