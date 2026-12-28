# Finanse osobiste

Specyfikacja modułu i plan wdrożenia · 19 grudnia 2026

Moduł ma pokazywać, ile pieniędzy wpłynęło, ile pochłonęła działalność B2B,
na co poszły prywatne wydatki i ile kapitału trafiło do inwestycji.
Użytkownik rozlicza miesiące w PLN i traktuje wszystkie konta jako jedną pulę.
Pierwsza wersja działa bez bazy danych. Trwałą kopią portfela jest wtedy
zaszyfrowany plik lub token zapisany przez użytkownika.

## Dostęp do portfela

| Operacja                                                  | Gość | Użytkownik zalogowany przez Microsoft |
| --------------------------------------------------------- | ---- | ------------------------------------- |
| Otworzenie istniejącego pliku lub tokena po podaniu hasła | Tak  | Tak                                   |
| Podsumowanie, historia, wykresy i podgląd planów          | Tak  | Tak                                   |
| Utworzenie portfela, edycja i eksport                     | Nie  | Tak                                   |
| Zarządzanie kategoriami i ustawieniami                    | Nie  | Tak                                   |
| Synchronizacja z Azure po jej wdrożeniu                   | Nie  | Tylko własny portfel                  |

Gość zaczyna od wyboru pliku lub wklejenia tokena. Po odszyfrowaniu może
przeglądać dane tylko w bieżącej sesji. Bez otwartego portfela wejście
bezpośrednio na podstronę finansów prowadzi do ekranu otwierania portfela.
Tryb odczytu ogranicza funkcje aplikacji. Osoba znająca hasło i mająca kopię
pliku może odczytać jego zawartość również poza aplikacją.

Po zalogowaniu użytkownik może utworzyć portfel albo otworzyć istniejący.
Nie stosujemy listy dozwolonych kont Microsoft. Logowanie określa uprawnienia
do usług aplikacji, a hasło portfela służy do odszyfrowania danych.
Logowanie po otwarciu pliku jako gość nie powinno automatycznie zastępować
portfela użytkownika w Azure.

## Strony

Moduł korzysta z Next.js Pages Router, wspólnej nawigacji i tłumaczeń PL/EN.

| Adres                 | Zawartość                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `/finances`           | Otwarcie portfela, wybór miesiąca, podsumowanie, wykresy, ostatnie wpisy i nadchodzące płatności |
| `/finances/add`       | Osobna strona do dodania jednej lub wielu transakcji                                             |
| `/finances/history`   | Filtry, wyszukiwanie komentarzy, edycja, usuwanie i zatwierdzanie pozycji planowanych            |
| `/finances/recurring` | Szablony cykliczne, częstotliwość i okres obowiązywania                                          |
| `/finances/settings`  | Kategorie, bilans otwarcia, korekta salda, preferencje, hasło, import i eksport                  |

### Dodawanie transakcji

Użytkownik wybiera jeden miesiąc dla całego formularza. Może w styczniu
uzupełnić grudzień bez podawania dnia zakupu. Formularz zaczyna się od jednego
wiersza i korzysta z wzorca `ScheduleDatesForm` oraz `useFieldArray`.
Na komputerze jest tabelą, na telefonie każdy wiersz tworzy osobny blok.

| Typ        | Kategoria | Podkategoria  | Kwota w PLN | Komentarz           | Planowana |
| ---------- | --------- | ------------- | ----------: | ------------------- | --------- |
| Przychód   | B2B       |               |   15 000,00 | Faktura za grudzień | Nie       |
| Wydatek    | Pozostałe |               |    3 000,00 | Śpiwór zimowy       | Nie       |
| Inwestycja | Obligacje | TOS           |    2 000,00 |                     | Nie       |
| Wydatek    | Auto      | Ubezpieczenie |    1 500,00 |                     | Tak       |

- Przycisk „+ Dodaj pozycję” dopisuje wiersz z typem poprzedniej pozycji.
  Można też zduplikować lub usunąć wiersz przed zapisem.
- Typ ogranicza wybór kategorii. Podkategoria i komentarz są opcjonalne.
  Brakującą kategorię lub podkategorię można utworzyć w formularzu
  i od razu wybrać w bieżącym wierszu.
