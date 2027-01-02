<p align="center"><img src="assets/logo.png" alt="Logo ContaMì" width="280"></p>

# ContaMì

**Le tue finanze in un'app desktop; i tuoi dati in un foglio che puoi ancora aprire.** ContaMì collega transazioni, immobili, automobile, investimenti, pensione integrativa e spese condivise, così una registrazione compare nelle viste pertinenti senza essere inserita più volte.

**Personal finance in a desktop app, with data kept in a spreadsheet you can still open.** ContaMì connects transactions, property, vehicles, investments, private pensions, and shared expenses so a record appears where it belongs without repeated entry.

[**Sito / Website**](https://contami.glaucosilvestri.it/) · [**Release e checksum / Releases and checksums**](https://github.com/gloutchov/Contami/releases) · [**Avvio rapido / Quick start**](QUICK-START_Desktop.md) · [**Manuale IT**](ISTRUZIONI.md) · [**User manual EN**](INSTRUCTIONS.md)

> **Stato / Status:** alpha funzionante / functional alpha · **1.30.3 — versione sorgente candidata / candidate source version** · **Schema workbook / Workbook schema:** v19 · **Piattaforme / Platforms:** macOS 13+ e Windows x64 · **Licenza / License:** Apache-2.0. Release distribuite, pacchetti e checksum / Published releases, packages, and checksums. [Ultima release / Latest release](https://github.com/gloutchov/ContaMi/releases/latest).

![Panoramica di ContaMì con dati dimostrativi](docs/assets/panoramica_whi.png)

*Panoramica in italiano con dati sintetici. / Italian overview with synthetic data.*

## Perché ContaMì / Why ContaMì

L'app nasce da un'esigenza concreta: evitare di ripetere la stessa operazione in più fogli, conservando però la possibilità di leggere i propri dati fuori dall'app. Il formato canonico è `.xlsx`, portabile su macOS e Windows; su Mac, con Apple Numbers installato, si può mantenere anche una copia `.numbers`. Il workbook scelto dall'utente resta la fonte autorevole.

The app grew from a practical need: avoid entering one transaction in several sheets while retaining access to the data outside the app. The canonical format is `.xlsx`, portable across macOS and Windows; on a Mac with Apple Numbers installed, an optional `.numbers` copy is available. The user-selected workbook remains authoritative.

## Cosa puoi fare / What you can do

| Area | Funzioni / Features |
|---|---|
| **Panoramica / Overview** | Patrimonio, liquidità, Casse e andamento storico. / Net worth, liquidity, cash registers, and history. |
| **Transazioni / Transactions** | Conti e Casse distinti, trasferimenti interni, filtri e movimenti collegati. / Separate accounts and cash registers, internal transfers, filters, and linked records. |
| **Immobili / Properties** | Abitazione e affitti, utenze, condominio, letture di acqua e riscaldamento, tasse, quote condivise e rendimenti locativi. / Homes and rentals, utilities, condominium costs, water and heating readings, taxes, shared costs, and rental yields. |
| **Automobile / Vehicles** | Spese, rifornimenti, percorrenza, Km/l, costo d'uso e complessivo per km, confronto tra mezzi e rate. / Costs, fuel, distance, efficiency, operating and overall cost per km, vehicle comparison, and financing. |
| **Investimenti / Investments** | Versamenti, liquidazioni, valutazioni, quote, risultato complessivo e rendimento periodico con copertura dichiarata. Puoi nascondere le posizioni chiuse, che hanno uno sfondo scuro. / Contributions, withdrawals, valuations, units, overall result, and period returns with stated coverage. You can hide closed positions, which have a dark background. |
| **Pensione integrativa / Private pension** | Fondi raccoglitori e comparti, con capitale, controvalore e rendimenti aggregati senza doppio conteggio. Puoi nascondere i comparti chiusi, che hanno uno sfondo più scuro. / Pension collectors and compartments, with capital, value, and returns aggregated without double counting. You can hide closed compartments, which have a darker background. |
| **Ricorrenze e spese condivise / Recurring and shared expenses** | Ricorrenza e condivisione nei moduli Transazioni, Spese condivise e Ricorrenze; quote e cambi tariffa che preservano lo storico. / Recurrence and sharing in Transactions, Shared expenses, and Recurring forms; shares and rate changes that preserve history. |

I riepiloghi delle Spese condivise seguono i filtri: **Spese saldate** mostra euro e numero di spese, escludendo le previsioni. **Rate residue** conta le scadenze dell’intero piano, anche negli anni successivi; i finanziamenti Automobile mantengono il proprio stato nella scheda del mezzo. / Shared expense summaries follow the filters: **Settled expenses** shows euros and expense count, excluding forecasts. **Installments left** counts the full schedule, including later years; Vehicle financing status remains controlled by the vehicle card.

I grafici compatti di costi, consumi e spese per categoria confrontano i valori della singola serie: verde minimo, arancione intermedio, rosso massimo. Negli immobili locati, le entrate restano distinte dalle uscite graduate su una scala comune. / Compact cost, consumption and spending-by-category charts compare each series: green minimum, orange intermediate, red maximum. Rental income is distinct from graded expenses on a shared scale.

### Report stampabili / Printable reports

Dalle rispettive viste puoi scegliere **Anno corrente** o **Intera storia** e usare **Stampa** oppure **Salva PDF**. I documenti sono prodotti localmente in sola lettura, con grafici e tabelle:

- **Immobili:** entrate, uscite, consumi, previsioni dell'anno e quote dei proprietari.
- **Investimenti:** una posizione o l'intero portafoglio non pensionistico; capitale, controvalore, risultato e rendimenti.
- **Pensione integrativa:** un comparto, un fondo o tutte le pensioni; flussi per comparto, totali per valuta e due grafici. I raccoglitori non vengono sommati ai comparti.

From each area you can choose **Current year** or **Full history**, then **Print** or **Save PDF**. Reports are generated locally and read-only, with charts and tables:

- **Properties:** income, expenses, consumption, current-year forecasts, and owners' shares.
- **Investments:** one position or the whole non-pension portfolio; capital, value, overall result, and returns.
- **Private pension:** one compartment, one collector, or all pensions; compartment flows, currency-separated totals, and two charts. Collectors are not added to their compartments.

Le valute diverse non vengono convertite o sommate. I rendimenti distinguono misure complete, parziali e stimate; valutazioni assenti e periodi futuri non diventano valori inventati. / Different currencies are not converted or summed. Returns distinguish complete, partial, and estimated coverage; missing valuations and future periods are not filled with invented values.

## Installazione / Installation

Scarica il pacchetto adatto dalla pagina [Releases](https://github.com/gloutchov/Contami/releases) insieme a `SHA256SUMS.txt` e verifica il checksum prima dell'installazione. Download the matching package and `SHA256SUMS.txt` from [Releases](https://github.com/gloutchov/Contami/releases), then verify its checksum before installation.

| Sistema / System | Pacchetto / Package | Requisiti / Requirements |
|---|---|---|
| macOS Apple Silicon | DMG `arm64` | macOS 13+ |
| macOS Intel | DMG `x64` | macOS 13+ |
| Windows | installer `x64` | Windows x64 |

Le build sono **non firmate**: Gatekeeper o SmartScreen possono mostrare un avviso. Il [manuale italiano](ISTRUZIONI.md#2-requisiti-e-installazione) e l'[English manual](INSTRUCTIONS.md#2-requirements-and-installation) spiegano il primo avvio, l'aggiornamento e la rimozione. La release `v1.22.2` resta l'opzione documentata per macOS 12.

Builds are **unsigned**: Gatekeeper or SmartScreen may warn. The [Italian](ISTRUZIONI.md#2-requisiti-e-installazione) and [English](INSTRUCTIONS.md#2-requirements-and-installation) manuals cover first launch, updates, and removal. Release `v1.22.2` remains the documented option for macOS 12.

### Primo avvio / First launch

1. Scegli **Crea nuovo foglio** o **Apri foglio esistente**. / Choose **Create new workbook** or **Open existing workbook**.
2. In **Impostazioni / Settings**, crea un conto e, se usi contanti, una Cassa. / Add an account and, if you use cash, a cash register.
3. Registra un movimento da **Transazioni**: gli eventuali collegamenti aggiornano le altre viste. / Enter a transaction; its links update the relevant areas.

Lingua e tema seguono il sistema e possono essere cambiati in **Impostazioni**. Consulta l'[avvio rapido](QUICK-START_Desktop.md) per un percorso guidato. / Language and theme follow the system and can be changed under **Settings**. See the [quick start](QUICK-START_Desktop.md) for a guided path.

## Dati, configurazione e privacy / Data, settings, and privacy

`.xlsx` è il formato canonico. La copia `.numbers` è facoltativa e richiede Numbers su macOS; l'app conserva accanto a essa un sidecar `.contami.xlsx` da non eliminare. I salvataggi rileggono il file scritto, controllano le modifiche esterne con SHA-256 e mantengono fino a 10 nuovi backup per workbook in `.contami-backups`, oltre alle copie legacy conservate. Il passaggio d’anno usa nomi liberi e attiva il nuovo workbook solo dopo aver verificato il file Excel e l’eventuale copia Numbers. Le transazioni datate dopo il 31 dicembre, comprese le spese di carta addebitate a gennaio, restano visibili e vengono riportate nel nuovo foglio senza incidere sul saldo di chiusura dell’anno precedente. / Later-year postings (including card debits in January) remain visible and are carried forward without affecting the previous year’s closing balance.

`.xlsx` is canonical. The optional `.numbers` copy requires Numbers on macOS and keeps a `.contami.xlsx` sidecar that must not be deleted. Saves reread the written file, detect external edits with SHA-256, and retain up to 10 new backups per workbook in `.contami-backups`, alongside retained legacy copies. Year rollover uses vacant names and activates the new workbook after verifying the Excel file and any Numbers copy. Retired vehicle records and available dated history of retained investments remain available, without re-posting previous-year expenditure or cash flows. / Le auto dismesse e le informazioni puntuali disponibili sugli investimenti conservati restano nello storico, senza riaddebitare i movimenti precedenti.

ContaMì non richiede account, cloud, telemetria o rete durante l'uso normale. Workbook e PDF non sono cifrati dall'app: proteggili con i permessi del dispositivo, FileVault/BitLocker e backup appropriati. Le preferenze per lingua, tema, formato e percorso del workbook sono in **Impostazioni**; i dettagli dei controlli e dei limiti sono nel [modello di sicurezza](SECURITY_MODEL.md).

ContaMì needs no account, cloud, telemetry, or network during normal use. Workbooks and PDFs are not encrypted by the app: protect them with device permissions, FileVault/BitLocker, and suitable backups. Language, theme, format, and workbook path are managed under **Settings**; the [security model](SECURITY_MODEL.md) covers controls and limits.

## Sviluppo locale / Local development

Richiede Node.js 24 LTS **>=24.15.0**, npm e Git. Requires Node.js 24 LTS **>=24.15.0**, npm, and Git.

La sorgente `1.27.1` corregge le vulnerabilità delle dipendenze e conserva le funzioni introdotte in `1.27.0`: ricorrenze condivise e creazione di un piano dai moduli Transazione e Spesa condivisa, anche in modifica. La prima spesa viene riutilizzata, le scadenze future restano pianificate e i saldi condivisi includono soltanto spese confermate. Le scadenze condivise future compaiono nella lista come Previste, il Totale filtrato ne indica la parte pianificata e Ricorrenze offre Azzera filtri. Schema v16 con migrazione conservativa e backup. / Source `1.27.1` fixes dependency vulnerabilities and retains the features introduced in `1.27.0`: shared recurring plans and plan creation from Transaction and Shared expense forms, including edits. The first expense is reused, future occurrences remain planned, and shared balances include confirmed expenses only. Future shared occurrences appear as Planned, Filtered total identifies their planned portion, and Recurring offers Reset filters. Schema v16 uses conservative migration and backups.

```bash
npm ci
npm run dev
```

Verifiche locali / Local checks:

```bash
npm run preflight
npm run test:e2e
npm run audit:ci
```

Nel sorgente `1.27.1`, M45 porta **l’audit completo a zero vulnerabilità note**, comprese le dipendenze di sviluppo, e rimuove eccezioni e scadenza temporanea. CI e packaging eseguono `npm audit --include=dev` senza soglie ridotte. Lo schema workbook resta v16; la pubblicazione della patch richiede il controllo del commit e i gate dei pacchetti. [Inventario e verifiche](documents/dependency-maintenance.md). / In source `1.27.1`, M45 brings the **full audit to zero known vulnerabilities**, including development dependencies, and removes exceptions and their expiry. CI and packaging run `npm audit --include=dev` without a raised threshold. Workbook schema remains v16; patch publication requires commit review and package gates. See the [inventory and validation](documents/dependency-maintenance.md).

Dal 22/11/2026 il gate `npm run audit:ci` esegue e mostra l’audit completo senza eccezioni. GitHub ha ritirato `GHSA-fc5q-39xc-vjpf` il 18/11/2026 alle 15:38 UTC come «not a security issue» e l’audit, comprese le dipendenze di sviluppo, è di nuovo a zero. Qualsiasi advisory, report incoerente o errore del registry blocca il gate. / Since 22 November 2026, `npm run audit:ci` runs and displays the complete audit with no exceptions. GitHub withdrew `GHSA-fc5q-39xc-vjpf` on 18 November 2026 at 15:38 UTC as “not a security issue”, and the audit, including development dependencies, is at zero again. Any advisory, inconsistent report or registry error blocks the gate. [Policy corrente / Current policy](documents/dependency-maintenance.md).

Build e pacchetti / Build and packages:

```bash
npm run build
npm run dist:mac  # su macOS / on macOS
npm run dist:win  # su Windows / on Windows
```

Il collaudo browser richiede prima `npm run test:e2e:install`; le istruzioni per packaging, smoke e landing sono nel [manuale](ISTRUZIONI.md), nel [piano](PLAN.md) e nella [mappa del repository](MAP.md). Le build e i dati locali generati, inclusi `sources/`, workbook e backup, non devono entrare in commit o artifact.

Browser checks first need `npm run test:e2e:install`. Packaging, smoke, and landing instructions are in the [English manual](INSTRUCTIONS.md), [plan](PLAN.md), and [repository map](MAP.md). Generated local output and data, including `sources/`, workbooks, and backups, must stay out of commits and artifacts.

La versione **1.27.2** integra le PR Dependabot #136–#140: Electron 45.1.0, strumenti di sviluppo aggiornati e Vitest/coverage allineati a 5.0.5. Conserva le correzioni audit di C45 e lo schema v16; i pacchetti distribuiti restano indicati in Releases. / Version **1.27.2** integrates Dependabot PRs #136–#140: Electron 45.1.0, updated development tools and Vitest/coverage aligned at 5.0.5. C45 audit fixes and schema v16 are preserved; Releases lists the distributed packages.

La versione **1.27.3** raccoglie gli aggiornamenti già presenti su main dopo il tag `v1.27.2`: Electron 45.2.3 (#142), Lucide 1.68.0 (#144), ESLint 10.14.0 e globals 17.14.0 (#141), Vitest 5.1.0 (#145) e il range `@vitest/coverage-v8` `^5.1.0` allineato al pacchetto già risolto (#146). Schema v16, flussi e capacità dell'app restano invariati. È pubblicata come `v1.27.3`. / Version **1.27.3** collects the updates already on main after tag `v1.27.2`: Electron 45.2.3 (#142), Lucide 1.68.0 (#144), ESLint 10.14.0 and globals 17.14.0 (#141), Vitest 5.1.0 (#145), and the `@vitest/coverage-v8` range `^5.1.0` aligned with the package already resolved (#146). Schema v16, workflows, and app capabilities stay unchanged. It is published as `v1.27.3`.

La versione **1.27.4** aggiorna Lucide a 1.77.0, Playwright e `@playwright/test` a 1.65.1, `@testing-library/user-event` a 14.6.13 e concurrently a 10.0.7, e fissa `softprops/action-gh-release` al commit della v3.0.4. Electron resta 45.2.3. Schema v16 e i flussi restano invariati. È pubblicata come `v1.27.4`. / Version **1.27.4** updates Lucide to 1.77.0, Playwright and `@playwright/test` to 1.65.1, `@testing-library/user-event` to 14.6.13, and concurrently to 10.0.7, and pins `softprops/action-gh-release` in the release workflow to the v3.0.4 commit. Electron stays 45.2.3. Schema v16 and the application flows stay unchanged. It is published as `v1.27.4`.

La versione **1.27.5** aggiorna il runtime a Electron 45.4.1, fissato senza intervallo, al posto della 45.3.0 proposta dalla PR #153. Non unisce il branch del bot. `electron-builder`, `@electron/get`, `@electron/asar` e `@electron/universal` restano invariati. Schema v16 e i flussi restano invariati. È pubblicata come `v1.27.5`. / Version **1.27.5** updates the runtime to Electron 45.4.1, pinned with no range, instead of the 45.3.0 proposed by PR #153. It does not merge the bot branch. `electron-builder`, `@electron/get`, `@electron/asar`, and `@electron/universal` stay unchanged. Schema v16 and the application flows stay unchanged. It is published as `v1.27.5`.

La versione **1.27.6**, [pubblicata il 24/11/2026](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.6), raccoglie gli aggiornamenti già integrati nelle PR #163 e #165: dipendenze incluse nel pacchetto (minimatch 11.0.8 e `@isaacs/nonrecursive-glob-match` 1.1.0) e strumenti di build, test e controllo del codice. Electron resta 45.4.1 e lo schema v16. CI e packaging macOS/Windows sono verdi; i sei pacchetti pubblicati sono stati scaricati e verificati contro [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.27.6/SHA256SUMS.txt) e i digest GitHub. [Inventario e verifiche](documents/dependency-maintenance.md#patch-1276--release-cumulativa-di-manutenzione--cumulative-maintenance-release). / Version **1.27.6**, [published on 24 November 2026](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.6), collects the updates already integrated in PRs #163 and #165: packaged dependencies (minimatch 11.0.8 and `@isaacs/nonrecursive-glob-match` 1.1.0), plus build, test, and lint tools. Electron stays 45.4.1 and schema stays v16. macOS/Windows CI and packaging passed; all six published packages were downloaded and checked against SHA256SUMS.txt and GitHub digests. See the [inventory and validation](documents/dependency-maintenance.md#patch-1276--release-cumulativa-di-manutenzione--cumulative-maintenance-release).

La versione **1.27.7** integra Lucide 1.79.0 e corregge le vulnerabilità nelle dipendenze `glob`, `cross-spawn` e `tar`. Conserva lo schema workbook v16. / Version **1.27.7** integrates Lucide 1.79.0 and fixes vulnerabilities in `glob`, `cross-spawn`, and `tar`. It retains workbook schema v16. [Inventario e verifiche / Inventory and validation](documents/dependency-maintenance.md#patch-1277--dependabot-e-audit-npm).

## Documentazione / Documentation

- [Avvio rapido desktop / Desktop quick start](QUICK-START_Desktop.md)
- [Manuale utente italiano](ISTRUZIONI.md) · [English user manual](INSTRUCTIONS.md)
- [Modello di sicurezza / Security model](SECURITY_MODEL.md)
- [Mappa del repository / Repository map](MAP.md)
- [Piano delle milestone / Milestone plan](PLAN.md)
- [Regole operative / Contributor guidance](AGENTS.md)
- [Specifiche dei template / Import template specification](documents/import-template-spec.md)
- [Formule dei rendimenti / Return formulas](documents/return-formulas.md)

Se apri una issue, usa dati sintetici e non allegare workbook, PDF o backup personali. / For issues, use synthetic data and do not attach personal workbooks, PDFs, or backups.

## Licenza / License

Copyright 2026 ContaMì contributors. Distribuito secondo / Distributed under the [Apache License 2.0](LICENSE).

La configurazione npm del repository impacchetta la sola dipendenza locale di build `vendor/temp` per mantenerla inclusa nell’audit con nome e versione originali. Provenienza, licenza e adattamento minimo sono documentati nel [modello di sicurezza](SECURITY_MODEL.md) e nel [README del componente](vendor/temp/README.md). / Repository npm configuration packs the local build-only `vendor/temp` dependency so audit still sees its original name/version. Provenance, license and the minimal adaptation are documented in the [security model](SECURITY_MODEL.md) and [component README](vendor/temp/README.md).
