import HeaderMobileNav from '@components/features/Header/HeaderMobileNav';
import HeaderNavLink from '@components/features/Header/HeaderNavLink';
import SettingsPanel from '@components/features/Header/SettingsPanel';
import UserPanel from '@components/features/Header/UserPanel';
import { Button } from '@components/ui/Buttons';
import { Bars3BottomRightIcon } from '@heroicons/react/20/solid';
import {
	CalculatorIcon,
	ClipboardDocumentListIcon,
	CpuChipIcon,
	DocumentTextIcon,
	FaceSmileIcon,
	HomeIcon,
	PuzzlePieceIcon,
	UserIcon,
	TrophyIcon,
	CloudIcon,
	WalletIcon
} from '@heroicons/react/24/outline';
import useActivePage from '@hooks/useActivePage';
import { NavLinksType } from '@interfaces/navLinksType';
import { appRoutes } from '@routes/app.routes';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { FC, useEffect, useState } from 'react';

const HeaderFull: FC = () => {
	const t = useTranslations('nav');

	const router = useRouter();

	const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

	const isActive = useActivePage();

	useEffect(() => {
		return () => {
			setIsMobileNavOpen(false);
		};
	}, [router]);

	return (
		<>
			<header className="relative shadow-lg">
				<div className="flex bg-pistachio p-4 font-mukta dark:bg-zinc-800">
					<div className="relative flex flex-1 items-center space-x-1 md:justify-center md:space-x-4">
						<h1 className="text-xl font-bold text-green-dark dark:text-pistachio sm:text-3xl">
							Nonsense App
						</h1>
						<FaceSmileIcon className="h-6 w-6 rotate-180 dark:text-pistachio sm:h-8 sm:w-8" />
					</div>
					<div className="flex gap-3 items-center">
						<UserPanel />
						<SettingsPanel className="hidden md:block" />
						<Button
							className="w-9! h-9! md:hidden p-2 border dark:border-0"
							variant="secondary"
							size="fit"
							icon={<Bars3BottomRightIcon />}
							onClick={() => setIsMobileNavOpen((prevState) => !prevState)}
						/>
					</div>
				</div>
				{isMobileNavOpen && (
					<HeaderMobileNav
						navLinks={navLinks}
						onClose={() => setIsMobileNavOpen((prevState) => !prevState)}
					/>
				)}
			</header>
			<div className="sticky top-0 z-50 hidden md:block">
				<nav className="flex flex-wrap h-full w-full justify-center bg-green-dark">
					{navLinks.map((link, index) => (
						<HeaderNavLink
							key={index}
							href={link.path}
							icon={link.icon}
							title={t(link.title)}
							isActive={isActive(link.path)}
						/>
					))}
				</nav>
			</div>
		</>
	);
};

const navLinks: NavLinksType = [
	{
		...appRoutes.home,
		icon: <HomeIcon />
	},
	{
		...appRoutes.tasks,
		icon: <ClipboardDocumentListIcon />
	},
	{
		...appRoutes.algorithms,
		icon: <CalculatorIcon />
	},
	{
		...appRoutes.users,
		icon: <UserIcon />
	},
	{
		...appRoutes.generators,
		icon: <CpuChipIcon />
	},
	{
		...appRoutes.blackjack,
		icon: <PuzzlePieceIcon />
	},
	{
		...appRoutes.schedule,
		icon: <DocumentTextIcon />
	},
	{
		...appRoutes.pickerWheel,
		icon: <TrophyIcon />
	},
	{
		...appRoutes.notes,
		icon: <DocumentTextIcon />
	},
	{
		...appRoutes.weather,
		icon: <CloudIcon />
	},
	{
		...appRoutes.finances,
		icon: <WalletIcon />
	}
];

export default HeaderFull;