- Domyślnie wpis jest zrealizowany. Checkbox „Planowana” przenosi go do prognozy.
  Powtarzanie konfiguruje się na stronie transakcji cyklicznych.
- Podsumowanie aktualizuje się w trakcie wpisywania. W przykładzie zmiana
  gotówki wynosi +10 000 zł, a po uwzględnieniu planu wyniesie +8 500 zł.
- Jeden przycisk zatwierdza całą poprawną partię. Błędy przy polach pozostawiają
  wpisane wartości. W pierwszej wersji zapis do pamięci oznacza konieczność
  ponownego eksportu, aby zachować zmiany po zamknięciu strony.

### Kategorie i ustawienia

Zestaw startowy jest kopiowany przy tworzeniu portfela. Późniejsze zmiany
użytkownika zostają w portfelu. Przykładowe ścieżki to Wydatek → Auto → Paliwo,
Koszt działalności → ZUS i Inwestycja → Obligacje → COI.

- Kategoria główna może mieć podkategorie tylko jednego poziomu. W zestawieniu
  kategorii sumujemy wpisy bezpośrednie i wpisy dzieci dokładnie raz.
- Każda pozycja ma stałe ID. Zmiana nazwy, ikony, koloru lub kolejności zachowuje
  powiązania. Archiwizacja ukrywa pozycję przy nowych wpisach i zachowuje historię.
- Usunąć można tylko pozycję bez dzieci i odwołań w transakcjach, szablonach
  oraz bilansie otwarcia. Wycofania korzystają z tych samych kategorii co inwestycje.
- Preferencje obejmują domyślny typ wpisu i zakres wykresów.
  Przywrócenie kategorii domyślnych, czyszczenie historii i usunięcie portfela
  wymagają osobnego potwierdzenia oraz ochrony istniejących powiązań.

## Zasady rozliczeń

Kwoty zapisujemy jako całkowite liczby groszy. Kwota 12,99 zł to 1299.
Użytkownik sam przelicza waluty obce. Wpisuje faktyczny wpływ z faktury
oraz oddzielne płatności ZUS, VAT, PIT i księgowości. Aplikacja nie oblicza podatków.

| Typ                    |     Zmiana gotówki | Zmiana zainwestowanego kapitału |
| ---------------------- | -----------------: | ------------------------------: |
| `income`               |             +kwota |                               0 |
| `businessExpense`      |             −kwota |                               0 |
| `expense`              |             −kwota |                               0 |
| `investment`           |             −kwota |                          +kwota |
| `investmentWithdrawal` |   +otrzymana kwota |               −wycofany kapitał |
| `adjustment`           | różnica ze znakiem |                               0 |

**Bilans otwarcia** opisuje stan przed pierwszą transakcją miesiąca startowego.
Dla stycznia 2027 można wpisać stan z końca grudnia 2026. Gotówka i kapitał
początkowy stanowią punkt startowy wykresu kapitału. Nie tworzą grudniowego
przychodu, inwestycji ani podstawy porównania r/r.

**Sprzedaż inwestycji.** Użytkownik podaje otrzymaną kwotę i wycofany kapitał.
Sprzedaż za 12 000 zł przy kapitale 10 000 zł zwiększa gotówkę o 12 000 zł,
zmniejsza kapitał o 10 000 zł i daje wynik +2 000 zł. Wyniku nie dodajemy
drugi raz do gotówki. Dla sprzedaży za 8 500 zł wynik wynosi −1 500 zł.
Wartość portfela jest liczona według wpłaconego kapitału, bez wyceny giełdowej.

**Korekta salda.** W ustawieniach użytkownik wskazuje miesiąc i rzeczywisty stan
gotówki. Aplikacja pokazuje różnicę względem salda zrealizowanego za ten miesiąc.
Przejście z 24 532,47 zł do 24 500 zł tworzy wpis −3 247 groszy. Korekta
pozostaje w historii, bez kategorii i bez wpływu na przychody, wydatki
oraz stopę oszczędności. Kolejne miesiące dziedziczą skorygowane saldo.

**Zwrot zakupu.** Użytkownik może usunąć lub poprawić pierwotny wydatek
albo zarejestrować zwrot jako wpływ. W ostatnim wariancie rosną przychody.

