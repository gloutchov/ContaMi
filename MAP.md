# ContaMì — Mappa del repository / Repository map

## Mappa ASCII / ASCII map

```text
ContaMì/
├── .github/
│   ├── dependabot.yml                 # npm e GitHub Actions, cadenza mensile / monthly npm and GitHub Actions
│   └── workflows/
│       ├── ci.yml                     # qualità macOS + Windows e audit completo senza eccezioni
│       └── release.yml                # audit, pacchetti, smoke, checksum e release
├── .npmrc                              # impacchetta i file: locali per includerli nell’audit npm
├── assets/
│   ├── icon.ico                       # icona Windows / Windows icon
│   ├── icon.png                       # icona RGBA canonica per macOS, UI e landing
│   └── logo.png                       # logo GitHub e riferimento visivo / brand logo
├── docs/
│   ├── assets/                        # icona, screenshot sintetici IT/EN e demo MP4 IT/EN
│   ├── app.js                         # dizionari landing IT/EN, lingua, link manuale e media tema/lingua
│   ├── CNAME                          # dominio pubblico personalizzato contami.glaucosilvestri.it
│   ├── index.html                     # landing: Novità, panoramica, funzionalità con report e configurazione, URL canonico e CSP
│   ├── styles.css                     # layout editoriale e Novità responsive, chiaro/scuro e reduced motion
│   └── .nojekyll                      # pubblicazione statica GitHub Pages da main + /docs
├── documents/
│   ├── dependency-maintenance.md     # policy audit, inventario dipendenze e verifiche delle patch / audit policy, dependency inventory and patch checks
│   ├── import-template-spec.md        # contratti versionati degli otto template Excel
│   ├── import-guide.md                # compilazione, anteprima, errori e recupero IT/EN
│   ├── return-formulas.md             # formule, copertura e limiti dei rendimenti IT/EN
│   ├── reference-analysis.md          # analisi priva di PII del Numbers sorgente
│   └── landing-maintenance.md         # manutenzione e rigenerazione sicura dei media
├── scripts/
│   ├── audit-dependencies.mjs         # audit completo e report visibile, con errore bloccante
│   ├── audit-policy.mjs               # audit completo senza eccezioni: ogni advisory blocca
│   ├── dependency-audit-policy.json   # schemaVersion 1, nessuna eccezione temporanea
│   ├── build-electron.mjs             # build separata main + preload
│   ├── check-node-baseline.mjs         # coerenza baseline Node, dipendenze, CI e documentazione
│   ├── validate-renderer-csp.mjs       # CSP prod, assenza style inline e verifica app.asar
│   ├── serve-landing.mjs                # preview HTTP locale limitata alla sola landing
│   ├── validate-landing.mjs             # i18n, asset, CSP, percorsi Pages e budget media
│   ├── after-pack.mjs                  # chiude eccezioni di rete nel bundle macOS
│   ├── check-required-docs.mjs         # controllo documenti e file privati
│   ├── generate-demo-workbook.ts       # workbook sintetico per QA, mai dati reali
│   ├── inspect-packaged.mjs             # ispezione app.asar, contenuti privati e versione minima macOS
│   ├── numbers-mirror.applescript      # import xlsx in Numbers su macOS
│   ├── smoke-packaged.mjs              # avvio controllato del pacchetto unpacked macOS/Windows
│   └── smoke-installed.mjs             # installazione, avvio e rimozione DMG/NSIS in area temporanea
├── sources/                            # input privati locali, esclusi da Git/build
├── src/
│   ├── config/
│   │   ├── appConfig.ts                # limiti e parametri applicativi centrali
│   │   └── rendererCsp.ts              # direttive CSP separate sviluppo/produzione
│   ├── domain/
│   │   ├── accounts.ts                # saldi di conti/Casse, compatibilità metodi e trasferimenti interni
│   │   ├── catalogDefaults.ts          # tipi investimento e tasse iniziali / default investment and tax types
│   │   ├── catalogUsage.ts             # conteggio riferimenti per cataloghi / catalog usage counts
│   │   ├── annualHistory.ts            # consuntivi annuali dettagliati, senza anni fittizi per i mezzi dismessi
│   │   ├── assetReturns.ts              # Modified Dietz, rendimento locativo, copertura e portafogli aggregati puri
│   │   ├── assetReport.ts               # calcoli condivisi dei report investimenti e pensioni
│   │   ├── commands.ts                 # comandi validati, inclusi bundle atomici per condivisione, ISIN e quote
│   │   ├── finance.ts                  # aggregazioni, KPI incluso patrimonio senza immobili, saldi Conto/Cassa e comandi
│   │   ├── investmentUnitOpening.ts     # inferenza prudente della base quote dal primo acquisto
│   │   ├── investments.ts              # classificazione, correzioni, risultati complessivi e quote datate
│   │   ├── investmentHistory.ts         # serie storiche condivise tra UI e report PDF
│   │   ├── investmentReport.ts          # ingresso dei report non pensionistici
│   │   ├── pensionReport.ts             # ingresso dei report pensionistici
│   │   ├── isin.ts                     # normalizzazione e validazione locale ISO 6166 con cifra di controllo
│   │   ├── investmentTransactionSync.ts # coppie movimento/Transazione e riconciliazione idempotente
│   │   ├── importTemplates.ts           # contratti versionati e liste chiuse dei template di importazione
│   │   ├── imports.ts                   # strategie, anteprima e piano import tipizzati
│   │   ├── linkedRecords.ts            # sincronizzazione bidirezionale, divisione condivisa e ciclo di vita delle rate
│   │   ├── operationalDataRepair.ts     # riparazione conservativa conti mancanti e piani rateali conclusi
│   │   ├── propertyMetrics.ts          # classificazione utenze/condominio per immobili
│   │   ├── propertyReport.ts           # aggregazioni mensili/annuali, previsioni e quote dei report immobili
│   │   ├── propertyWater.ts            # consumi progressivi, copertura e statistiche acqua condominiale
│   │   ├── propertyHeating.ts          # letture per residenza e totali annuali / annual heating totals
│   │   ├── propertyReadingPeriods.ts   # controllo sovrapposizioni di acqua e riscaldamento / utility period overlap
│   │   ├── rent.ts                     # stato rate affitto da competenza e incasso effettivo
│   │   ├── recurringExpenses.ts        # creazione atomica dei piani da spese e collegamenti espliciti
│   │   ├── sharedExpenses.ts           # classificazione previsto/confermato e riepiloghi condivisi al centesimo
│   │   ├── recurringInstallments.ts    # conteggio rate sull’intero piano, termine e conferme, senza generare movimenti
│   │   ├── recurringRates.ts           # tariffa per decorrenza, anteprima e protezione dello storico
│   │   ├── vehicleCosts.ts             # costo d’uso/complessivo puro, acquisto pagato e copertura
│   │   ├── vehicleEntries.ts           # conferma delle registrazioni, lettura precedente, percorrenza e litri suggeriti
│   │   ├── vehicleInstallments.ts      # unicità, ciclo di vita e protezione dello storico dei finanziamenti auto
│   │   ├── migrations.ts               # migrazione workbook v1–v18 → v19, inclusi dettagli storici investimenti
│   │   ├── models.ts                   # schema Zod v19 e modello finanziario, storici investimenti separati
│   │   ├── uuidRepair.ts               # unicità UUID e riallineamento conservativo dei collegamenti
│   │   ├── yearBoundary.ts             # perimetro data di addebito e mesi visibili
│   │   ├── futurePostings.ts            # movimenti futuri e riferimenti da mantenere
│   │   └── rollover.ts                 # passaggio d’anno, saldi al 31/12, movimenti futuri, rate e affitti
│   ├── infrastructure/
│   │   ├── pdf/
│   │   │   ├── PropertyReportDocument.ts # documento HTML/CSS per report immobili
│   │   │   ├── AssetReportDocument.ts   # impaginazione e grafici SVG condivisi
│   │   │   ├── InvestmentReportDocument.ts # etichette del report investimenti
│   │   │   └── PensionReportDocument.ts # etichette e flussi per comparto del report pensione
│   │   ├── settings/
│   │   │   └── SettingsService.ts      # preferenze locali atomiche, aggiornamenti in sequenza
│   │   └── spreadsheet/
│   │       ├── ExcelImportTemplateGenerator.ts # template xlsx passivi, validati e riletti
│   │       ├── ExcelImportTemplateParser.ts # parser, riferimenti e piani per gli otto template
│   │       ├── ExcelWorkbookRepository.ts # lettura/scrittura, commit protetto, backup e verifica xlsx
│   │       ├── NumbersMirrorService.ts # adattatore nativo macOS isolato
│   │       ├── WorkbookBackups.ts     # verifica e rotazione per workbook, copie legacy intatte
│   │       ├── WorkbookLockManager.ts # lock cooperativo limitato, lease e recupero esplicito
│   │       ├── WorkbookRevisionGuard.ts # revisioni SHA-256 e conflitti con modifiche esterne
│   │       ├── XlsxZipPreflight.ts      # parser preventivo ZIP a lettura limitata e policy condivise
│   │       ├── XlsxWorkbookPreflight.ts # limiti e contenuto ammesso del workbook autorevole
│   │       ├── XlsxImportPreflight.ts   # policy ZIP più stretta per i template compilati
│   │       └── workbookSchema.ts       # fogli, colonne/schema, Investment Detail History separato da Investment History
│   ├── main/
│   │   ├── index.ts                    # processo privilegiato Electron e hardening
│   │   ├── ipc/registerIpc.ts          # allowlist IPC e validazione confini
│   │   └── services/
│   │       ├── FinanceFileService.ts    # casi d’uso file, save e rollover
│   │       ├── commitYearRollover.ts    # verifica e creazione esclusiva, attivazione dopo controllo
│   │       ├── ImportDataService.ts      # dialogo, anteprima opaca, conferma e scadenza
│   │       ├── ImportTemplateService.ts # dialogo nativo e generazione template isolata
│   │       ├── PropertyReportService.ts # proiezione e stampa/PDF degli immobili
│   │       ├── InvestmentReportService.ts # proiezione e stampa/PDF degli investimenti
│   │       ├── PensionReportService.ts # proiezione e stampa/PDF delle pensioni
│   │       └── LocalPdfReport.ts         # finestra isolata, dialogo, stampa e salvataggio PDF condivisi
│   ├── preload/
│   │   └── index.ts                    # bridge minimo e congelato verso la UI
│   ├── renderer/
│   │   ├── components/                 # shell, KPI, modali, dettagli, grafici storici e stati vuoti
│   │   │   ├── PropertyHeatingHistory.tsx # periodi, rilevazioni e quote / heating readings history
│   │   │   ├── OperationFeedbackContext.ts # stato operazioni ed errori sanitizzati nelle modali
│   │   │   ├── EntryFilters.tsx        # filtri condivisi descrizione/mese con reset accessibile
│   │   │   ├── HistoryChart.tsx        # grafici SVG responsive, gap configurabili, media e tooltip sopra/overlay, senza style
│   │   │   ├── RentalCashFlowBars.tsx  # colonne locazioni affiancate, scala comune, colori uscite relativi, non applicati alle entrate
│   │   │   ├── ReturnChart.tsx         # rendimenti mensili/annuali, linea continua, media e dettaglio componenti
│   │   │   ├── AnnualReturnComparisonChart.tsx # confronto annuale multi-serie per tipologia
│   │   │   ├── ImportPreviewDialog.tsx # riepilogo, diagnostica e conferma accessibile
│   │   │   ├── IsinField.tsx            # textbox ISIN bilingue con errore accessibile e normalizzazione
│   │   │   ├── InvestmentMovementSummary.tsx # quattro KPI/fatti e freccia di tendenza riusati da investimenti e pensioni
│   │   │   ├── AssetReportDialog.tsx   # scelta periodo e stampa/PDF condivisa
│   │   │   ├── InvestmentReportDialog.tsx # ingresso UI del report investimenti
│   │   │   ├── PensionReportDialog.tsx # ingresso UI del report pensione
│   │   │   ├── InvestmentUnitChart.tsx # andamento separato delle quote per posizione
│   │   │   ├── PaymentAccountField.tsx # selezione coerente di conto o Cassa per metodo
│   │   │   ├── PropertyReportDialog.tsx # periodo e nomi effimeri dei proprietari, stampa/salvataggio
│   │   │   ├── RecurringRateChangesEditor.tsx # cronologia, anteprima e conferma tariffa
│   │   │   └── TrendBars.tsx           # barre SVG comparative rettangolari verde/arancione/rosse per costi e consumi, compatibili con CSP rigorosa
│   │   ├── forms/                      # moduli di inserimento per ogni dominio
│   │   │   ├── AccountForm.tsx     # conti ordinari e Casse con alimentazione predefinita
│   │   │   ├── InvestmentForms.tsx  # investimenti non pensionistici e movimenti
│   │   │   ├── InvestmentCorrectionForm.tsx # correzioni senza Transazione per posizioni e comparti
│   │   │   ├── PensionForms.tsx     # pensioni-raccoglitore e comparti associati
│   │   │   ├── PropertyForms.tsx   # immobili e registrazioni generiche, incluse spese condivise automatiche
│   │   │   ├── PropertyExpenseForms.tsx # utenze/tasse, consumi e quote condivise
│   │   │   ├── PropertyWaterReadingForm.tsx # letture acqua statistiche senza movimenti finanziari
│   │   │   ├── PropertyHeatingReadingForm.tsx # consuntivo, lettura e riparto / heating reading form
│   │   │   ├── RecurringForm.tsx        # ricorrenze, condivisione e proporzione delle quote
│   │   │   ├── TransactionForm.tsx      # transazione, condivisione e creazione/collegamento ricorrenza
│   │   │   ├── SharedExpenseForm.tsx    # quote personalizzate e creazione/collegamento ricorrenza
│   │   │   ├── ExpenseRecurrenceFields.tsx # controlli comuni di frequenza, prima scadenza e termine
│   │   │   ├── useExpenseRecurrence.ts # stato delle opzioni di ricorrenza dei moduli spesa
│   │   │   ├── CatalogForms.tsx     # categorie, metodi, tipi investimento e tasse configurabili
│   │   │   └── VehicleForms.tsx     # anagrafica automobile e costi/consumi
│   │   ├── i18n/                       # dizionari IT/EN e provider lingua
│   │   ├── services/api.ts             # bridge reale + demo locale di sviluppo
│   │   ├── theme/ThemeProvider.tsx     # tema sistema/chiaro/scuro reattivo
│   │   ├── utils/                      # formati, liste as-of-today, indicatori e serie storiche
│   │   │   ├── detailFilters.ts        # logica pura condivisa per descrizione, mese e opzioni annuali
│   │   │   ├── investmentHistory.ts    # tutte le osservazioni di investito/controvalore, inclusi i raccoglitori pensione
│   │   │   ├── investmentReturnPresentation.ts # scelta mensile/annuale delle card per anno di apertura
│   │   │   ├── overviewTransactions.ts # recenti confermati / confirmed recent records
│   │   │   ├── comparisonCharts.ts     # colori relativi condivisi per grafici di costi/consumi
│   │   │   ├── propertyHistory.ts      # serie, mesi e filtri delle registrazioni immobiliari
│   │   │   ├── propertyIndicators.ts   # indicatori residenza / residence indicators
│   │   │   └── vehicleHistory.ts       # serie annuali, vita intera, costi non dettagliati e confronto costo d’uso/km
│   │   ├── views/                      # dashboard e liste tematiche lazy-loaded
│   │   │   ├── OverviewView.tsx     # patrimonio totale/al netto immobili, liquidità e saldo Casse
│   │   │   ├── TransactionsView.tsx # saldi filtrati puri e riepiloghi ad oggi separati tra conti e Casse
│   │   │   ├── InvestmentsView.tsx  # portafoglio, quote, rendimenti e visibilità degli investimenti chiusi
│   │   │   ├── PensionsView.tsx     # fondi, dettagli, report e visibilità dei comparti chiusi
│   │   │   └── VehiclesView.tsx     # dashboard automobili, confronto e registrazioni
│   │   ├── App.tsx                     # orchestrazione UI e stato applicativo
│   │   ├── main.tsx                    # entry point React
│   │   ├── linked-workflows.css        # filtri, badge, dettagli e stampa
│   │   └── styles.css                  # design system ContaMì responsive
│   ├── shared/
│   │   ├── contracts.ts                # contratti tipizzati main/preload/renderer
│   │   ├── ipc.ts                      # nomi canali IPC consentiti
│   │   ├── ipcValidation.ts            # tuple e limiti degli argomenti IPC
│   │   ├── investmentReportContracts.ts # richiesta stretta e testi report IT/EN
│   │   ├── pensionReportContracts.ts # richiesta stretta e testi pensione IT/EN
│   │   └── propertyReportContracts.ts  # richiesta/report result validati e testi documento IT/EN
│   └── test/setup.ts                   # ambiente comune Vitest
├── vendor/
│   └── temp/                           # adattamento locale build-only, nome/versione upstream conservati
│       ├── lib/temp.js                 # cleanup letterale fs.rm/fs.rmSync sui percorsi tracciati
│       ├── package.json                # dipendenza locale impacchettata da npm, baseline Node 24
│       ├── UPSTREAM.json               # provenienza npm, integrità, licenza e modifiche dichiarate
│       ├── LICENSE                     # licenza MIT upstream
│       └── README.md                   # motivazione, limiti e manutenzione IT/EN
├── tests/
│   ├── helpers/
│   │   ├── modernDependencyProbe.mjs   # regressioni advisory in processo con tempo/memoria limitati
│   │   └── syntheticZip.ts             # corpus ZIP sintetico, mai workbook privati
│   ├── e2e/
│   │   ├── fixtures.ts                 # orologio demo deterministico / deterministic demo clock
│   │   ├── accessibility.spec.ts       # IT/EN, chiaro/scuro, focus e layout a 1080 px
│   │   ├── cash-registers.spec.ts      # Casse, trasferimenti, KPI separati e indicatori di perdita
│   │   ├── property-reports.spec.ts    # report immobili IT/EN, chiaro/scuro, periodo e azioni
│   │   ├── closed-positions.spec.ts    # visibilità di investimenti e comparti chiusi, IT/EN e chiaro/scuro
│   │   ├── shared-linked-entries.spec.ts # spese Immobili/Automobile divise a metà e record collegati
│   │   └── vehicle-installments.spec.ts # creazione, modifica e riapertura finanziamento Automobile
│   ├── landing/
│   │   └── landing.spec.ts             # IT/EN, temi, Novità e report, demo video, focus e mobile
│   ├── integration/
│   │   ├── dependencyAuditGate.test.mjs # gate npm reale: pulito, eccezione, nuovi avvisi, runtime, scadenza ed errori
│   │   ├── legacyDependencyCompatibility.test.mjs # API archive, ExcelJS streaming, Universal e cleanup temp
│   │   ├── modernDependencyCompatibility.test.mjs # filtri moderni, ASAR, ESLint, project service e advisory
│   │   ├── sandboxedPreloadCompatibility.test.mjs # preload compilato senza shim Node rimossi da Electron 45
│   │   ├── finance-file-service.test.ts # recupero avvio e copia report con revisione verificata
│   │   ├── import-template-generator.test.ts # struttura, liste e limite dei template
│   │   ├── import-template-parser.test.ts # otto import v3, compatibilità v1/v2, ISIN, sicurezza e duplicati
│   │   ├── import-data-service.test.ts # anteprima/annullamento/conferma senza percorsi
│   │   ├── import-template-service.test.ts # dialogo e mancata esposizione del percorso
│   │   ├── property-report-service.test.ts # dialogo, stampa/PDF, verifica e percorso redatto
│   │   ├── investment-report-service.test.ts # generazione, stampa, annullamento e rollback PDF
│   │   ├── pension-report-service.test.ts # PDF pensione, stampa, annullamento e rollback
│   │   ├── revision-guard.test.ts      # hash e blocco modifiche concorrenti
│   │   ├── settings.test.ts            # preferenze validate e atomiche
│   │   ├── workbook-preflight.test.ts  # rifiuto prima di ExcelJS e compatibilità v1/v2
│   │   ├── workbook-lock.test.ts       # lock attivo/scaduto e recupero dopo crash
│   │   ├── workbook-save-integrity.test.ts # writer sovrapposti, gara pre-rename e rotazione isolata
│   │   ├── year-rollover.test.ts      # fixture 2026→2027, collisioni, hash, saldi e ripetizione dopo errore
│   │   ├── recurringExpensesWorkbook.test.ts # round-trip v16 e migrazione v15 con backup e quote conservate
│   │   └── workbook.test.ts            # round-trip e schema leggibile
│   └── unit/
│       ├── dependencyAuditPolicy.test.mjs # perimetro, provenienza, cicli, report malformati e scadenza
│       ├── accounts.test.ts             # saldi Casse, trasferimenti interni e vincoli metodo
│       ├── finance.test.ts              # comandi e KPI finanziari
│       ├── detailFilters.test.tsx       # combinazione/reset dei filtri condivisi IT/EN
│       ├── dialogAccessibility.test.tsx # focus trap, ripristino focus e nomi accessibili
│       ├── ipcValidation.test.ts         # payload e arità dei canali privilegiati
│       ├── performance.test.ts           # budget dashboard su dataset sintetico ampio
│       ├── propertyReport.test.ts         # periodi, quote, previsioni, limiti, HTML ed escaping
│       ├── propertyHeating.test.ts        # validazione, contabilità, rollover e PDF del riscaldamento
│       ├── investmentReport.test.ts       # capitale, valute, storico, HTML ed escaping
│       ├── investmentReportDialog.test.tsx # dialogo e azioni IT/EN
│       ├── pensionReport.test.ts          # comparti, aggregati, rollover, valute e HTML
│       ├── pensionReportDialog.test.tsx   # dialogo pensione IT/EN e annullamento
│       ├── propertyReportDialog.test.tsx  # dialogo bilingue, azioni e stati disabilitati
│       ├── annualHistory.test.ts        # aggregati utenze e automobili
│       ├── assetReturns.test.ts         # formule, copertura, flussi, aggregati, valute e affitti sintetici
│       ├── returnCharts.test.tsx        # periodo card, confronto multi-serie e tooltip accessibile
│       ├── catalogUsage.test.ts         # conteggi uso categorie/metodi e protezione riferimenti
│       ├── historyViews.test.ts          # filtri immobili, serie investimenti e totali vetture
│       ├── strictCsp.test.tsx            # policy prod/dev, scanner e grafici SVG dinamici
│       ├── investments.test.ts          # separazione pensioni, aggregati e vincoli raccoglitore
│       ├── isin.test.ts                 # formato/check digit, atomicità, duplicati e rollover ISIN
│       ├── investmentTransactionSync.test.ts # sincronizzazione, riparazione e casi ambigui
│       ├── importTemplates.test.ts       # contratti e chiavi gerarchiche degli otto template
│       ├── import-preview-dialog.test.tsx # riepilogo IT/EN e conferma accessibile
│       ├── taxTypes.test.ts              # CRUD, archiviazione e vincoli del catalogo tasse
│       ├── linkedRecords.test.ts         # collegamenti, limiti e chiusura delle ricorrenze
│       ├── migrations.test.ts            # compatibilità schema v1–v13 → v14 e idempotenza
│       ├── investmentUnitChart.test.tsx   # grafico quote e messaggio saldo sconosciuto IT/EN
│       ├── investmentUnits.test.ts       # quote datate, movimenti, rollover e confini monetari
│       ├── sharedExpenseViews.test.tsx   # visibilità delle scadenze future, KPI, conferma e reset Ricorrenze IT/EN
│       ├── recurringExpenses.test.ts     # quote, creazione/collegamento, scadenze, tariffa e rollover
│       ├── expenseRecurrenceForms.test.tsx # sei moduli di creazione/modifica ricorrenza e condivisione IT/EN
│       ├── recurringInstallments.test.tsx # rate oltre anno, fine mese/bisestili, limiti, conferme e UI IT/EN
│       ├── recurringRates.test.ts        # decorrenze, storico, collegamenti e rollover tariffario
│       ├── vehicleEntries.test.ts         # contachilometri precedente, distanza e litri calcolati
│       ├── vehicleInstallments.test.ts   # comando atomico, unicità, classificazione e ciclo di vita rate auto
│       ├── xlsxZipPreflight.test.ts      # limiti, mutazioni seeded e casi ZIP ostili
│       ├── overviewTransactions.test.ts  # liste recenti alla data odierna / as-of-today lists
│       ├── propertyIndicators.test.ts    # indicatori residenza bilingui / bilingual residence indicators
│       ├── uuidRepair.test.ts             # collisioni UUID e collegamenti conservati
│       ├── yearBoundary.test.ts         # date di addebito future, saldi e collegamenti
│       ├── yearBoundaryView.test.tsx    # gennaio successivo, KPI e filtro IT/EN
│       └── rollover.test.ts             # nuovo anno, riconciliazione e rate a cavallo d’anno
├── AGENTS.md                            # regole per agenti e maintainer
├── .node-version                        # baseline Node.js unica per locale e GitHub Actions
├── INSTRUCTIONS.md                     # manuale utente inglese
├── ISTRUZIONI.md                       # manuale utente italiano
├── LICENSE                              # Apache License 2.0
├── MAP.md                               # questo documento / this document
├── PLAN.md                              # milestone, branch e criteri
├── QUICK-START_Desktop.md               # avvio rapido bilingue, inclusi stampa e PDF
├── README.md                            # pagina GitHub bilingue, funzioni, screenshot e link
├── SECURITY_MODEL.md                    # controlli, minacce e limiti bilingui
├── design-qa.md                         # confronto visuale e collaudo responsive della landing
├── STARTUP_PREFERENCES.md               # preferenze progettuali del proprietario
├── index.html                           # host renderer e CSP
├── package.json / package-lock.json     # comandi, dipendenze e packaging
├── eslint.config.js                     # qualità TypeScript/React
├── playwright.config.ts                 # browser QA riproducibile a 1080 px, timezone Europe/Rome
├── playwright.landing.config.ts         # QA landing su server statico senza live reload
├── tsconfig.json                        # compilazione, tipi e import TypeScript espliciti nella configurazione
├── vite.config.ts                       # build renderer, CSP e caricamento Vite nativo compatibile
└── vitest.config.ts                     # test unitari e integrazione

Generati, non versionati / Generated, not versioned:
├── node_modules/                        # dipendenze locali
├── dist/                                # renderer di produzione
├── dist-electron/                       # main e preload compilati
├── release/                             # DMG/ZIP/NSIS e metadata
├── coverage/                            # copertura test
├── outputs/                             # workbook personali/locali, esclusi da Git
├── output/playwright/                   # screenshot QA locali / local UI QA screenshots
├── tmp/                                 # lavorazioni temporanee locali
└── .playwright-cli/                     # snapshot del collaudo UI locale
```