### Plany i cykliczność

Szablon określa pierwszy miesiąc, odstęp w miesiącach i opcjonalny ostatni
miesiąc włącznie. Odstęp 1 od stycznia do grudnia tworzy 12 planowanych rat.
Kolejne wystąpienia powstają najwyżej raz dla pary szablon i miesiąc.
Ponowne otwarcie portfela nie może ich powielać.

Przy edycji lub usuwaniu planowanej pozycji użytkownik wybiera zakres.

- **Tylko ten miesiąc.** Edycja zmienia pojedynczy wpis. Usunięcie dopisuje
  miesiąc do `excludedPeriods` szablonu. Pominięta rata nie wraca po ponownym
  otwarciu portfela ani po imporcie kopii.
- **Ten miesiąc i kolejne.** Edycja zmienia plany od wskazanego miesiąca
  i przyszłe wystąpienia. Usunięcie kończy serię przed wskazanym miesiącem
  i usuwa objęte wyborem plany. Wcześniejsze wpisy pozostają bez zmian.

Zatwierdzenie zmienia status istniejącego wpisu i pozwala poprawić kwotę.
Zrealizowany wpis przestaje być liczony w planach. Edycja szablonu nie zmienia
historii płatności. W trybie gościa podgląd prognozy nie modyfikuje portfela.

### Podsumowanie i porównania

Selektory Redux obliczają wyniki z bilansu otwarcia i transakcji. Wyeksportowane
dane nie zawierają kopii sald, statystyk ani serii wykresów.

W wybranym zakresie liczymy każdy miesiąc od `startPeriod` do bieżącego
miesiąca włącznie. Nie ma ręcznego zamykania miesięcy. Gdy nie było operacji,
wykres pokazuje 0 zł przychodów i wydatków, a saldo przechodzi z poprzedniego
miesiąca. Plany wpływają wyłącznie na prognozę.

Przykładowo wydatki od stycznia do kwietnia wynoszą 4 500 zł, 5 200 zł,
0 zł i 3 800 zł. Nawet jeśli kwiecień jeszcze trwa, średnia za te cztery
miesiące wynosi 3 375 zł. Okresy sprzed bilansu otwarcia pomijamy w średniej.

- Do dyspozycji = przychody − koszty działalności.
- Oszczędności z bieżących wpływów = do dyspozycji − wydatki prywatne.
  Zakup inwestycji przenosi część oszczędności z gotówki do kapitału.
- Stopa oszczędności = oszczędności / do dyspozycji × 100%.
  Dla niedodatniej podstawy pokazujemy „—”.
- Wynik inwestycyjny = suma otrzymanych kwot ze sprzedaży − suma wycofanego
  kapitału. Zyski i straty pokazujemy osobno. Nie zmieniają przychodów
  z bieżących wpływów ani stopy oszczędności.
- Saldo gotówki = gotówka początkowa + wszystkie zrealizowane zmiany gotówki
  do końca wybranego miesiąca. Prognoza dodaje jeszcze niezrealizowane plany
  objęte prognozą, z zachowaniem znaków.
- Kapitał inwestycyjny = kapitał początkowy + wpłaty − wycofany kapitał.
  Łączny stan to suma gotówki i kapitału inwestycyjnego.

Przykład kontrolny dla jednego miesiąca bez korekt i sprzedaży inwestycji

| Pozycja                                         |                         Wartość |
| ----------------------------------------------- | ------------------------------: |
| Początkowa gotówka / kapitał inwestycyjny       |           47 000 zł / 50 000 zł |
| Wpływy / koszty działalności / wydatki prywatne | 15 000 zł / 5 800 zł / 4 200 zł |
| Do dyspozycji / oszczędności                    |             9 200 zł / 5 000 zł |
| Inwestycje / zmiana gotówki                     |            3 000 zł / +2 000 zł |
| Końcowa gotówka / kapitał inwestycyjny          |           49 000 zł / 53 000 zł |
| Łączny stan / stopa oszczędności                |             102 000 zł / 54,35% |

Wykresy obejmują strukturę wydatków i inwestycji, miesięczne wpływy i wydatki,
zmiany kapitału oraz stopę oszczędności. Zakresy to 3, 6 i 12 miesięcy,
od początku roku oraz cała historia. Porównania m/m i r/r wymagają danych
z okresu odniesienia. Dla miesiąca sprzed bilansu otwarcia pokazujemy brak
danych. Przy podstawie 0 zł pokazujemy różnicę w złotych i „—” zamiast procentu.

## Model portfela

Poniższy zapis opisuje format danych wersji 1. Identyfikatory są UUID,
okres ma format `YYYY-MM`, a znaczniki czasu zapisu są w ISO 8601 UTC.
Miesiąc rozliczenia jest niezależny od daty utworzenia wpisu.

```ts
type Period = string;
type Money = number;
type CategoryType = 'income' | 'businessExpense' | 'expense' | 'investment';
type TransactionType = CategoryType | 'investmentWithdrawal' | 'adjustment';

type FinanceData = {
	version: 1;
	settings: FinanceSettings;
	openingBalance: OpeningBalance;
	categories: FinanceCategory[];
	transactions: FinanceTransaction[];
	recurringTransactions: RecurringTransaction[];
};

type FinanceSettings = {
	defaultTransactionType: Exclude<TransactionType, 'adjustment'>;
	chartRange: '3M' | '6M' | '12M' | 'YTD' | 'ALL';
};

type CategoryRef = {
	categoryId: string;
	subcategoryId: string | null;
};

type FinanceCategory = {
	id: string;
	parentId: string | null;
	type: CategoryType;
	name: string;
	icon: string | null;
	color: string | null;
	order: number;
	archived: boolean;
};

type OpeningInvestment = CategoryRef & { id: string; amount: Money };
type OpeningBalance = {
	startPeriod: Period;
	cash: Money;
	investments: OpeningInvestment[];
};

type Entry = CategoryRef & {
	amount: Money;
	comment: string | null;
} & (
		| { type: CategoryType }
		| { type: 'investmentWithdrawal'; withdrawnCapital: Money }
	);

type FinanceTransaction = {
	id: string;
	period: Period;
	createdAt: string;
	updatedAt: string;
} & (
	| (Entry & {
			status: 'planned' | 'completed';
			recurringTransactionId: string | null;
	  })
	| {
			type: 'adjustment';
			amount: Money;
			comment: string | null;
			status: 'completed';
			recurringTransactionId: null;
	  }
);

type RecurringTransaction = Entry & {
	id: string;
	startPeriod: Period;
	endPeriod: Period | null;
	intervalMonths: number;
	excludedPeriods: Period[];
	active: boolean;
};
```

Przy wycofaniu inwestycji `amount` oznacza faktyczny wpływ. Tylko korekta
ma kwotę ze znakiem. Walidacja formularzy i importu obejmuje bezpieczne liczby
całkowite, poprawne miesiące, dodatni całkowity odstęp, kolejność okresów,
unikalność ID, relacje kategorii i zgodność typów. Przy wczytywaniu starszego
formatu najpierw sprawdzamy wersję i dostępność migracji.

## Ochrona danych i zapis

1. **Bieżąca sesja.** Odszyfrowany portfel pozostaje w pamięci. Bez utrwalania
   w localStorage, IndexedDB i cookies. Hasło i klucze pozostają poza Reduxem.
   Logger i Redux DevTools nie mogą ujawniać danych w akcjach ani w stanie,
   również przy logowaniu innych akcji w środowisku deweloperskim.
2. **Hasło portfela.** Minimum 8 znaków, bez wymogów dotyczących klas znaków.
   Przy tworzeniu wymagane jest powtórzenie hasła. Interfejs umożliwia podgląd
   i zmianę hasła po otwarciu portfela. Zalecana długa, unikalna fraza,
   ponieważ posiadacz pliku może próbować odgadnąć hasło offline.