Le GIF originali sotto `docs/assets/` sono sorgenti locali ignorate da Git; il sito pubblica le sole copie MP4 ottimizzate e i poster PNG già ispezionati. Il README usa uno screenshot della panoramica con dati sintetici. La landing pubblica è disponibile su [contami.glaucosilvestri.it](https://contami.glaucosilvestri.it/), usa esclusivamente percorsi relativi, viene distribuita da GitHub Pages tramite `main` + `/docs` con il dominio personalizzato definito in `docs/CNAME` e non entra in `app.asar` o negli artifact Electron. I documenti tecnici e di manutenzione restano separati sotto `documents/` e non fanno parte del sito pubblico.

## Dipendenze tra livelli / Layer direction

```text
Renderer UI ──typed bridge──> Preload ──validated IPC──> Main service
     │                                                    │
     └── shared contracts <── Domain rules ───────────────┤
                                                          ├── Settings
                                                          └── Spreadsheet adapters
                                                               ├── canonical .xlsx v16 + migrations
                                                               └── optional .numbers mirror
```

Il renderer non importa moduli Node/Electron privilegiati. Il dominio non dipende dalla UI. `FinanceFileService` coordina dialoghi, dominio e persistenza; i servizi report generano PDF locali in sola lettura tramite `LocalPdfReport`, mentre i dettagli Excel/Numbers restano negli adapter.

The renderer imports no privileged Node/Electron modules. Domain code is UI-independent. `FinanceFileService` coordinates dialogs, domain rules, and persistence; report services generate local read-only PDFs through `LocalPdfReport`, while Excel/Numbers details remain inside adapters.

## File da non modificare o pubblicare / Files not to edit or publish

- `sources/` e ogni `.numbers`/`.xlsx` locale possono contenere dati finanziari reali e sono esclusi da Git e packaging.
- `_Meta` dentro un workbook è gestito dall’app; non rinominare fogli o colonne.
- `outputs/` e `tmp/` contengono risultati locali o temporanei e non vanno pubblicati.
- `dist/`, `dist-electron/`, `release/` e `node_modules/` sono rigenerabili.
- `.contami-backups` è una cartella dell’utente accanto al workbook, non parte del repository.

- `sources/` and local `.numbers`/`.xlsx` files may contain real financial data and are excluded from Git and packages.
- Workbook `_Meta`, sheet names, and columns are app-managed.
- `outputs/` and `tmp/` contain local or temporary artifacts and must not be published.
- Build/dependency folders are reproducible generated output.
- `.contami-backups` belongs beside the user workbook, not in this repository.

`tests/unit/modalSaveFeedback.test.tsx`: errori visibili nel modulo in IT/EN, conservazione input e blocco di submit duplicati. / Visible form errors in IT/EN, preserved input and blocked duplicate submissions.

`tests/unit/vehicleCosts.test.ts`: acquisto unico, finanziamento/anticipo, assenza duplicazioni, dati incompleti/incoerenti, zero km e rollover. / Acquisition, financing, double counting, coverage, zero distance and rollover.