3. **Eksport.** Przeglądarka szyfruje cały portfel przez Web Crypto API.
   W pierwszej wersji PBKDF2-HMAC-SHA-256 wykonuje 600 000 iteracji
   i wyprowadza klucz AES-256-GCM. Każde szyfrowanie używa nowej losowej
   soli (16 bajtów) i nowego losowego IV (12 bajtów). Plik `.enc` i token
   przenoszą tę samą kopię. Zawiera ona `formatVersion`, parametry wyprowadzania
   klucza, sól, IV i szyfrogram ze znacznikiem uwierzytelnienia. Wersja formatu
   kopii jest niezależna od pola `version` w zaszyfrowanym modelu portfela.
4. **Import.** Limit wejściowy dla pliku lub tokena wynosi 10 MB. Przed
   wyprowadzeniem klucza sprawdzamy rozmiar, wersję formatu i zgodność
   parametrów z tą wersją. Po uwierzytelnionym odszyfrowaniu sprawdzamy strukturę
   i powiązania. Błędne hasło, uszkodzony plik lub nieobsługiwana wersja
   pozostawiają bieżący portfel bez zmian. Zastąpienie danych wymaga potwierdzenia.
5. **Koniec sesji.** Bez automatycznej blokady po czasie. Przed zamknięciem
   portfela lub opuszczeniem strony ostrzegamy o niezapisanych zmianach.
   Zamknięcie portfela i wylogowanie usuwają jego dane z aktywnego stanu.
   Przeglądarka nie zawsze wyświetli ostrzeżenie, dlatego stale pokazujemy
   stan zapisu i informację o ostatnim eksporcie w sesji.
6. **Azure w kolejnym etapie.** Serwer weryfikuje sesję Microsoft i właściciela
   przy każdej operacji. Tożsamość pochodzi ze zweryfikowanej sesji.
   Wstępny wybór to prywatny kontener Azure Blob Storage dostępny wyłącznie
   przez backend. Serwer przechowuje zaszyfrowany portfel, ID właściciela
   i portfela oraz czas aktualizacji. Hasło i jawne dane finansowe nie trafiają do API.
7. **Konflikt zapisu.** Przy aktualizacji backend używa `If-Match` z wartością
   `ETag` odczytanej wersji. Jeśli inne urządzenie zapisało zmiany, odpowiedź
   HTTP 412 zatrzymuje automatyczny zapis. Lokalna wersja pozostaje w pamięci.
   Użytkownik może ją wyeksportować, wczytać aktualną kopię z Azure albo
   potwierdzić nadpisanie. Ponowny zapis sprawdza aktualny `ETag`. Aplikacja
   nie scala wersji automatycznie.

Bez mechanizmu odzyskiwania utrata hasła uniemożliwia odszyfrowanie kopii.
Zmiana hasła nie zmienia wcześniej wyeksportowanych plików. Szyfrowanie
zapisanych kopii nie chroni otwartego portfela przed złośliwym skryptem
w aplikacji. Trzeba ograniczyć zewnętrzne skrypty i wykluczyć dane z telemetrii.

## Plan wdrożenia

- [ ] 1. Zdefiniować model, walidację, selektory, tryby dostępu, wspólną nawigację i ochronę logów.
- [ ] 2. Przygotować tworzenie i zamykanie portfela, szyfrowanie, eksport i import. Sprawdzić błędne hasło, uszkodzoną kopię oraz ponowne otwarcie pliku i tokena.
- [ ] 3. Dodać ustawienia, kategorie, bilans otwarcia i korekty. Sprawdzić, czy bilans nie zawyża statystyk.
- [ ] 4. Dodać formularz zbiorczy i historię. Sprawdzić zapis wielu pozycji, edycję, usuwanie oraz blokadę zmian w trybie gościa.
- [ ] 5. Dodać plany i szablony. Sprawdzić oba zakresy edycji i usuwania, trwałe pominięcie raty po imporcie i zatwierdzenie bez podwójnego naliczenia.
- [ ] 6. Przygotować wykresy i osobny wynik inwestycyjny. Sprawdzić średnią z zerowym i bieżącym miesiącem, porównanie względem zera, brak historii r/r i korektę.
- [ ] 7. Porównać koszty usług Azure przed wdrożeniem synchronizacji. Sprawdzić izolację kont, konflikt ETag z dwóch urządzeń i odzyskanie danych z kopii.

## Poza zakresem pierwszej wersji

Budżety kategorii odkładamy na później. Obecny model nie zawiera pól limitów.
