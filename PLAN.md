# ContaMì — Piano di sviluppo / Development plan

Questo documento governa lo sviluppo di ContaMì. Va aggiornato alla chiusura di ogni milestone. Il progetto procede in autonomia tra le milestone. Prima di ogni chiusura il progettista conferma se la modifica richiede una release (HOME 117). Restano richieste conferme per operazioni che richiedono credenziali, autorizzazioni del sistema operativo o altre azioni sensibili non già autorizzate.

## Visione del prodotto

ContaMì è un’app desktop bilingue (italiano/inglese) per macOS e Windows che rende semplice registrare e comprendere finanze personali complesse mantenendo un foglio di calcolo leggibile e archiviabile come fonte dati durevole. L’interfaccia è organizzata per viste — quadro generale, transazioni, immobili, automobile, investimenti, pensione integrativa, ricorrenze e spese condivise — con dashboard e inserimenti guidati.

## Decisioni architetturali iniziali

- Desktop: Electron, React e TypeScript, con renderer isolato dal sistema operativo.
- Struttura: moduli separati per dominio, casi d’uso, persistenza, adattatori spreadsheet, IPC, configurazione, i18n, tema e UI.
- Fonte dati: workbook progettato per ContaMì, semplice, tabellare, documentato e auditabile.
- Formato Excel: `.xlsx`, supportato su macOS e Windows e apribile anche con Apple Numbers.
- Formato Numbers: sincronizzazione nativa `.numbers` disponibile su macOS tramite un adattatore separato e Numbers installato; un workbook `.xlsx` interoperabile resta sempre disponibile come formato di scambio/recupero. Windows non può creare file `.numbers` nativi.
- Privacy: local-first, senza account, telemetria o servizi remoti nella prima versione.
- Distribuzione: repository GitHub pubblico, licenza Apache-2.0, build non firmate per macOS e Windows finché non saranno fornite credenziali di firma/notarizzazione.
- Versionamento: SemVer; prima release stabile prevista `v1.0.0`.

## Strategia Git e versioni

Le versioni pre-1.0 indicano un **checkpoint di maturità verificato**, non il numero della milestone né la percentuale aritmetica di codice scritto. Una versione viene promossa soltanto dopo la revisione dei criteri di accettazione pertinenti. Nel periodo pre-1.0, le correzioni che non cambiano checkpoint incrementano la patch solo se richiedono una release (HOME 100). La `v1.0.0` resta la prima release stabile installabile e verificata su macOS e Windows.

La milestone M8 è stata aggiunta dopo la prima stesura del piano, ma completa ed estende i flussi applicativi prima dell’hardening finale; per maturità si colloca quindi tra M5 e M6. Il tag `v0.2.0` resta la **preview storica** precedente. La revisione applicativa ha confermato il codice completato fino a M8 come checkpoint funzionale `v0.8.0`; il lavoro successivo riparte dal gate di hardening `v0.9.0`.

**Stato corrente** — Release `v1.30.3` pubblicata il 01/01/2027 sul merge `32875282a4d14aafd014dfecd7f6f42fbfc5b7d7` della [PR #189](https://github.com/gloutchov/ContaMi/pull/189). CI macOS/Windows, packaging e sette allegati con SHA-256 e digest GitHub verificati. Checkpoint `milestone/C54`, schema workbook v18. [Release v1.30.3](https://github.com/gloutchov/ContaMi/releases/tag/v1.30.3) · [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.30.3/SHA256SUMS.txt).

**Current status** — Release `v1.30.3` was published on 1 January 2027 from merge `32875282a4d14aafd014dfecd7f6f42fbfc5b7d7` of [PR #189](https://github.com/gloutchov/ContaMi/pull/189). macOS/Windows CI, packaging and all seven assets were verified against SHA-256 and GitHub digests. Checkpoint `milestone/C54`, workbook schema v18. [Release v1.30.3](https://github.com/gloutchov/ContaMi/releases/tag/v1.30.3) · [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.30.3/SHA256SUMS.txt).

**Decisione operativa del 18/11/2026 — audit, superata il 22/11/2026:** il proprietario ha autorizzato una sola eccezione temporanea per `GHSA-fc5q-39xc-vjpf`, fino al 02/12/2026 ore 00:00 UTC. Il gate continuava a eseguire e mostrare l’audit completo e bloccava tutti gli altri finding, ampliamenti del perimetro, errori e scadenza. La modifica locale era sul branch `patch/1.27.3-picomatch-audit-exception`; versione 1.27.3 e schema v16 invariati, nessuna release applicativa per la sola policy CI. Non introduceva milestone future. Il resoconto di quella autorizzazione resta in [manutenzione dipendenze](documents/dependency-maintenance.md).

**Operational decision on 18 November 2026 — audit, superseded on 22 November 2026:** the owner authorized one temporary exception for `GHSA-fc5q-39xc-vjpf`, until 2 December 2026, 00:00 UTC. The gate still ran and displayed the complete audit and blocked every other finding, scope expansion, error and expiry. The local change was on `patch/1.27.3-picomatch-audit-exception`; version 1.27.3 and schema v16 stayed unchanged, with no application release for the CI policy alone. It introduced no future milestones. That authorization record remains in [dependency maintenance](documents/dependency-maintenance.md).

**Decisione operativa del 22/11/2026 — audit:** GitHub ha ritirato `GHSA-fc5q-39xc-vjpf` il 18/11/2026 alle 15:38 UTC come «not a security issue». L’audit completo, incluse le dipendenze di sviluppo, è di nuovo a zero finding. L’eccezione temporanea è rimossa: `scripts/dependency-audit-policy.json` conserva solo `schemaVersion` 1 e il gate non accetta più alcun advisory. Branch `patch/ci-audit-picomatch`. Versione 1.27.3 e schema v16 invariati; nessuna release e nessun tag. Non è una milestone `M`: lo standard delle patch non richiede una voce `M` né il passaggio a `C`. [PR #158](https://github.com/gloutchov/ContaMi/pull/158) pubblicata, CI verde su macOS e Windows, in attesa del merge del proprietario. Dettagli in [manutenzione dipendenze](documents/dependency-maintenance.md).

**Operational decision on 22 November 2026 — audit:** GitHub withdrew `GHSA-fc5q-39xc-vjpf` on 18 November 2026 at 15:38 UTC as “not a security issue”. The full audit, including development dependencies, has zero findings again. The temporary exception is removed: `scripts/dependency-audit-policy.json` keeps only schemaVersion 1 and the gate no longer accepts any advisory. Branch `patch/ci-audit-picomatch`. Version 1.27.3 and schema v16 are unchanged; there is no release and no tag. This is not an `M` milestone: the patch standard does not require an `M` entry or an `M`→`C` transition. [PR #158](https://github.com/gloutchov/ContaMi/pull/158) published, CI green on macOS and Windows, waiting for the owner's merge. Details are in [dependency maintenance](documents/dependency-maintenance.md).

| Milestone | Branch previsto | Checkpoint di maturità | Stato |
|---|---|---:|---|
| M0 — Piano e analisi | `milestone/00-plan-and-discovery` | `0.0.0` | Completata |
| M1 — Fondazioni dell’app | `milestone/01-foundation` | `0.1.0` | Completata; CI macOS/Windows verde |
| M2 — Motore dati spreadsheet-first | `milestone/02-spreadsheet-engine` | `0.2.0` | Completata; adattatore Numbers collaudato |
| M3 — Flussi finanziari principali | `milestone/03-finance-workflows` | `0.4.0` | Completata |
| M4 — Dashboard e reporting | `milestone/04-dashboards` | `0.6.0` | Completata |
| M5 — Archiviazione annuale e resilienza | `milestone/05-year-rollover` | confluisce in `0.8.0` | Completata e testata |
| M8 — Dati collegati, automobile, CRUD e confronti storici | `milestone/08-linked-finance-workflows` | `0.8.0` | Completata, revisionata e promossa al checkpoint funzionale |
| M6 — Sicurezza, qualità e accessibilità | `milestone/06-hardening` | `0.9.0` | Completata; CI/release macOS e Windows verdi |
| M7 — Packaging e prima release | `milestone/07-release` | `1.0.0` | Completata; release stabile macOS/Windows verificata |
| M13 — Catalogo tasse configurabile | `milestone/13-configurable-taxes` | `1.1.0` | Completata; CI/release macOS e Windows verdi |
| M14 — Template Excel per importazione | `milestone/14-import-templates` | `1.2.0` | Rilasciata |
| M15 — Importazione guidata e atomica | `milestone/15-guided-import` | `1.3.0` | Rilasciata; CI/release macOS e Windows verdi |
| Patch residenza e storico immobili | `patch/1.3.1-residence-property-history` | `1.3.1` | Rilasciata; CI/release macOS e Windows verdi |
| Patch grafici, menu e integrità UUID | `patch/1.3.2-property-charts-app-menu` | `1.3.2` | Rilasciata; CI/release macOS e Windows verdi |
| Patch limiti e chiusura rate | `patch/1.3.3-installment-limits` | `1.3.3` | Rilasciata; CI/release macOS e Windows verdi |
| M17 — Filtri e azioni nelle viste di dettaglio | `milestone/17-detail-filters` | `1.4.0` | Rilasciata; CI/release macOS e Windows verdi |
| M18 — Movimenti di investimenti e pensioni nelle Transazioni | `milestone/18-investment-transaction-sync` | `1.5.0` | Completata e rilasciata |
| Patch conti e flussi di cassa investimenti | `patch/1.5.1-investment-cash-accounts` | `1.5.1` | Rilasciata; CI/release macOS e Windows verdi |
| M20 — Casse, trasferimenti interni e indicatori di perdita | `milestone/20-cash-registers` | `1.6.0` | Rilasciata; CI/release macOS e Windows verdi |
| M21 — Competenza e incasso delle rate di affitto | `milestone/21-rent-payment-allocation` | `1.7.0` | Rilasciata; CI/release macOS e Windows verdi |
| M19 — Cambio tariffa delle ricorrenze | `milestone/19-recurring-rate-changes` | `1.8.0` | Completata e rilasciata; collaudo del proprietario superato |
| M16 — Pagamenti rateali dell’Automobile | `milestone/16-vehicle-installments` | `1.9.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| M22 — Aggiornamento Node.js e toolchain | `milestone/22-node-toolchain-refresh` | `1.10.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| M9 — Hardening apertura workbook | `milestone/09-workbook-hardening` | `1.11.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| Patch conferma ricorrenze non-affitto | `patch/1.11.1-recurring-confirmation` | `1.11.1` | Completata e rilasciata; CI/release macOS e Windows verdi |
| M10 — Integrità e concorrenza dei salvataggi | `milestone/10-save-integrity` | `1.12.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| Patch spese condivise Immobili/Automobile | `patch/1.12.1-shared-property-vehicle-expenses` | `1.12.1` | Rilasciata; CI/release macOS e Windows verdi |
| M11 — CSP senza stili inline | `milestone/11-strict-csp` | `1.13.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| M23 — Landing page bilingue | `milestone/23-landing-page` | web `landing-v1.0.1` | Completata e pubblicata; Pages da `main/docs` verdi |
| M24 — Saldi filtrati e totali odierni | `milestone/24-transaction-balance-summaries` | `1.14.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| Patch trasparenza icona | `patch/1.14.1-transparent-icons` | desktop `1.14.1` / web `landing-v1.0.3` | Rilasciata; CI/release macOS e Windows e Pages verdi |
| M25 — Report immobili per proprietari | `milestone/25-property-owner-reports` | `1.15.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| M26 — Riconciliazione capitale investito e riepiloghi | `milestone/26-investment-capital-reconciliation` | `1.16.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| M27 — Rendimenti percentuali patrimoniali | `milestone/27-asset-return-charts` | `1.17.0` | Completata e rilasciata |
| M28 — Inserimento assistito delle registrazioni Automobile | `milestone/28-vehicle-entry-assistance` | `1.18.0` | Completata e rilasciata; CI/release macOS e Windows verdi |
| M29 — Codice ISIN opzionale per investimenti | `milestone/29-investment-isin` | `1.19.0` | Completata e rilasciata |
| Patch dominio canonico e link al sito principale | `patch/1.19.1-canonical-landing-home-link` | sorgente desktop `1.19.1` / web `landing-v1.0.5` | Verificata; sorgente desktop inclusa in `v1.20.0` |
| M30 — Verifica rendimenti e quantità di quote | `milestone/30-investment-returns-and-quantities` | `1.20.0` | Rilasciata; CI/release macOS e Windows verdi; checksum verificati |
| Patch storico quote da primo acquisto | `patch/1.20.1-investment-unit-history` | `1.20.1` | Rilasciata; CI/release macOS e Windows verdi; checksum verificati |
| M31 — Manutenzione dipendenze e catena di rilascio | `milestone/31-dependency-maintenance` | `1.21.0` | Completata e rilasciata; CI/release macOS e Windows verdi; checksum verificati |
| M32 — Letture acqua per gli immobili di residenza | `milestone/32-residence-water-readings` | `1.22.0` | Completata e rilasciata; CI/release macOS e Windows verdi; checksum verificati |
| Patch configurazione Vite con loader nativo | `patch/1.22.1-vite-native-config` | `1.22.1` | Completata e rilasciata; CI/release macOS e Windows verdi; checksum verificati |
| Patch trasparenza costo/km Automobile | `patch/1.22.2-vehicle-cost-breakdown` | `1.22.2` | Rilasciata; CI/release macOS e Windows verdi; checksum verificati |
| M33 — Lucide e audit della catena di build, PR #114 | `milestone/33-dependabot-lucide-audit` | nessuna release prevista | Integrata; CI main e packaging macOS/Windows verdi, branch rimossi |
| M34 — Electron 44, PR #112 | `milestone/34-dependabot-electron` | nessuna release prevista | Integrata; CI main e packaging macOS/Windows verdi, branch rimossi |
| M35 — Coverage Vitest 5, PR #113 | `milestone/35-dependabot-coverage` | con M36 | Integrata con M36; CI main macOS/Windows verde, branch rimossi |
| M36 — Vitest 5, PR #115 | `milestone/35-dependabot-coverage` | nessuna release prevista | Integrata; nessuna PR aperta, solo `main` locale e remoto |
| M37 — Release Electron 44 e manutenzione dipendenze | `milestone/37-electron-44-release` | `1.23.0` | Rilasciata; CI/release macOS e Windows verdi; checksum verificati |
| C38 — Manutenzione Dependabot #123–#128 | `milestone/38-dependabot-maintenance` | `milestone/C38`, versione invariata `1.24.0` | Completata; checkpoint pubblicato |
| C39 — Aggiornamenti Dependabot successivi a C38 | `milestone/39-dependabot-followup` | `milestone/C39`, versione invariata `1.24.0` | Completata; checkpoint pubblicato |
| C40 — Report investimenti | `milestone/40-investment-reports` | `milestone/C40`; sorgente `1.25.0`, senza tag versione | Sorgente completata; GitHub Release differita a M41 |
| C41 — Report pensione integrativa | `milestone/41-pension-reports` | `milestone/C41`, `v1.26.0` | Pubblicata; checkpoint remoto verificato |
| C42 — Manutenzione Dependabot #131–#135 | `milestone/42-dependabot-maintenance` | `milestone/C42`, release correttiva `1.26.1` | Sorgente completata; versione e chiusura in revisione prima della pubblicazione |
| C43 — Spese ricorrenti e condivise da ogni modulo | `milestone/43-shared-recurring-expenses` | `milestone/C43`, `v1.27.0` | Pubblicata; CI, pacchetti, checksum e pulizia verificati |
| C44 — Glob corretto e consumatori moderni di minimatch | `milestone/44-glob-modern-minimatch` | `milestone/C44`; versione invariata `1.27.0` | Completata; CI/pacchetti/checksum e pulizia verificati; nessuna release |
| C45 — Minimatch legacy e audit senza eccezioni | `milestone/45-legacy-minimatch-audit` | `milestone/C45`; `v1.27.1` | Completata e rilasciata; audit zero, pacchetti e checksum verificati |
| C46 — Manutenzione Dependabot #136–#140 | `milestone/46-dependabot-maintenance` | `milestone/C46`; `v1.27.2` | Completata e rilasciata; cinque PR risolte, pacchetti e checksum verificati |
| Patch dipendenze dopo v1.27.2 | `patch/1.27.3` | `v1.27.3` | Pubblicata sul merge `892f614` |
| Patch rimozione eccezione audit picomatch | `patch/ci-audit-picomatch` | versione invariata `1.27.3`, nessuna release | Unita in `main` `2178fbfc` con la [PR #158](https://github.com/gloutchov/ContaMi/pull/158); nessuna release / Merged into `main` `2178fbfc` with [PR #158](https://github.com/gloutchov/ContaMi/pull/158); no release |
| Patch dipendenze #150 #151 #152 #154 #155 | `patch/1.27.4-deps` | `v1.27.4` | C — pubblicata sul commit `270254f1` / C — published on commit `270254f1` |
| C47 — Electron 45.4.1, PR #153 | `milestone/47-electron-45-4-1` | `milestone/C47`, `v1.27.5` | Pubblicata sul commit `e3955ce0` / Published on commit `e3955ce0` |
| Patch configurazione Dependabot | `patch/dependabot-standard` | versione invariata `1.27.5`, nessuna release | Completata: PR #161 unita in main, nessun tag e nessuna release / Completed: PR #161 integrated into main, no tag and no release |
| Patch dipendenze #162, con minimatch nel pacchetto | `patch/1.27.5-dev-deps` | versione invariata `1.27.5`; nessuna release per scelta di Glauco / version unchanged `1.27.5`; no release by Glauco's choice | PR #163 integrata in main `846cd86` il 23/11; #162 chiusa / PR #163 integrated into main `846cd86` on 23 November; #162 closed |
| Patch typescript-eslint, PR #164 | `patch/1.27.5-typescript-eslint-164` | versione invariata `1.27.5`, nessuna release / version unchanged `1.27.5`, no release | PR #165 integrata in main `9c952d9`, CI macOS/Windows verde; #164 chiusa / PR #165 merged into main `9c952d9`, macOS/Windows CI passed; #164 closed |
| Patch release cumulativa dipendenze / Cumulative dependency release patch | `patch/1.27.6-dependency-release` | [`v1.27.6`](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.6) | Pubblicata e verificata sul commit `2bbf16a`, PR #166 integrata / Published and verified on commit `2bbf16a`, PR #166 merged |
| Patch Dependabot #169–#171 e audit npm / Dependabot and npm audit patch | `patch/1.27.7-dependabot-169-171` | [`v1.27.7`](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.7) | Pubblicata e verificata, PR #172 integrata / Published and verified, PR #172 merged |
| M48 — Visibilità degli investimenti e comparti chiusi / Closed investment and compartment visibility | `milestone/48-closed-positions` | `milestone/C48`, `v1.28.0` | Candidato locale in revisione / Local candidate under review |
| C49 — Chiusura annuale e rotazione backup sicure / Safe year rollover and backup rotation | `milestone/49-secure-year-rollover` | `milestone/C49`, `v1.28.1` | Pubblicata e verificata sul merge `368cc32` / Published and verified on merge `368cc32` |
| C50 — Addebiti a cavallo d’anno / Year-boundary postings | `milestone/50-year-boundary-audit-refresh` | `milestone/C50`, `v1.29.0` | Candidato approvato; CI e packaging obbligatori prima della pubblicazione / Approved; CI and packaging required before publication |
| C51 — Riscaldamento condominiale della residenza / Residence condominium heating | `milestone/51-residence-heating-readings` | `milestone/C51`, `v1.30.0` | Pubblicata e verificata sul merge `2449cf0` / Published and verified on merge `2449cf0` |
| C52 — Colori coerenti dei grafici compatti / Consistent compact chart colours | `milestone/52-comparative-history-colours` | `milestone/C52`, `v1.30.1` | Rilasciata / Released |
| C53 — CI riproducibile e sicurezza dipendenze / Reproducible CI and dependency security | `milestone/53-ci-calendar-security` | `milestone/C53`, `v1.30.2` | Rilasciata e verificata / Released and verified |
| C54 — Manutenzione PR Dependabot / Dependabot maintenance | `milestone/54-dependabot-consolidation` | `milestone/C54`, `v1.30.3` | Rilasciata e verificata / Released and verified |
| C55 — Continuità degli storici al cambio d’anno e grafici locazioni / Year rollover history continuity and rental charts | `milestone/55-rollover-history-continuity` | `milestone/C55`, `v1.31.0` | Approvata; gate CI e release da verificare / Approved; CI and release gates pending |

**Sequenza delle promozioni desktop completate:** `v0.2.0` preview storica → `v0.8.0` checkpoint funzionale → hardening `v0.9.0` → stabile `v1.0.0` → catalogo tasse `v1.1.0` → template Excel `v1.2.0` → importazione guidata `v1.3.0` → patch residenza/storico immobili `v1.3.1` → patch grafici immobili/menu release `v1.3.2` → patch limiti rate `v1.3.3` → filtri e azioni di dettaglio `v1.4.0` → sincronizzazione patrimoniale `v1.5.0` → correzione conti/flussi di cassa `v1.5.1` → casse e trasferimenti interni `v1.6.0` → competenza/incasso affitti `v1.7.0` → cambio tariffa `v1.8.0` → rate automobile `v1.9.0` → aggiornamento Node.js e toolchain `v1.10.0` → apertura workbook `v1.11.0` → conferma ricorrenze non-affitto `v1.11.1` → integrità salvataggi `v1.12.0` → spese condivise Immobili/Automobile `v1.12.1` → CSP rigorosa `v1.13.0` → saldi filtrati e totali odierni `v1.14.0` → trasparenza icona `v1.14.1` → report immobili per proprietari `v1.15.0` → riconciliazione capitale investito `v1.16.0` → rendimenti percentuali patrimoniali `v1.17.0` → inserimento assistito Automobile `v1.18.0` → ISIN opzionale `v1.19.0` → rendimenti e quantità di quote `v1.20.0` → correzione dello storico quote `v1.20.1` → manutenzione dipendenze e catena di rilascio `v1.21.0` → letture acqua delle residenze `v1.22.0` → compatibilità configurazione Vite `v1.22.1` → trasparenza costo/km Automobile `v1.22.2` → release Electron 44 `v1.23.0` → costo d’uso e costo complessivo/km `v1.24.0`. La landing segue la sequenza web separata `landing-v1.0.0` → `landing-v1.0.1` → `landing-v1.0.2` → `landing-v1.0.3` → `landing-v1.0.4`; la revisione `landing-v1.0.5` è in verifica locale.

**Checkpoint desktop rilasciato:** `v1.27.0`, ricorrenza e condivisione da ogni modulo di spesa, riepiloghi corretti e schema workbook v16; macOS 13+ ARM64/x64 e Windows x64. `v1.22.2` resta disponibile per macOS 12. Le release e i checkpoint precedenti restano recuperabili tramite i relativi tag.

**Patch costo/km Automobile (completata e rilasciata).** Il confronto divideva `totalCosts` per `distanceKm`, ma il dettaglio mostrava soltanto sette componenti nominali: i costi `other` e la quota dei consuntivi storici non suddivisa per categoria rimanevano invisibili. La vista ora espone tale differenza, il totale e la distanza usati dal rapporto, con riconciliazione annuale. Inoltre le rate ancora pianificate erano incluse nei costi correnti e nei consuntivi al passaggio d’anno; i selettori condivisi le escludono finché la Transazione collegata non è confermata. I dati storici persistiti non vengono reinterpretati o modificati dal codice; le rettifiche al workbook personale restano locali e fuori da Git e release. La patch non aggiunge campi, canali IPC, rete o dipendenze da Numbers. Gate locali verdi: lint, typecheck, 300 test in 50 file, build, documentazione obbligatoria, audit npm (0 vulnerabilità). Playwright CLI ha verificato IT/EN, chiaro/scuro, 1080 px, focus, costo/km e riepilogo annuale con dati sintetici; una rata pianificata sintetica rimane visibile ma esclusa dai totali, senza errori console o overflow orizzontale. La [PR #110](https://github.com/gloutchov/ContaMi/pull/110) è stata integrata nel commit `8cd29b0`; la [CI di `main`](https://github.com/gloutchov/ContaMi/actions/runs/36757056589) è verde su macOS e Windows. Il branch `patch/1.22.2-release-closure` ha fissato versione `1.22.2`, manuali e istruzioni operative: lint, typecheck, 300 test in 50 file, build, controllo dei documenti, audit npm (0 vulnerabilità), baseline Node, landing e CSP sono verdi anche su questo branch.

**Release 2026-09-30:** la [PR #111](https://github.com/gloutchov/ContaMi/pull/111) è stata integrata nel commit `b012beb` dopo l’approvazione del commit finale locale `2e2a216`. CI macOS/Windows verde sul branch, sulla PR, su [`main`](https://github.com/gloutchov/ContaMi/actions/runs/36771542675) e sul [tag `v1.22.2`](https://github.com/gloutchov/ContaMi/actions/runs/36772085186). Il [packaging di prova](https://github.com/gloutchov/ContaMi/actions/runs/36770510551) e il [workflow Release](https://github.com/gloutchov/ContaMi/actions/runs/36772085205) hanno superato audit, preflight, ispezione `app.asar`, packaging e smoke installato su macOS e Windows. Il tag annotato [`v1.22.2`](https://github.com/gloutchov/ContaMi/releases/tag/v1.22.2) punta al merge `b012beb` sia in locale sia sul remoto. La release privata contiene DMG e ZIP ARM64/x64 macOS, installer e ZIP x64 Windows e `SHA256SUMS.txt`: i sei pacchetti e il manifesto scaricati coincidono con SHA-256, dimensioni e digest pubblicati da GitHub; SHA-256 del manifesto `3961fd1cf597302400ad977e6398bbdb9ac9f6b15fab911d8230764a2ea5bdee`. I pacchetti restano non firmati con istruzioni Gatekeeper/SmartScreen nelle note. I branch `patch/1.22.2-vehicle-cost-breakdown` e `patch/1.22.2-release-closure` sono stati eliminati localmente e dal remoto solo dopo le verifiche; workbook e backup personali non sono entrati in Git o negli artifact.

**Patch 1.20.1 — storico quote da primo acquisto (2026-09-28).** Il primo Versamento confermato con quantità può stabilire una base di zero quando non ci sono movimenti senza quantità, valutazioni/correzioni precedenti o riepiloghi annuali che indicano una posizione preesistente. Acquisti successivi aggiornano saldo e grafico: 75 + 25 = 100 quote. Le lacune restano sconosciute e il dettaglio spiega quando occorre una rilevazione in Modifica investimento. La validazione rifiuta un saldo negativo anche per queste posizioni, e più acquisti nella stessa data producono una sola variazione giornaliera. Test sintetici di dominio, renderer e round-trip workbook aggiunti. Gate locali verdi: lint, typecheck, 290 test in 49 file, build renderer/Electron, documentazione obbligatoria, CSP e audit npm (0 vulnerabilità). Playwright CLI ha verificato il caso 75 + 25 nel dettaglio IT/EN, chiaro/scuro e 1080 px usando solo dati sintetici. La PR [#101](https://github.com/gloutchov/ContaMi/pull/101) è stata integrata nel commit `fb02a03` con CI macOS/Windows verde sul branch, sulla PR e su `main`. La [prova di packaging senza tag](https://github.com/gloutchov/ContaMi/actions/runs/36477827792) ha superato ispezione e smoke test macOS/Windows; i sei artifact scaricati sono stati inventariati e verificati con SHA-256. Il tag annotato [v1.20.1](https://github.com/gloutchov/ContaMi/releases/tag/v1.20.1) punta allo stesso commit: [CI del tag](https://github.com/gloutchov/ContaMi/actions/runs/36478957889) e [workflow Release](https://github.com/gloutchov/ContaMi/actions/runs/36478958000) verdi. I sei pacchetti pubblicati superano `SHA256SUMS.txt`; il digest del manifest e di ogni pacchetto coincide con i metadati GitHub. I pacchetti restano non firmati e la release include le istruzioni Gatekeeper/SmartScreen.

## M0 — Piano, inventario e analisi del riferimento

**Obiettivo:** trasformare la richiesta e il file Numbers esistente in requisiti verificabili prima di implementare.

**Attività principali**

- Inventariare `assets/`, `sources/` e `STARTUP_PREFERENCES.md` senza modificare la fonte originale.
- Analizzare fogli, tabelle, categorie e relazioni del file Numbers; esportare una copia tecnica soltanto se necessario.
- Definire requisiti funzionali, schema dati iniziale, limiti del supporto Numbers e criteri privacy.
- Creare `PLAN.md` prima del codice.
- Inizializzare Git e collegare il repository GitHub privato `Contamì` (o la variante tecnicamente valida più vicina se GitHub rifiuta il carattere accentato).

**Criteri di accettazione**

- Il piano copre tutte le funzionalità richieste e distingue comportamento multipiattaforma e specifico macOS.
- La fonte Numbers rimane intatta.
- Le decisioni emerse dall’analisi sono riportate nel piano o in una nota di progetto versionata.

**Test/verifiche:** controllo inventario, hash della fonte prima/dopo l’analisi, verifica repository privato.

**Documentazione:** `PLAN.md`.

## M1 — Fondazioni applicative e design system

**Obiettivo:** consegnare un’app desktop avviabile, riconoscibile come ContaMì e pronta a ospitare funzionalità senza diventare monolitica.

**Attività principali**

- Scaffold Electron + React + TypeScript con processi main/preload/renderer separati.
- Configurare lint, typecheck, test unitari e build.
- Integrare logo e icone; derivare palette, tipografia, spaziature e stati UI dagli asset.
- Creare shell con navigazione per Overview, Transazioni, Immobili, Automobile, Investimenti, Pensione Integrativa, Ricorrenze, Spese condivise e Impostazioni.
- Implementare dizionari italiano/inglese, rilevamento lingua di sistema e override persistente.
- Implementare tema sistema/chiaro/scuro con override persistente.
- Creare configurazione centrale validata e stati di errore/vuoto/caricamento.
- Creare `README.md`, `ISTRUZIONI.md`, `INSTRUCTIONS.md`, `MAP.md`, `SECURITY_MODEL.md`, `AGENTS.md`, `LICENSE` e `QUICK-START_Desktop.md`.

**Criteri di accettazione**

- L’app si avvia direttamente nella dashboard e tutte le viste sono navigabili.
- Lingua e tema seguono il sistema per default e possono essere cambiati senza riavvio.
- Nessuna stringa utente è hardcoded fuori dai dizionari.
- Main, preload e renderer sono separati; il renderer non ha accesso diretto a Node.js.

**Test richiesti:** lint, typecheck, unit test i18n/tema/configurazione, smoke test Electron, verifica visiva chiaro/scuro e IT/EN.

**Documentazione:** tutti i documenti obbligatori, con MAP iniziale e controlli di sicurezza effettivi.

## M2 — Modello finanziario e motore spreadsheet-first

**Obiettivo:** rendere il workbook ContaMì la fonte dati autorevole, con scritture atomiche, schema versionato e recupero verificabile.

**Attività principali**

- Definire entità e value object per transazioni, categorie, metodi di pagamento, conti, immobili, consumi domestici, veicoli e relativi costi/consumi, investimenti, pensioni integrative/comparti, ricorrenze, rate e quote condivise.
- Definire tabelle del workbook con identificativi UUID, date ISO, importi numerici, valuta e stato attivo/chiuso.
- Implementare repository di dominio e casi d’uso indipendenti dal formato file.
- Implementare adattatore `.xlsx` multipiattaforma con lettura, validazione, migrazione e scrittura atomica.
- Implementare adattatore `.numbers` per macOS con capability detection, consenso esplicito e gestione sicura degli errori; mantenere un `.xlsx` interoperabile.
- Creare workbook iniziale pulito, foglio `Schema`, tabelle dati e fogli consuntivi leggibili manualmente.
- Implementare selezione/creazione file al primo avvio e preferenza di formato nelle impostazioni.
- Implementare lock, backup prima della sostituzione e rilevamento modifiche concorrenti.

**Criteri di accettazione**

- Un utente può creare/aprire un workbook, riavviare l’app e ritrovare gli stessi dati.
- Il file è apribile e comprensibile senza ContaMì.
- Un salvataggio interrotto non corrompe l’ultima copia valida.
- Formati o versioni non supportati producono un errore guidato senza sovrascrittura.

**Test richiesti:** unit test dominio, round-trip, migrazioni, file corrotto, path traversal, lock/concorrenza, salvataggio atomico, fixture workbook, apertura con Excel/LibreOffice e Numbers dove disponibile.

**Documentazione:** manuali, schema workbook, MAP, SECURITY_MODEL.

## M3 — Inserimento e gestione dei flussi finanziari

**Obiettivo:** coprire le attività quotidiane e patrimoniali attraverso moduli guidati e coerenti.

**Attività principali**

- CRUD e archiviazione logica per categorie, metodi di pagamento e conti.
- Transazioni con data, descrizione, categoria, metodo di pagamento, importo, valuta, note e collegamenti opzionali.
- Immobili: valore commerciale, entrate, uscite, consumi, mutui/costi e storico valutazioni.
- Automobile: anagrafica delle vetture attuali e precedenti, rifornimenti e consumi, rate, bollo, assicurazione, pneumatici, manutenzione ordinaria e straordinaria.
- Investimenti: titoli, fondi e altre forme di risparmio; versamenti, liquidazioni, valore corrente e stato.
- Pensione Integrativa: pensioni usate come raccoglitori, comparti associati, totale aggregato senza doppio conteggio, versamenti, liquidazioni, valutazioni e piani periodici.
- Ricorrenze: abbonamenti, servizi, rate auto/prestiti, frequenza, prossima scadenza, fine e stato.
- Spese condivise: partecipanti, quota personale/partner, pagante, saldo e stato del rimborso.
- Chiusura/riapertura controllata degli elementi conclusi; cancellazione definitiva solo con conferma e quando sicura.
- Ricerca, filtri, ordinamento, validazione in tempo reale e feedback di salvataggio.

**Criteri di accettazione**

- Ogni inserimento richiesto arriva nel workbook con campi obbligatori e categoria corretta.
- Gli elementi chiusi restano nello storico ma non compaiono tra gli attivi per default.
- I moduli gestiscono importi negativi, date limite, campi mancanti e annullamento senza perdita dati.

**Test richiesti:** test casi d’uso e validazioni, integrazione UI/workbook, e2e dei principali inserimenti, modifica, chiusura e ripristino.

**Documentazione:** flussi utente IT/EN, esempi, troubleshooting, MAP.

## M4 — Dashboard e reporting

**Obiettivo:** offrire un quadro finanziario immediato, con numeri riconciliabili con il workbook.

**Attività principali**

- Dashboard iniziale: patrimonio netto, liquidità, investimenti, immobili, entrate/uscite, ricorrenze imminenti e saldo condiviso.
- Dashboard per Transazioni, Immobili, Automobile, Investimenti, Pensione Integrativa, Ricorrenze e Spese condivise.
- Grafici accessibili, filtri temporali e confronto con periodo precedente.
- Indicatori con definizioni visibili e drill-down fino alle righe origine.
- Report mensile/annuale e riepiloghi esportati nel workbook tramite formule semplici e tabelle consuntive.
- Gestione esplicita di dati mancanti, valute multiple non convertite e valori stimati.

**Criteri di accettazione**

- Ogni KPI è riconciliato con le righe dati e ha una definizione documentata.
- Le dashboard funzionano in IT/EN e chiaro/scuro, anche con dataset vuoti o ampi.
- I dati non vengono inviati fuori dal dispositivo.

**Test richiesti:** unit test aggregazioni, dataset golden, riconciliazione workbook/UI, accessibilità di base, e2e filtri e drill-down, verifica visiva.

**Documentazione:** glossario KPI, manuali, README, MAP.

## M5 — Chiusura anno, archiviazione e resilienza

**Obiettivo:** automatizzare il passaggio annuale senza perdere storia e mantenendo file indipendenti e archiviabili.

**Attività principali**

- Procedura guidata “Chiudi anno” con anteprima e conferma esplicita.
- Creare un nuovo workbook per l’anno successivo includendo anagrafiche e situazioni attive.
- Conservare nel nuovo workbook i consuntivi aggregati dell’anno precedente necessari ai confronti, con dettaglio annuale per singolo immobile/utenza, investimento/comparto pensione e veicolo/categoria di costo.
- Rendere il vecchio workbook non più attivo, senza eliminarlo; proporre un percorso di archivio.
- Verificare hash, totali di controllo, backup e possibilità di rollback prima di cambiare file attivo.
- Gestire apertura di anni storici in sola lettura e recupero da backup.

**Criteri di accettazione**

- Il vecchio documento è intatto e archiviabile.
- Il nuovo documento contiene gli elementi ancora attivi e i soli consuntivi storici previsti.
- Totali di chiusura e apertura si riconciliano; un errore lascia il file attivo invariato.

**Test richiesti:** rollover con casi limite (ricorrenze, rate, investimenti, rimborsi, date), rollback, hash e riconciliazione, e2e procedura guidata.

**Documentazione:** guide chiusura anno e recupero IT/EN, SECURITY_MODEL, MAP.

## M6 — Hardening, qualità, accessibilità e prestazioni

**Obiettivo:** rendere la release affidabile per dati finanziari reali e verificare i confini di sicurezza dell’app locale.

**Attività principali**

- Applicare Electron hardening: `contextIsolation`, `nodeIntegration: false`, sandbox, preload minimo, CSP, blocco popup/navigazioni e IPC allowlist validato.
- Validare percorsi, estensioni, dimensioni, schema e payload; redigere errori e log.
- Implementare log locali minimali senza contenuti finanziari completi e rotazione limitata.
- Testare assenza di telemetria/rete inattesa e dipendenze vulnerabili.
- Accessibilità tastiera, focus, contrasto, etichette e riduzione movimento.
- Testare dataset ampi, avvio, salvataggio e dashboard; correggere colli di bottiglia.
- Eseguire revisione finale di sicurezza e allineare `SECURITY_MODEL.md` al codice.

**Criteri di accettazione**

- Nessun accesso diretto al filesystem dal renderer e nessun canale IPC generico.
- Nessun dato finanziario o segreto nei log e nessuna richiesta di rete in uso normale.
- Tutti i controlli automatici e gli e2e critici passano.
- Le limitazioni residue sono documentate chiaramente.

**Test richiesti:** suite completa, test IPC/CSP/path traversal/payload, audit dipendenze, smoke pacchettizzato, accessibilità e prestazioni.

**Documentazione:** SECURITY_MODEL definitivo, manuali, README, MAP, piano.

## M7 — Packaging multipiattaforma e release `v1.0.0`

**Obiettivo:** pubblicare una prima versione installabile e riproducibile per macOS e Windows nel repository GitHub privato.

**Attività principali**

- Configurare build macOS (`arm64` e, se sostenibile, `x64`/universal) e Windows (`x64`).
- Applicare icone e metadati, escludere fonti private, fixture sensibili e file locali.
- Configurare GitHub Actions per lint, typecheck, test, build, controlli documentali e packaging su macOS/Windows.
- Configurare workflow release su tag con artifact e checksum SHA-256.
- Verificare installazione/avvio fuori dal checkout; documentare Gatekeeper/SmartScreen per build non firmate.
- Aggiornare versione e documentazione, creare tag `v1.0.0` e GitHub Release privata.

**Criteri di accettazione**

- Artifact macOS e Windows sono prodotti dalla CI, hanno checksum e superano smoke test documentati.
- La release non contiene il file finanziario di esempio dell’utente né altri dati privati.
- Repository, workflow, tag e release restano privati.
- README e manuali permettono installazione, primo avvio, uso e recupero senza conoscenza del codice.

**Test richiesti:** CI completa, packaging smoke su entrambi i sistemi, controllo contenuto artifact, checksum, prova installazione e disinstallazione.

**Documentazione:** documenti obbligatori finali e note release bilingui.

## M8 — Dati collegati, automobile, CRUD e confronti storici

**Obiettivo:** eliminare gli inserimenti duplicati, completare la gestione delle anagrafiche e rendere confrontabili situazione e flussi con gli anni precedenti.

**Attività principali**

- Migrare il workbook allo schema v3 mantenendo la lettura/migrazione dei file v1 e v2 e aggiungendo collegamenti espliciti tra transazioni, immobili, investimenti, automobile, ricorrenze e spese condivise.
- Implementare creazione, modifica e cancellazione controllata per categorie, metodi di pagamento, immobili, investimenti, movimenti, ricorrenze e spese condivise; aggiungere la gestione dei tipi di investimento.
- Mostrare accanto a categorie e metodi di pagamento il numero di utilizzi effettivi in tutte le sezioni collegate, usando lo stesso conteggio completo per impedire cancellazioni che lascerebbero riferimenti orfani.
- Rendere bidirezionale la registrazione dei movimenti collegati: una sola riga economica autorevole, riflessa automaticamente nelle viste pertinenti senza doppio conteggio.
- Estendere le transazioni con filtri per testo, categoria, metodo di pagamento e mese, parziali filtrati, totali assoluti e alla data odierna, più evidenza visiva delle registrazioni ricorrenti.
- Estendere gli immobili con scheda anagrafica, destinazione residenza/locazione, indirizzo, superficie, quota di proprietà, valore catastale, movimenti, consumi, spese comuni e controllo degli affitti attesi.
- Aggiungere alla scheda dell’abitazione grafici annuali separati per consumi di elettricità, gas e acqua, ottenuti dalle registrazioni correnti e dai consuntivi ereditati.
- Aggiungere alla residenza i consuntivi monetari e i grafici annuali di spesa per elettricità, gas e acqua; aggiungere a ogni immobile il grafico del valore commerciale, ai locati il confronto entrate/uscite e al dettaglio i filtri per mese e descrizione.
- Aggiungere la sezione Automobile con CRUD di vetture e registrazioni, rifornimenti/consumi, rate, bollo, assicurazione, pneumatici, manutenzione ordinaria/straordinaria, dettaglio costi e confronto con vetture precedenti.
- Confrontare le vetture per nome sull’asse orizzontale e costo per chilometro sull’asse verticale, ricavando percorrenza e costi della vettura attuale dalle registrazioni di dettaglio e i consuntivi delle precedenti dai dati storici.
- Estendere gli investimenti non pensionistici con raggruppamento per tipologia, dettaglio movimenti, totali parziali, soli movimenti Versamento/Liquidazione e piani periodici collegati alle ricorrenze.
- Mostrare per ogni investimento e comparto pensione il confronto storico tra cifra investita e controvalore, aggregando i comparti nel raccoglitore senza perdere i valori individuali.
- Portare nei grafici finanziari tutte le osservazioni datate disponibili, non soltanto un punto annuale, mantenendo i consuntivi annuali come continuità per gli anni privi di registrazioni di dettaglio.
- Separare la Pensione Integrativa dagli Investimenti: consentire la creazione di pensioni-raccoglitore e comparti associati, con CRUD, dettaglio, movimenti, valutazioni e piani periodici collegati. Rappresentare il Fondo Pensione Fideuram come pensione e Linea Equilibrio, Linea Crescita e Linea Valore come comparti, aggregando il totale senza duplicazioni.
- Estendere le ricorrenze con direzione entrata/uscita, frequenza mensile o annuale, filtri e collegamento opzionale a un investimento o immobile.
- Estendere le spese condivise con collegamento alle transazioni, filtri mensili, saldo massivo del mese e stampa delle voci non saldate.
- Riconciliare le spese condivise del workbook privato con tutte le righe mensili del foglio sorgente `SPESE ORDINARIE`, conservando quote, pagante e stato e collegando una transazione soltanto quando la corrispondenza è non ambigua.
- Aggiungere alla Panoramica tre grafici storici: patrimonio/liquidità/immobili/investimenti, entrate/uscite e impegni mensili; conservare i valori nei consuntivi annuali durante il rollover.
- Estendere il rollover con `Property History`, `Investment History` e `Vehicle History`, mantenendo il nuovo workbook pulito senza perdere le serie necessarie ai confronti.
- Limitare le liste recenti della Panoramica ai movimenti confermati fino alla data odierna e aggiungere il riepilogo separato delle spese ricorrenti recenti.
- Uniformare i filtri di Transazioni, Ricorrenze e Spese condivise; completare la scheda residenza con Telefono/Internet e Canone TV.
- Correggere il rilevamento di Apple Numbers quando installato tramite Apple Creator Studio e uniformare la splash screen al logo.
- Integrare nel workbook ContaMì 2026 i dati mancanti ricavati localmente dal documento Numbers di esempio, senza versionare o distribuire dati personali.
- Riconciliare l’importazione privata con le transazioni sorgente come unica lista autorevole, importi unitari delle ricorrenze, investimenti cumulativi convertiti in variazioni, consuntivi immobiliari/utenze e totali storici delle vetture; rappresentare acquisti e liquidazioni finanziarie come trasferimenti direzionati che incidono sulla liquidità ma non sulle entrate/uscite correnti.

**Criteri di accettazione**

- Un movimento collegato inserito o modificato da una vista è immediatamente coerente in tutte le altre viste coinvolte e viene contabilizzato una sola volta.
- Investimenti e Pensione Integrativa hanno viste e totali distinti; i comparti sono associati a una sola pensione-raccoglitore e il patrimonio complessivo li conta una sola volta.
- Tutte le anagrafiche richieste sono modificabili e cancellabili con conferma; i riferimenti esistenti non possono restare orfani.
- Filtri, parziali e grafici storici sono riconciliabili con le righe e i consuntivi del workbook.
- I file v1 e v2 si aprono senza perdita dati e vengono salvati come v3 soltanto dopo validazione e backup.
- Consumi domestici, posizioni finanziarie/comparti e costi delle automobili restano confrontabili dopo il cambio d’anno tramite consuntivi annuali dettagliati.
- Il workbook personale completato resta escluso da Git, CI e pacchetti di distribuzione.

**Test richiesti:** migrazione v1/v2→v3, sincronizzazione bidirezionale e cancellazione, aggregazioni storiche di utenze/veicoli/investimenti, filtri, rollover, round-trip workbook, e2e dei flussi principali, verifica visiva chiaro/scuro e IT/EN, apertura del workbook con strumento indipendente.

**Documentazione:** aggiornamento di manuali, README, MAP, SECURITY_MODEL e schema del workbook.

## M9 — Hardening dell’apertura dei workbook

**Obiettivo:** respingere file `.xlsx` con espansione ZIP o struttura ostile prima che il parser possa consumare quantità eccessive di memoria o tempo.

**Attività pianificate**

- Introdurre un preflight ZIP isolato dall’adapter Excel che controlli numero di entry, dimensione totale e per-entry non compressa, rapporto di compressione, duplicati e percorsi anomali prima del parsing del workbook.
- Definire limiti espliciti, centralizzati e documentati, con errori sicuri che non espongano percorsi completi o contenuti finanziari.
- Conservare i limiti di schema e collezione già applicati dopo l’apertura, evitando che il preflight sostituisca la validazione del dominio.
- Valutare l’esecuzione del parsing in un worker/processo terminabile con budget di tempo e memoria, se il solo preflight non offre un confine sufficiente sulle piattaforme supportate.
- Aggiungere corpus e generatori esclusivamente sintetici per workbook troncati, archivi annidati, rapporti di compressione estremi, entry duplicate e metadati incoerenti.

**Criteri di accettazione**

- I workbook ContaMì validi e i file v1/v2 migrabili continuano ad aprirsi senza regressioni su macOS e Windows.
- I casi ostili noti vengono rifiutati prima del caricamento completo, entro budget riproducibili di tempo e memoria.
- Nessun workbook privato entra in fixture, log, Git, CI o artifact.

**Test richiesti:** unit test del preflight, fuzz/property test con seed riproducibili, integrazione con l’adapter, regressione round-trip/migrazioni, file troncati e zip bomb sintetiche, budget di risorse in CI.

**Documentazione:** limiti workbook, messaggi di recupero, SECURITY_MODEL, MAP e note di rilascio.

**Esito e rilascio 2026-08-03:** introdotto un preflight ZIP condiviso e a lettura limitata, eseguito prima di ExcelJS sia per il workbook autorevole sia, con un profilo più restrittivo, per i template di importazione. I limiti centralizzati coprono dimensione compressa, numero di entry, directory centrale, nomi e metadati, espansione totale/per-entry e rapporto di compressione; vengono rifiutati troncamenti, ZIP64/multidisco, cifratura, flag o metodi non supportati, percorsi anomali o duplicati dopo normalizzazione Unicode, offset sovrapposti, metadati e data descriptor incoerenti, parti OOXML obbligatorie mancanti, archivi annidati e contenuto attivo. Il corpus usa esclusivamente dati sintetici e include zip bomb, mutazioni con seed riproducibile, integrazione prima del parser e regressione dei workbook storici. Gli errori esposti al renderer sono codici redatti con messaggi di recupero IT/EN; un workbook ricordato ma rifiutato porta l’app nello stato non configurato senza modificare il file o la preferenza e senza permettere che dati vuoti lo sovrascrivano. Lo schema resta v9. L’isolamento del parser in un processo terminabile è stato valutato e rinviato: i limiti preventivi coprono gli attacchi ZIP noti, mentre il rischio residuo di amplificazione XML entro i limiti ammessi resta documentato e dovrà essere riesaminato se i benchmark multipiattaforma superano il budget. Versione applicativa `1.11.0`. Gate macOS integrato verde sulla baseline Node.js 24.15.0: lint, typecheck, build renderer/Electron, 182 test Vitest, controllo documentale, `npm audit` con 0 vulnerabilità dopo gli override compatibili di `brace-expansion` e `postcss`, 5 test Playwright automatici e collaudo Playwright CLI IT/EN chiaro/scuro a 1080 px senza errori console. Packaging macOS ARM64, ispezione `app.asar`, smoke unpacked e ciclo DMG installazione/avvio/rimozione superati. La PR `#48` è stata integrata in `main` dal merge commit `335bf08`. I gate CI Node.js 24.15.0 sono verdi su macOS e Windows per il push (`30837915056`), la PR (`30837916430`), `main` (`30838854456`) e il tag annotato `v1.11.0` (`30839556356`). Il workflow Release `30839556205` ha superato packaging, ispezione e smoke installato su macOS ARM64/x64 e Windows x64 e ha pubblicato sei artifact applicativi più `SHA256SUMS.txt`; tutti i digest sono stati ricalcolati dai file pubblicati e riconciliati sia con il manifest sia con i digest GitHub.

## Patch 1.11.1 — Conferma diretta delle ricorrenze non-affitto

**Obiettivo:** correggere la regressione per cui la conferma di qualsiasi movimento pianificato apriva il modulo completo e sostituiva la data prevista con la data odierna, facendo apparire scomparse soprattutto le ricorrenze annuali dal mese filtrato.

**Comportamento previsto**

- Le ricorrenze non-affitto e gli altri movimenti pianificati vengono confermati direttamente, conservando data, mese, UUID, scadenza e collegamenti originari.
- Le sole rate di affitto continuano a chiedere la data effettiva di incasso, perché la M21 deve distinguere liquidità e competenza.
- Una ricorrenza annuale confermata resta visibile nel mese della propria scadenza e la successiva occorrenza avanza di un anno senza duplicati.

**Test richiesti:** regressione renderer con filtro mensile e ricorrenza annuale non-affitto; conferma affitto con data effettiva separata; test di dominio su conservazione della scadenza e avanzamento annuale; Playwright IT/EN, chiaro/scuro e 1080 px sui due percorsi.

**Esito e rilascio 2026-08-03:** implementata la distinzione in Transazioni tra rate di affitto e tutti gli altri movimenti pianificati. Le regressioni mirate confermano che l’annuale non apre il modulo, conserva la data prevista e avanza all’anno successivo, mentre l’affitto mantiene il dialogo e la scadenza separata. Versione applicativa `1.11.1`; non cambiano schema workbook, IPC, persistenza o modello di sicurezza. Gate locali verdi sulla baseline Node.js 24.15.0: lint, typecheck, build renderer/Electron, 184 test Vitest, controllo documentale, `npm audit` con 0 vulnerabilità e 5 test Playwright automatici. Il collaudo Playwright CLI con dati sintetici ha confermato il percorso annuale diretto e il dialogo dedicato all’affitto in IT/EN, chiaro/scuro e a 1080 px senza errori console. Packaging macOS ARM64 non firmato, ispezione `app.asar`, smoke del pacchetto e ciclo DMG installazione/avvio/rimozione superati. La PR `#50` è stata integrata in `main` dal merge commit `25acdb7`. I gate CI sono verdi su macOS e Windows per il push definitivo (`30848600822`), la PR (`30848605990`), `main` (`30849002500`) e il tag annotato `v1.11.1` (`30849348523`). Il workflow Release `30849348650` ha superato packaging, ispezione e smoke installato su macOS ARM64/x64 e Windows x64 e ha pubblicato sei artifact applicativi più `SHA256SUMS.txt`; tutti i digest sono stati ricalcolati dai file pubblicati e riconciliati sia con il manifest sia con i digest GitHub.

## M10 — Integrità e concorrenza dei salvataggi

**Obiettivo:** ridurre ulteriormente il rischio di sovrascrivere modifiche esterne o concorrenti, senza compromettere backup, rollback e compatibilità con Excel/Numbers.

**Attività pianificate**

- Affiancare a dimensione e timestamp un hash crittografico del contenuto acquisito dopo apertura e dopo ogni salvataggio verificato.
- Ricontrollare l’impronta immediatamente prima della sostituzione atomica e bloccare il salvataggio quando la copia su disco non corrisponde alla revisione caricata.
- Introdurre un lock cooperativo con identità non sensibile, lease/scadenza e recupero guidato dei lock obsoleti; non assumere che applicazioni esterne rispettino il lock.
- Definire in modo deterministico i casi di crash, doppia istanza, file spostato, filesystem senza primitive attese e modifica durante la finestra tra verifica e rename.
- Mantenere copie recuperabili e richiedere conferma prima di ogni eventuale recupero distruttivo.

**Criteri di accettazione**

- Una modifica esterna viene rilevata anche quando dimensione e timestamp non cambiano.
- Due istanze o due salvataggi sovrapposti non producono una perdita silenziosa di dati.
- Lock obsoleti e crash hanno un percorso di recupero documentato e testato; l’ultima copia valida resta recuperabile.

**Test richiesti:** hash e revision guard, gare controllate tra writer, lock attivo/obsoleto, crash recovery, modifica con stesso timestamp/dimensione, filesystem macOS/Windows, backup e rollback.

**Documentazione:** flussi di conflitto e recupero IT/EN, SECURITY_MODEL, MAP e note di rilascio.

**Esito e rilascio 2026-08-05:** introdotta una revisione del workbook basata su dimensione, timestamp e SHA-256, acquisita tramite handle stabile dopo apertura e salvataggio. Ogni commit ricontrolla la revisione prima del backup e immediatamente prima della sostituzione; il backup viene accettato soltanto se il suo hash coincide con la copia caricata. Un lock cooperativo laterale, creato in esclusiva e limitato a 4 KiB, conserva soltanto UUID casuali e una lease di cinque minuti: writer ContaMì sovrapposti non possono committare la stessa revisione, i lock recenti o attivi bloccano la scrittura e quelli scaduti richiedono conferma bilingue prima della rimozione mirata e del caricamento aggiornato. File spostati, destinazioni create in concorrenza, filesystem privi delle primitive necessarie e interferenze nella finestra pre-`rename` falliscono senza sostituire silenziosamente i dati; resta documentata la gara minima con applicazioni esterne che non rispettano il lock. Il presidio è unico per CRUD, import, migrazioni, riparazioni UUID e rollover e aggiunge un solo canale IPC senza argomenti o percorsi, vincolato al workbook configurato. Versione applicativa portata a `1.12.0`; aggiornati README, guide IT/EN, quick start, MAP e modello di sicurezza. Gate locali Windows verdi con Node.js `24.18.1`: baseline Node, validazione landing, lint, typecheck, build renderer/Electron, 193 test Vitest, controllo documentale, `npm audit` con 0 vulnerabilità e 7 test Playwright a 1080 px, inclusi recupero lock in IT/scuro ed EN/chiaro senza errori console o overflow. La PR `#53` è stata integrata in `main` dal merge commit `1b444d1`; i gate CI sono verdi sul branch (`30989231551`), sulla PR (`30989256181`), su `main` (`30989765945`) e sul tag annotato `v1.12.0` (`30990295281`, con rerun del solo job Windows dopo un errore transitorio dell'endpoint `npm audit`). Il workflow Release `30990295310` ha superato packaging, ispezione e smoke installato su macOS ARM64/x64 e Windows x64 e ha pubblicato sei artifact applicativi più `SHA256SUMS.txt`; tutti i digest del manifest coincidono con quelli registrati da GitHub.

## Patch 1.12.1 — Spese condivise da Immobili e Automobile

**Obiettivo:** rendere disponibile la divisione automatica a metà anche nelle modali generiche **Nuova registrazione** degli Immobili e **Nuova spesa / rilevazione** dell’Automobile, riusando lo stesso flusso collegato delle Transazioni.

**Comportamento previsto**

- Una spesa immobiliare generica positiva espone **Dividi automaticamente a metà** e la scelta del pagante; entrate, valutazioni e consumi senza costo condivisibile non creano Spese condivise.
- Ogni costo Automobile positivo diverso da una valutazione espone la stessa opzione e la scelta del pagante.
- Il salvataggio crea o aggiorna atomicamente una sola registrazione di dominio, una sola Transazione e una sola Spesa condivisa collegate tramite UUID. Deselezionare l’opzione rimuove soltanto la Spesa condivisa collegata; modifica e cancellazione restano sincronizzate.
- Il totale iniziale viene diviso al centesimo con lo stesso criterio delle Transazioni; eventuali quote personalizzate restano modificabili dalla vista Spese condivise.
- Non cambiano schema workbook, canali IPC, capacità del renderer o accesso a rete e filesystem.

**Test richiesti:** dominio su creazione, aggiornamento, arrotondamento e rimozione dei tre record collegati; modali renderer IT/EN; Playwright a 1080 px in IT/scuro ed EN/chiaro, inclusi salvataggio, visibilità nella vista Spese condivise, assenza di overflow ed errori console.

**Documentazione:** README, guide IT/EN, quick start, MAP e SECURITY_MODEL.

**Esito e rilascio 2026-08-05:** implementazione completata sul branch dedicato; versione applicativa `1.12.1`. Gate Windows locale verde con Node.js 24: baseline Node, validazione landing, lint, typecheck, build renderer/Electron, 197 test Vitest, controllo documentale, `npm audit` con 0 vulnerabilità, 9 test Playwright dell’app e 7 test Playwright della landing. I due nuovi scenari verificano con dati sintetici Immobili in IT/scuro e Automobile in EN/chiaro a 1080 px, inclusi record collegati, pagante, quota, assenza di overflow ed errori console. Una prima esecuzione concorrente del benchmark prestazionale ha superato il budget di 27 ms per contesa con la build; la suite completa rilanciata da sola è verde. Il collaudo aggiuntivo nel Browser integrato non è stato eseguibile perché la sessione non esponeva browser collegati; la copertura Playwright CLI richiesta è completa e verde. La PR `#55` è stata integrata in `main` dal merge commit `fe0bdf7`; i gate CI sono verdi sul push del branch (`30996173849`), sulla PR (`30996199679`), su `main` (`30996570211`) e sul tag annotato `v1.12.1` (`30996946423`). Il workflow Release `30996946105` ha superato packaging, ispezione e smoke installato su macOS ARM64/x64 e Windows x64 e ha pubblicato sei artifact applicativi più `SHA256SUMS.txt`; tutti i digest del manifest coincidono con quelli registrati da GitHub.

## M11 — CSP senza stili inline

**Obiettivo:** rimuovere `style-src 'unsafe-inline'` dalla Content Security Policy del renderer senza regressioni visive o di accessibilità.

**Attività pianificate**

- Inventariare attributi `style`, stili React dinamici e dipendenze che iniettano CSS nel renderer.
- Migrare gli stili applicativi verso classi e fogli locali; sostituire le varianti dinamiche con un insieme limitato e validato di classi o attributi sicuri.
- Definire una CSP di produzione che neghi gli stili inline e mantenere separata la sola eccezione strettamente necessaria allo sviluppo locale.
- Aggiungere controlli automatici che falliscano in presenza di nuove violazioni o di un allargamento non autorizzato della policy.

**Criteri di accettazione**

- La build pacchettizzata funziona con stili inline negati e senza errori CSP.
- Tutte le viste restano leggibili in IT/EN, chiaro/scuro e a 1080 px, inclusi grafici, modali, focus e stati vuoti/errore/disabilitato.
- Il renderer non acquisisce nuove capacità di rete, script o contenuto attivo.

**Test richiesti:** unit/integration test per le varianti dinamiche, verifica CSP in build, Playwright IT/EN e chiaro/scuro, focus tastiera, screenshot/overflow e smoke Electron pacchettizzato.

**Documentazione:** SECURITY_MODEL, MAP, manuali se cambia la resa visibile e note di rilascio.

**Esito e rilascio 2026-08-05:** la CSP di produzione consente soltanto risorse locali, imposta `style-src-attr 'none'` e `connect-src 'none'` e disabilita oggetti, base URL, invii form e frame; non contiene `unsafe-inline`. Lo sviluppo conserva una sola eccezione `style-src-elem 'unsafe-inline'` per i fogli iniettati da Vite e la connessione al server locale, mantenendo comunque negati gli attributi `style`. Tema, barre proporzionali e grafici dinamici sono stati migrati a classi locali e SVG con attributi geometrici/presentazionali validati; curve monotone, sfumature, spessori, legende e tipografia preservano la resa precedente senza stili inline. I grafici misurano il pannello con `ResizeObserver`, usano tutta l’area disponibile e si animano localmente all’ingresso o alla variazione dei dati, disattivando di fatto il movimento quando è richiesto `prefers-reduced-motion`; al passaggio del mouse un tooltip SVG mostra periodo, guida, punti e valori formattati di tutte le serie. Recharts e le sue 38 dipendenze transitive sono stati rimossi senza cambiare dominio, workbook, IPC o capacità del renderer. Un nuovo controllo scansiona i sorgenti, verifica l’HTML di produzione e viene riutilizzato nell’ispezione di `app.asar`; i test coprono policy produzione/sviluppo, tema e varianti SVG linea/area/barre, inclusi resa curva, adattamento al pannello, animazione, tooltip e peso regolare dei testi. Versione applicativa `1.13.0`. Gate locale Windows verde con Node.js `24.18.1`: baseline Node, validazione landing, lint, typecheck, build renderer/Electron, 202 test Vitest, controllo CSP, 9 test Playwright dell’app e 7 della landing in IT/EN, chiaro/scuro e a 1080 px, inclusi dimensioni dei grafici, proporzioni, focus, assenza di overflow, attributi `style` ed errori console/CSP. `npm audit` non rileva vulnerabilità. Il packaging Windows ha incontrato inizialmente un lock `EPERM` sulla sola rinomina della distribuzione Electron appena estratta; dopo il rilascio del lock, la stessa distribuzione locale è stata usata come input verificato e il pacchetto finale ha superato ispezione `app.asar`, assenza di dati sensibili, smoke unpacked e ciclo NSIS di installazione, avvio e rimozione. La PR `#58` è stata integrata in `main` dal merge commit `587250e`; i gate CI sono verdi sul branch (`31015934807`), sulla PR (`31015961720`), su `main` (`31016227592`) e sul tag annotato `v1.13.0` (`31016524135`). Il workflow Release `31016523824` ha superato packaging, ispezione e smoke installato su macOS ARM64/x64 e Windows x64 e ha pubblicato sei artifact applicativi più `SHA256SUMS.txt`; tutti i digest del manifest coincidono con quelli registrati da GitHub.

## M13 — Catalogo tasse configurabile

**Obiettivo:** sostituire le tasse immobiliari codificate nell’app con un catalogo modificabile dall’utente, mantenendo integre le registrazioni storiche e i collegamenti con Transazioni e Spese condivise.

**Attività pianificate**

- Introdurre nel dominio un’entità `TaxType` con UUID stabile, nome, ambito di applicazione (residenza, immobile locato o entrambi), stato attivo/archiviato e configurazione opzionale delle rate; limiti e unicità sono validati centralmente.
- Migrare lo schema workbook dalla v3 alla v4 aggiungendo il catalogo tasse e il riferimento `taxTypeId` nelle registrazioni immobiliari. La migrazione crea le voci iniziali Canone TV, IMU e TARI e riconcilia deterministicamente i precedenti `detailKind` senza perdere dati.
- Rimuovere dal dominio e dai moduli immobiliari le scelte fiscali hardcoded; i selettori usano soltanto tasse attive provenienti dal catalogo del workbook.
- Aggiungere in Impostazioni una sezione bilingue **Tasse / Taxes** con creazione, modifica, archiviazione/riattivazione, conteggio utilizzi e cancellazione definitiva con conferma quando la voce non è referenziata.
- Per una tassa già usata, impedire riferimenti orfani: può essere archiviata affinché non sia più proposta, mentre la cancellazione definitiva resta disponibile soltanto per voci mai utilizzate.
- Generalizzare la gestione delle rate senza assumere che ogni tassa abbia soltanto pagamento unico, prima rata o seconda rata; conservare comunque la lettura e la resa delle registrazioni esistenti.
- Mantenere atomica la creazione o modifica di una tassa immobiliare, della Transazione collegata e dell’eventuale Spesa condivisa, senza duplicare importi nei consuntivi.
- Conservare il catalogo nel workbook autorevole, non nel file locale `settings.json`, affinché tasse e registrazioni restino portabili insieme tra macOS, Windows, Excel e Numbers.

**Criteri di accettazione**

- L’utente può aggiungere, rinominare, archiviare, riattivare e rimuovere in sicurezza le tasse dalla Configurazione senza modificare codice o file manualmente.
- I nuovi inserimenti immobiliari mostrano immediatamente il catalogo aggiornato; una tassa archiviata non è più selezionabile ma resta leggibile nello storico.
- I workbook v1, v2 e v3 continuano ad aprirsi e vengono salvati in v4 soltanto dopo migrazione, validazione completa e backup.
- Modifica e cancellazione non producono riferimenti orfani, non alterano gli importi storici e non interrompono i collegamenti bidirezionali.
- La sezione è accessibile da tastiera, leggibile in IT/EN, tema chiaro/scuro e a larghezza minima 1080 px.

**Test richiesti:** unit test CRUD, unicità, limiti, conteggio utilizzi e archiviazione; migrazione v1/v2/v3→v4; round-trip workbook; collegamenti tassa/Transazione/Spesa condivisa; rollover; errori `ENTITY_IN_USE`; e2e Impostazioni e inserimento immobile in IT/EN e chiaro/scuro.

**Documentazione:** schema workbook, manuali IT/EN, README, MAP, SECURITY_MODEL, messaggi di migrazione e note di rilascio.

## M14 — Template Excel per importazione da sistemi precedenti

**Obiettivo:** permettere all’utente di generare da Impostazioni file `.xlsx` autoesplicativi e conformi ai contratti di importazione di ContaMì, uno per ciascuna area gestita.

**Dipendenza:** M13 deve essere completata affinché i template immobiliari possano usare anche il catalogo tasse configurabile.

**Attività pianificate**

- Definire e versionare contratti di importazione distinti per: immobile di residenza, immobili in affitto, transazioni, investimenti, fondo pensione, spese condivise, spese ricorrenti e automobile.
- Generare per ogni tipologia un file `.xlsx` separato con un solo foglio visibile di compilazione, intestazioni stabili, campi obbligatori evidenziati, formati di data/importo documentati e istruzioni sintetiche bilingui.
- Aggiungere fogli tecnici nascosti e protetti per versione del template, tipo di importazione e liste di convalida; non usare macro, collegamenti esterni, formule ottenute da testo utente o contenuto attivo.
- Predisporre menu a discesa Excel per valori chiusi ed enum, inclusi entrata/uscita/trasferimento, stato, frequenza, valuta, tipo di movimento, destinazione immobile e categorie applicabili.
- Quando esiste un workbook aperto, popolare le scelte con i cataloghi correnti validati — conti, categorie, metodi di pagamento, tipi di investimento e tasse — usando identificatori non ambigui. Senza workbook configurato, generare comunque il template con i valori di sistema disponibili e indicare quali riferimenti dovranno essere risolti all’importazione.
- Rappresentare in modo esplicito relazioni e gerarchie tramite chiavi esterne definite dall’utente, ad esempio immobile/registrazioni, investimento/movimenti, pensione/comparti e automobile/costi, senza richiedere UUID ContaMì preesistenti.
- Aggiungere in Impostazioni una sezione **Importazione dati / Data import** con otto azioni di generazione, dialogo nativo di salvataggio e conferma del percorso tramite solo nome file, senza esporre percorsi arbitrari al renderer.
- Mantenere il generatore separato dal repository del workbook autorevole: produce soltanto modelli vuoti e non modifica il file finanziario attivo.

**Criteri di accettazione**

- Dalla Configurazione è possibile generare ciascuno degli otto template anche senza dati personali o connessione di rete.
- Ogni file si apre correttamente in Excel su macOS/Windows e, per quanto supportato, in LibreOffice e Numbers; intestazioni, formati e menu a discesa restano utilizzabili.
- I template contengono tutti i campi necessari al relativo import, distinguono obbligatori e opzionali e includono una versione verificabile dalla futura procedura di importazione.
- I valori selezionabili corrispondono ai cataloghi del workbook al momento della generazione e valori duplicati o ambigui vengono impediti o identificati in modo stabile.
- Template, fixture e documentazione usano esclusivamente dati vuoti o sintetici e non incorporano contenuti del workbook personale.

**Test richiesti:** snapshot strutturali e round-trip Excel per tutti gli otto tipi, convalide dati e menu a discesa, metadati/versione, cataloghi vuoti e popolati, caratteri IT/EN, date e numeri locali, apertura indipendente con Excel/LibreOffice/Numbers dove disponibile, controllo assenza macro/formule/link esterni e test IPC/dialoghi.

**Documentazione:** specifica versionata delle colonne per ciascun template, esempi esclusivamente sintetici, manuali IT/EN, README, MAP, SECURITY_MODEL e note di rilascio.

## M15 — Importazione guidata, validata e atomica

**Obiettivo:** importare automaticamente i template compilati con anteprima, diagnostica per riga e conferma esplicita, senza lasciare il workbook in uno stato parziale o incoerente.

**Dipendenze:** M13 per il catalogo tasse e M14 per i contratti/template versionati. Il preflight limitato introdotto per i file di importazione è stato riusato ed esteso da M9 anche ai workbook autorevoli.

**Attività pianificate**

- Aggiungere per ciascuno degli otto tipi un parser isolato dal dominio che accetta soltanto template supportati, legge valori passivi e valida versione, intestazioni, tipi, limiti, enum, riferimenti e relazioni prima di costruire comandi di dominio.
- Rifiutare macro, collegamenti esterni, formule, fogli inattesi e contenuto attivo; applicare gli stessi limiti preventivi e di schema previsti per l’apertura dei workbook, con errori redatti.
- Presentare un’anteprima senza scritture con numero di righe valide, scartate e in conflitto, più errori localizzati per foglio/riga/colonna e istruzioni correggibili.
- Risolvere cataloghi e chiavi esterne in modo deterministico; valori mancanti, duplicati o ambigui richiedono correzione o mappatura esplicita e non vengono indovinati.
- Definire strategie esplicite per duplicati e record esistenti — ignora, crea nuovo o aggiorna quando l’identità è certa — mostrando l’effetto prima della conferma.
- Convertire l’intero import valido in un’unica trasformazione atomica di `FinanceData`, riusando comandi e regole del dominio per creare collegamenti bidirezionali e impedire doppio conteggio.
- Prima della sostituzione creare backup e verificare la revisione del workbook; in caso di errore nessuna riga viene applicata e l’ultima copia valida resta attiva.
- Mostrare un riepilogo finale riconciliabile per entità create, aggiornate, ignorate e importi principali, senza scrivere dati finanziari nei log.

**Criteri di accettazione**

- Un template valido di ciascuna tipologia può essere importato da Impostazioni e produce gli stessi dati che si otterrebbero tramite inserimenti manuali equivalenti.
- Nessun dato viene scritto prima dell’anteprima e della conferma; annullamento, errore o conflitto lasciano invariato il workbook.
- Righe non valide, riferimenti mancanti e duplicati sono indicati con posizione e motivo, senza importazioni parziali silenziose.
- Le registrazioni collegate compaiono una sola volta nei consuntivi e rispettano liquidità, entrate/uscite, quote condivise, gerarchie pensione/comparti e storico dei beni.
- L’importazione funziona in IT/EN, chiaro/scuro, a 1080 px e con sola tastiera, mantenendo rete bloccata e renderer privo di accesso al filesystem.

**Test richiesti:** import end-to-end sintetico per tutti gli otto tipi; equivalenza con comandi manuali; template vecchio/nuovo o errato; righe duplicate e riferimenti ambigui; formule/macro/link esterni; limiti di dimensione e cardinalità; anteprima/annullamento/conferma; atomicità, backup, rollback e conflitto esterno; round-trip con rollover; Playwright IT/EN e chiaro/scuro.

**Documentazione:** guida di compilazione e importazione IT/EN, matrice errori e recupero, contratti dei template, README, MAP, SECURITY_MODEL, modello di minaccia e note di rilascio.

**Esito implementazione:** completati preflight ZIP limitato, parser per gli otto contratti v1, riferimenti deterministici, tre strategie esplicite per le corrispondenze esatte, anteprima senza scritture con errori riga/colonna e piano opaco mantenuto nel main. La conferma applica una sola trasformazione `FinanceData` tramite comandi di dominio e un solo salvataggio verificato con revisione, backup e rollback; annullamento ed errore non modificano il workbook. Formule, macro, link esterni, oggetti incorporati, fogli o intestazioni inattesi, archivi cifrati/anomali e limiti superati vengono rifiutati prima della scrittura.

## M17 — Filtri e azioni nelle viste di dettaglio

**Obiettivo:** rendere omogenea e più rapida la consultazione delle registrazioni nelle modali di dettaglio e portare l’aggiornamento del valore degli investimenti nel punto in cui l’utente consulta la singola posizione.

**Attività pianificate**

- Aggiungere nella sezione Spese comuni della vista Immobili un filtro testuale per descrizione e un filtro per mese con tutti i dodici mesi e l’opzione per mostrare l’intero anno.
- Aggiungere in Transazioni un pulsante **Azzera filtri / Reset filters** che ripristini insieme descrizione, tipo, categoria, metodo di pagamento e mese.
- Aggiungere nelle modali delle singole automobili i filtri combinabili per descrizione e mese.
- Aggiungere nelle modali dei singoli investimenti i filtri combinabili per descrizione e mese.
- Aggiungere nelle modali dei comparti di Pensione Integrativa i filtri combinabili per descrizione e mese; i raccoglitori pensione continuano ad aggregare i comparti senza duplicarne i movimenti.
- Aggiungere in Spese condivise il filtro per descrizione accanto al filtro per mese già esistente.
- Applicare in tutte le viste la stessa semantica: ricerca testuale senza distinzione tra maiuscole e minuscole, selezione esplicita di tutti i mesi, combinazione dei criteri, reset prevedibile e stato vuoto dedicato quando nessuna registrazione corrisponde.
- Ricalcolare elenchi, conteggi, parziali e totali visibili sul solo insieme filtrato, senza alterare i dati autorevoli o i totali finanziari non filtrati.
- Aggiungere nella modale del singolo investimento il pulsante bilingue **Aggiorna valore / Update value** accanto a **Modifica investimento / Edit investment**, riusando lo stesso comando, la stessa validazione e lo stesso flusso di salvataggio verificato dell’azione già disponibile nella vista principale.
- Conservare leggibilità, ordine del focus e layout in IT/EN, tema chiaro/scuro e alla larghezza minima di 1080 px, inclusi reset, stato disabilitato e assenza di risultati.

**Criteri di accettazione**

- Ogni area prevista filtra correttamente per descrizione, per uno dei dodici mesi o per entrambi i criteri e ripristina l’elenco completo tramite reset; Transazioni azzera in una sola azione tutti e cinque i propri criteri.
- Spese comuni, automobili, investimenti, comparti pensione e Spese condivise mostrano risultati, parziali e stati vuoti coerenti con i filtri attivi.
- **Aggiorna valore** è raggiungibile dalla modale dell’investimento, registra una valutazione tramite il flusso esistente e aggiorna immediatamente controvalore, grafico e riepiloghi senza creare movimenti economici impropri.
- I controlli sono accessibili da tastiera, tradotti e privi di overflow nelle combinazioni IT/EN e chiaro/scuro a 1080 px.

**Test richiesti:** unit test delle funzioni di filtro e dei parziali; test renderer delle cinque aree; regressione dell’aggiornamento valore; Playwright con filtri singoli/combinati/reset, assenza di risultati, focus tastiera e azione **Aggiorna valore** in IT/EN e chiaro/scuro.

**Documentazione:** manuali IT/EN, README se cambia la descrizione delle funzioni e MAP soltanto se vengono introdotti nuovi moduli.

**Esito 2026-07-30:** implementati filtri condivisi e combinabili per descrizione/mese con reset, stato vuoto e parziali coerenti nelle Spese comuni degli immobili, nelle modali di automobili, investimenti e comparti pensione e nelle Spese condivise; in Transazioni **Azzera filtri** ripristina insieme descrizione, tipo, categoria, metodo di pagamento e mese. **Aggiorna valore** è disponibile accanto a **Modifica investimento** nelle modali delle posizioni finali e riusa il flusso di valutazione esistente. Versione applicativa portata a `1.4.0`; aggiornati dizionari IT/EN, demo e test esclusivamente sintetici, README, manuali, MAP e intestazione del modello di sicurezza. La milestone è stata implementata nel commit `9a5b22a` e integrata in `main` dal merge commit `17daf7b`. Gate locale verde: lint, typecheck, 96 test Vitest, build renderer/Electron, controllo documentale, `npm audit` con 0 vulnerabilità e Playwright IT/EN chiaro/scuro a 1080 px con filtri singoli/combinati/reset, stato senza risultati, focus e assenza di overflow. CI verdi sul branch (`30545824846`), su `main` (`30546815701`) e sul tag `v1.4.0` (`30547431560`). Il workflow Release `30547431211` ha completato packaging, ispezione, smoke installato e pubblicazione per macOS ARM64/x64 e Windows x64; gli asset includono DMG, ZIP, installer Windows e `SHA256SUMS.txt`. Il browser integrato non era disponibile nella sessione; il collaudo visuale automatizzato e geometrico Playwright è stato completato.

## M18 — Movimenti di investimenti e pensioni nelle Transazioni

**Obiettivo:** garantire che ogni Versamento o Liquidazione confermato, una tantum o derivato da una ricorrenza, sia rappresentato anche nelle Transazioni tramite un solo collegamento autorevole e senza alterare impropriamente i consuntivi di entrate e uscite.

**Attività pianificate**

- Verificare separatamente i flussi di Versamento e Liquidazione per investimenti ordinari, comparti di Pensione Integrativa, movimenti una tantum e movimenti generati o confermati da piani periodici.
- Correggere il dominio affinché un Versamento crei o aggiorni una Transazione collegata con effetto di cassa `outflow` e una Liquidazione con effetto `inflow`; entrambi restano trasferimenti patrimoniali esclusi dai consuntivi di entrate/uscite correnti.
- Mantenere bidirezionali creazione, modifica, conferma, chiusura e cancellazione: importo, data, descrizione, conto e collegamenti devono restare coerenti senza duplicare il movimento.
- Assicurare che la conferma di una Transazione pianificata da una ricorrenza produca o aggiorni il movimento dell’investimento o del comparto corretto e non una seconda Transazione.
- Verificare il versamento iniziale, i movimenti successivi e le liquidazioni parziali o totali, preservando il calcolo cronologico di cifra investita e controvalore.
- Introdurre una riconciliazione idempotente e coperta da backup per i workbook esistenti che contengono movimenti confermati privi della Transazione collegata; i casi ambigui devono essere segnalati e lasciati invariati, mai indovinati.
- Conservare lo schema v5 se i collegamenti esistenti sono sufficienti; qualunque migrazione o nuovo campo necessario deve essere versionato, validato e documentato prima del salvataggio.

**Criteri di accettazione**

- Ogni nuovo Versamento o Liquidazione di un investimento o comparto compare una sola volta nelle Transazioni e nella relativa vista patrimoniale.
- Movimenti una tantum e periodici seguono la stessa regola; conferma, modifica o cancellazione da una vista mantengono coerente l’altra.
- Liquidità e saldo del conto riflettono correttamente `outflow` e `inflow`, mentre entrate e uscite correnti non vengono gonfiate.
- La riconciliazione dei dati esistenti non modifica importi, date o descrizioni, non crea duplicati ed è ripetibile senza ulteriori scritture.
- Rollover, importazione e round-trip workbook preservano collegamenti e storico.

**Test richiesti:** unit test di dominio per tutte le combinazioni investimento/comparto, Versamento/Liquidazione e una tantum/periodico; test di sincronizzazione bidirezionale, idempotenza e casi ambigui; integration test workbook, backup e round-trip; regressione KPI/liquidità/rollover/importazione; e2e dalle viste Investimenti, Pensione Integrativa, Ricorrenze e Transazioni.

**Documentazione:** manuali IT/EN, README, schema workbook se modificato, MAP e SECURITY_MODEL per ogni cambiamento a persistenza, migrazione o confini di salvataggio.

**Esito 2026-07-30:** implementata una trasformazione di dominio unica per le coppie movimento patrimoniale/Transazione, usata in entrambe le direzioni da investimenti ordinari e comparti pensione. Versamenti e Liquidazioni una tantum, iniziali, importati o derivati da ricorrenze sono trasferimenti con effetto di cassa `outflow`/`inflow`, restano esclusi dai consuntivi correnti e conservano UUID e collegamenti durante modifica, conferma e cancellazione. All’apertura dei workbook v5, una riconciliazione idempotente collega le corrispondenze esatte univoche, crea il solo record mancante, salva con verifica e backup e segnala senza modificare i casi ambigui; non è stata necessaria alcuna migrazione di schema. Versione applicativa portata a `1.5.0`; aggiornati demo sintetica, dizionari IT/EN, manuali, README, MAP, modello di sicurezza e test di dominio, importazione, workbook, rollover e Playwright. La milestone è stata implementata nel commit `a180618` e integrata in `main` dal merge commit `ad57bb0` tramite la PR `#29`. Gate locale verde: lint, typecheck, 109 test Vitest, build renderer/Electron, controllo documentale, `npm audit` con 0 vulnerabilità e Playwright IT/EN chiaro/scuro a 1080 px con verifica dei movimenti una tantum e periodici di investimenti e comparti nelle Transazioni. CI verdi sul branch (`30554793632`), sulla PR (`30554813762`), su `main` (`30555433619`) e sul tag `v1.5.0` (`30556082613`). Il workflow Release `30556082598` ha completato packaging, ispezione, smoke installato e pubblicazione per macOS ARM64/x64 e Windows x64; gli asset includono DMG, ZIP, installer Windows e `SHA256SUMS.txt`, i cui sei checksum corrispondono ai digest pubblicati.

## Patch `1.5.1` — Conti e flussi di cassa degli investimenti

**Obiettivo:** garantire che Versamenti e Liquidazioni incidano sempre sul conto interessato e sui totalizzatori di cassa, restando separati dai consuntivi di redditi e spese correnti.

**Attività**

- Portare il workbook allo schema v6 aggiungendo il conto ai movimenti e ai piani periodici di investimenti/comparti.
- Richiedere il conto nei moduli di Versamento, Liquidazione, versamento iniziale e contribuzione periodica, propagandolo alla Transazione e alla Ricorrenza collegate.
- Migrare i workbook v5 completando i riferimenti mancanti soltanto quando esiste un unico conto attivo; con più conti conservare il dato non assegnato senza indovinare.
- Mostrare in Transazioni Entrate di cassa, Uscite di cassa e saldo includendo i trasferimenti direzionati, mantenendo separati redditi e spese correnti nelle dashboard annuali.
- Includere i saldi iniziali nel saldo filtrato e nel saldo alla data odierna di Transazioni; ignorare nella liquidità e nel rollover i movimenti fuori dall’intervallo di apertura/chiusura del conto.
- Richiedere il conto per i nuovi movimenti di cassa; all’apertura completare i riferimenti storici soltanto quando il conto compatibile con la data è univoco e segnalare gli altri casi.
- Escludere ogni Transazione pianificata dalla liquidità corrente e dal saldo di apertura del rollover.
- Chiudere in modo idempotente i piani rateali attivi già arrivati a zero e mostrare, al passaggio del mouse o al focus sul KPI Rate residue, i piani ancora aperti con conteggio e prossima scadenza.
- Aggiornare con backup e rilettura la copia workbook privata usata per la verifica, senza inserirla in Git o nei test.

**Test richiesti:** migrazione v5→v6 con conto unico e casi non ambigui, propagazione bidirezionale una tantum/periodica, totalizzatori di cassa, saldo iniziale e confini temporali dei conti, riparazione conservativa dei conti mancanti e delle rate a zero, esclusione delle pianificazioni da liquidità e rollover, round-trip workbook, popup accessibile UI IT/EN chiaro/scuro e gate completo.

**Esito 2026-07-31:** implementato lo schema workbook v6 con conto sui movimenti e sui piani periodici di investimenti e comparti pensione. La migrazione v5 e la riparazione all’apertura completano i riferimenti soltanto quando il conto compatibile è univoco, mentre gli altri casi restano esplicitamente non assegnati e vengono segnalati. I trasferimenti direzionati partecipano ai totalizzatori Entrate/Uscite di cassa e alla liquidità del conto senza essere riclassificati come redditi o spese correnti; la liquidità e il rollover ignorano i movimenti fuori dall’intervallo di validità del conto e le pianificazioni. I saldi di Transazioni comprendono il saldo iniziale. I piani rateali attivi già a zero vengono chiusi all’apertura e il KPI Rate residue espone un dettaglio accessibile dei piani aperti. Aggiornati moduli, importazione, demo sintetica, manuali IT/EN, README, MAP e modello di sicurezza. La copia workbook privata è stata migrata con backup, rilettura strutturale e seconda apertura idempotente, senza inserirla in Git o nei test permanenti. Gate locale verde: lint, typecheck, 124 test Vitest, build renderer/Electron, controllo documentale, `npm audit` con 0 vulnerabilità e Playwright IT/EN chiaro/scuro a 1080 px.

**Esito pubblicazione 2026-07-31:** la patch è stata integrata in `main` dal merge commit `57769cb`, taggata come `v1.5.1` e pubblicata tramite il workflow Release `30616791317`; i run CI `30616791362` e `30616791565` sono verdi. La release comprende sei artifact applicativi per macOS ARM64/x64 e Windows x64 più `SHA256SUMS.txt`, tutti accompagnati dai digest SHA-256 registrati da GitHub.

## M20 — Casse, trasferimenti interni e indicatori di perdita

**Obiettivo:** distinguere il denaro contante dai saldi bancari mediante una o più Casse, rappresentare i prelievi come trasferimenti interni e rendere immediatamente visibili le posizioni di investimento o pensione in perdita.

**Attività pianificate**

- Riutilizzare il tipo conto `cash` come Cassa applicativa, separandone creazione, elenco e stato nella vista Impostazioni e consentendo più Casse personali, familiari o aziendali.
- Associare facoltativamente a ogni Cassa un conto di alimentazione predefinito, inteso come preferenza operativa e non come vincolo esclusivo; validare riferimenti, stato e valuta senza introdurre automatismi irreversibili.
- Portare il workbook allo schema v7 aggiungendo il conto destinazione ai trasferimenti interni e il conto di alimentazione alle Casse, con migrazione deterministica dei workbook v6 che non riclassifica né sposta movimenti storici in modo euristico.
- Rappresentare un prelievo o versamento di contante con una sola Transazione di trasferimento: uscita dal conto sorgente ed entrata nella Cassa destinazione, o percorso inverso, senza alterare la liquidità complessiva né i consuntivi di redditi e spese.
- Richiedere una Cassa per i nuovi movimenti con metodo di pagamento Contanti; quando ne esiste una sola può essere proposta automaticamente, mentre con più Casse la scelta resta esplicita.
- Rendere esplicito il conto o la Cassa interessati anche nei flussi collegati di Immobili, Automobile e Spese condivise, preservando la sincronizzazione bidirezionale con le Transazioni.
- Mostrare in Impostazioni il saldo corrente di ciascun conto e Cassa, includendo saldi iniziali, movimenti ordinari, trasferimenti direzionati e trasferimenti interni; applicare la stessa semantica al rollover annuale.
- Mostrare in Panoramica il saldo complessivo delle Casse e dividere i KPI filtrati di Transazioni in due file da tre: Entrate, Uscite e Saldo per i conti, poi gli stessi valori per le Casse.
- Colorare in rosso il controvalore mostrato nei box delle viste Investimenti e Pensione Integrativa quando è inferiore al capitale netto investito, calcolato nel dominio e aggregato correttamente per collettori e comparti.
- Correggere fuori da Git la copia workbook privata indicata dal proprietario, associando alla Cassa unica i soli movimenti in contanti e trasformando gli eventuali prelievi riconoscibili in trasferimenti interni; creare prima una copia recuperabile, verificare rilettura e seconda apertura idempotente e non introdurre nell’app una migrazione automatica di questi dati storici.

**Criteri di accettazione**

- Un movimento in contanti modifica esclusivamente il saldo della Cassa selezionata e non quello del conto bancario associato.
- Un trasferimento conto→Cassa riduce e aumenta dello stesso importo i rispettivi saldi, lasciando invariata la liquidità totale; sorgente e destinazione sono distinte, attive nella data e nella stessa valuta.
- Più Casse possono essere create, chiuse, riaperte e collegate a conti di alimentazione differenti senza perdere lo storico o impedire trasferimenti legittimi da altri conti.
- Il saldo Cassa della Panoramica coincide con la quota di liquidità attribuita alle Casse; i sei KPI di Transazioni applicano gli stessi filtri ma non mescolano saldi iniziali o movimenti tra conti e Casse.
- Workbook v6 e v7 si aprono, migrano e completano il round-trip senza perdita di dati; i movimenti storici ambigui restano invariati e vengono segnalati.
- I valori in perdita sono rossi soltanto quando il controvalore è strettamente minore del capitale netto investito e restano leggibili in italiano/inglese, tema chiaro/scuro e larghezza minima 1080 px.
- La copia workbook privata corretta resta esclusa da Git, fixture, log e servizi remoti ed è accompagnata da backup locale e verifica strutturale.

**Test richiesti:** unit test per effetti sui saldi, KPI filtrati separati, trasferimenti interni, validazione Cassa/metodo, capitale netto e aggregazioni; integration test per migrazione v6→v7, collegamenti, filesystem, backup, rollover e round-trip workbook con soli dati sintetici; regressione importazione e movimenti investimenti/pensione; Playwright IT/EN, chiaro/scuro e 1080 px per creazione Cassa, movimento contante, prelievo, due file di KPI e indicatori di perdita.

**Documentazione:** manuali IT/EN, README, schema workbook, MAP, SECURITY_MODEL, messaggi di migrazione e note di rilascio.

**Esito applicativo 2026-08-01:** implementate Casse multiple separate dai conti, conto di alimentazione predefinito facoltativo, saldi individuali, compatibilità tra metodo di pagamento e conto/Cassa e trasferimenti interni sorgente→destinazione neutrali per la liquidità complessiva. Lo schema workbook è v7 con migrazione conservativa v1–v6; i template di importazione sono v2 e rendono espliciti conto/Cassa e destinazione. Immobili, automobile, ricorrenze, spese condivise, investimenti e comparti propagano il riferimento coerente alle Transazioni. La Panoramica espone il Saldo Cassa; Transazioni separa in due righe i flussi e i saldi filtrati di Conto e Cassa, escludendo dai saldi le righe non assegnate. I box di investimenti, comparti e raccoglitori pensione mostrano in rosso il controvalore inferiore al capitale netto investito. Verifica locale completata con lint, typecheck, 132 test Vitest, build renderer/Electron, controllo documentale, `npm audit` senza vulnerabilità e 3 test Playwright a 1080 px; il collaudo interattivo ha coperto IT/EN e chiaro/scuro, creazione Cassa, prelievo, spesa contanti, riepiloghi separati e indicatori di perdita senza overflow o errori console.

**Esito conversione privata 2026-08-01:** dopo autorizzazione esplicita del proprietario a usare l'adapter Excel locale di ContaMì come fallback, il workbook originale è rimasto intatto ed è stata prodotta una copia separata in schema v7, esclusa da Git. La conversione ha creato la Cassa unica associata all'unico conto bancario, assegnato alla Cassa i movimenti contanti e i relativi record collegati e trasformato soltanto i prelievi riconoscibili in trasferimenti interni. Nessun movimento mancante è stato inventato. Superati rilettura strutturale e seconda apertura idempotente, conservazione dei conteggi, controllo riferimenti e saldi, scansione degli errori formula e verifica visiva locale dei 20 fogli tramite Quick Look e Playwright; dati e anteprime private non sono entrati in fixture, Git o servizi remoti.

**Esito pubblicazione 2026-08-01:** commit `bc9359b` integrato con fast-forward in `main`; CI su `main` (`30704258252`) e sul tag `v1.6.0` (`30704420829`) verdi su macOS e Windows. Il workflow Release `30704420835` ha completato packaging, ispezione, smoke del pacchetto e dell'installazione su entrambe le piattaforme e ha pubblicato sei artifact con `SHA256SUMS.txt`; i digest pubblicati coincidono con il manifesto. Il branch M20 è stato rimosso dopo le verifiche.

## M21 — Competenza e incasso delle rate di affitto

**Obiettivo:** rappresentare separatamente il mese di competenza di una rata di affitto e la data del suo incasso, affinché un pagamento tardivo saldi la rata corretta senza nascondere o anticipare le altre scadenze.

**Attività pianificate**

- Tracciare il flusso completo tra Ricorrenza, Transazione pianificata, registrazione immobile e riepilogo affitti, verificando localmente il caso Pasteur senza inserire dati privati in Git, log o test.
- Definire nel dominio un'identità stabile della rata e distinguere, dove necessario, data di competenza/scadenza e data effettiva di incasso; la liquidità segue l'incasso, mentre lo stato dell'affitto segue la rata di competenza.
- Correggere conferma, modifica, rigenerazione e riconciliazione delle rate affitto affinché un incasso tardivo aggiorni la scadenza originaria invece di consumare o marcare come pagata la rata del mese corrente.
- Conservare UUID e collegamenti bidirezionali tra immobile, ricorrenza e Transazione; impedire duplicati, salti mensili e riassociazione implicita in presenza di casi ambigui.
- Versionare schema e migrazione soltanto se servono nuovi campi persistenti; ogni riparazione automatica deve essere deterministica, idempotente, preceduta da backup e lasciare invariati i casi non univoci.
- Correggere su una copia separata il workbook privato indicato dal proprietario, mantenendo intatto l'originale e verificando rilettura, conteggi, collegamenti, seconda apertura idempotente e resa dei fogli interessati.
- Aggiornare la vista Immobili e gli eventuali dettagli affitto per rendere distinguibili rata dovuta, pagata puntualmente, pagata in ritardo e insoluta, con stringhe IT/EN e accessibilità invariata.

**Criteri di accettazione**

- Nel caso maggio pagato, giugno incassato ai primi di luglio e luglio non pagato, giugno resta visibile come rata saldata in ritardo e luglio resta visibile come insoluta.
- La data dell'incasso tardivo incide sulla liquidità del giorno effettivo senza spostare il mese di competenza della rata né alterare entrate storiche già confermate.
- Conferma, modifica, riapertura, rigenerazione delle pianificazioni e rollover non producono rate mancanti, doppie o associate al mese sbagliato.
- Workbook precedenti continuano ad aprirsi senza perdita dati; riparazioni e migrazioni non indovinano corrispondenze ambigue e una seconda apertura non riscrive il file.
- La copia privata corretta resta esclusa da Git, fixture, log, CI, artifact e servizi remoti ed è accompagnata da una copia recuperabile.

**Test richiesti:** unit test sintetici per pagamenti puntuali, tardivi, anticipati e mancati, confini di mese/anno e più insoluti; test di collegamento Ricorrenza/Transazione/Immobile, idempotenza, migrazione o riparazione, backup, round-trip e rollover; regressione liquidità e dashboard; Playwright IT/EN, chiaro/scuro e 1080 px sul caso giugno/luglio.

**Documentazione:** manuali IT/EN, README, schema workbook se modificato, MAP, SECURITY_MODEL per persistenza/riparazione e note di rilascio.

**Esito applicativo 2026-08-01:** individuata la causa nella precedente sovrapposizione tra data di scadenza/competenza e data effettiva del movimento: un incasso registrato a luglio veniva quindi interpretato come rata di luglio e non lasciava una rata distinta per giugno. Lo schema workbook è stato portato a v8 aggiungendo `dueDate` a Transazioni e Registrazioni immobiliari; la migrazione v1–v7 assegna il campo soltanto alle pianificazioni ancora aperte, per le quali la data precedente è univoca, e non indovina la competenza degli incassi storici confermati. La conferma di un movimento pianificato richiede ora la data effettiva, conserva scadenza, UUID e collegamenti e fa avanzare la ricorrenza alla prima rata ancora aperta. Modificare la competenza riapre la vecchia rata e riconcilia la nuova senza duplicati; le cadenze di fine mese restano ancorate anche attraverso febbraio e il rollover conserva le rate d'affitto insolute con la competenza originaria. La scheda dell'immobile mostra rate pagate, pagate in ritardo, insolute, future o con competenza storica non assegnata; pianificazioni e insoluti restano esclusi da liquidità, consuntivi e grafici degli incassi. Aggiornati demo sintetica, stringhe IT/EN, manuali, README, MAP e modello di sicurezza. Gate locale verde: lint, typecheck, 138 test Vitest, build renderer/Electron, controllo documentale e `npm audit` con 0 vulnerabilità; collaudo Playwright completato a 1080 px in IT/chiaro ed EN/scuro, inclusa la conferma con data effettiva e senza errori console.

**Esito correzione privata 2026-08-01:** il workbook originale è rimasto intatto ed è stata prodotta una copia separata in schema v8, con backup pre-correzione. Applicando esclusivamente la situazione confermata dal proprietario, l'incasso dei primi di luglio è stato associato alla competenza di giugno e la rata di luglio è stata ricostruita come pianificata e insoluta, senza alterare importi o inventare incassi. Dopo un'ulteriore conferma esplicita, i restanti bonifici storici d'affitto privi di competenza sono stati assegnati alla rata dello stesso mese dell'incasso; il caso giugno/luglio è rimasto separato. Superati rilettura strutturale, controllo dei collegamenti, assenza di competenze duplicate o non assegnate, seconda apertura idempotente, scansione degli errori formula e verifica visiva locale; workbook, backup e anteprime private restano esclusi da Git, fixture, CI, artifact e servizi remoti.

## M19 — Cambio tariffa delle ricorrenze

**Obiettivo:** consentire una variazione di importo con decorrenza esplicita, mantenendo immutati lo storico e le scadenze precedenti e aggiornando in modo deterministico tutte le Transazioni ancora programmate dal mese scelto in avanti.

**Attività pianificate**

- Aggiungere alla modifica di una ricorrenza l’azione **Cambia tariffa / Change rate**, con nuovo importo e mese di decorrenza obbligatori; la decorrenza è normalizzata al primo giorno del mese selezionato.
- Persistire una cronologia tariffaria versionata con importo e decorrenza, mantenendo l’importo originario come base, affinché riapertura, rigenerazione delle scadenze e rollover applichino sempre la tariffa corretta.
- Applicare la nuova tariffa soltanto alle Transazioni pianificate e non confermate con data uguale o successiva alla decorrenza; le Transazioni confermate e tutte le occorrenze precedenti restano immutate.
- Aggiornare in posto le Transazioni pianificate già esistenti e rigenerare soltanto quelle mancanti, preservando UUID e collegamenti quando possibile ed evitando duplicati.
- Applicare la stessa regola a servizi, entrate ricorrenti, investimenti periodici, comparti pensione, rate e ogni altro tipo di ricorrenza supportato.
- Per i piani rateali modificare l’importo delle sole rate future senza cambiare il numero di rate residue, la prossima scadenza, la data di fine o lo stato delle rate già confermate.
- Propagare l’importo aggiornato ai record collegati che nasceranno dalla futura conferma, inclusi movimenti di investimento/comparto e spese condivise, senza riscrivere record storici.
- Consentire più cambi tariffa successivi, validandone ordine, importi, date e sovrapposizioni; modifica o annullamento di un cambio futuro deve ricalcolare soltanto le occorrenze non confermate interessate.
- Eseguire ogni cambio in una sola trasformazione atomica con controllo della revisione, backup, rilettura e rollback, mostrando prima della conferma il numero di scadenze future che verranno aggiornate.
- Aggiornare lo schema workbook con una migrazione deterministica dalla v8 alla nuova versione necessaria; i workbook precedenti mantengono l’importo esistente come tariffa base e tutti i record già presenti restano invariati.

**Criteri di accettazione**

- Impostando un nuovo importo da un mese scelto, tutte e sole le scadenze non confermate da quel mese in avanti assumono la nuova tariffa.
- Le scadenze precedenti e ogni Transazione già confermata mantengono l’importo storico, anche dopo riapertura, modifica successiva, rollover o rigenerazione delle pianificazioni.
- Più cambi tariffa vengono applicati in ordine cronologico senza sovrapposizioni, duplicati o salti; la tariffa visibile per ciascuna scadenza è riconciliabile con la cronologia.
- Servizi, investimenti/comparti periodici, entrate, spese condivise e piani rateali conservano collegamenti e semantica finanziaria.
- Annullamento, errore o conflitto esterno lasciano invariato il workbook e l’ultima copia valida resta recuperabile.

**Test richiesti:** unit test su decorrenza mensile, confini anno, più variazioni, modifica/annullamento, importi invalidi e rate residue; integrazione su pianificazione, UUID, collegamenti, migrazione, backup, rollback, riapertura e rollover; regressione M18 per investimenti/pensioni; Playwright IT/EN e chiaro/scuro con anteprima e conferma da tastiera.

**Documentazione:** manuali IT/EN con esempi sintetici prima/dopo la decorrenza, README, schema workbook, MAP, SECURITY_MODEL, messaggi di migrazione e note di rilascio.

**Esito applicativo 2026-08-01:** introdotta la cronologia tariffaria persistente con tariffa base immutabile e una o più variazioni ordinate per mese di decorrenza. **Cambia tariffa / Change rate** mostra il numero di scadenze coinvolte e richiede conferma anche da tastiera; annullamento e validazioni non inviano modifiche. La trasformazione aggiorna in posto soltanto le Transazioni pianificate interessate, conserva UUID, operazioni confermate, rate residue, prossima scadenza e data di fine, e riallinea i record collegati di affitti, investimenti/comparti e spese condivise. Chiusura/riapertura, rigenerazione e rollover riapplicano la cronologia senza duplicati. Lo schema workbook è v9 con il foglio `Recurring Rate Changes`; la migrazione v8→v9 aggiunge una cronologia vuota senza modificare le raccolte esistenti e usa il normale flusso verificato con backup e rollback. Gate locale verde: lint, typecheck, 150 test Vitest, build renderer/Electron, controllo documentale, `npm audit` con 0 vulnerabilità e 4 test Playwright a 1080 px; collaudo UI completato in IT/chiaro ed EN/scuro, inclusi anteprima, conferma da tastiera e assenza di errori console.

## M16 — Pagamenti rateali dell’Automobile

**Obiettivo:** completare il collegamento già abbozzato tra Automobile e Ricorrenze, mantenendo le denominazioni visibili **Automobile / Vehicles** e facendo sì che un eventuale finanziamento del mezzo sia un unico piano rateale coerente, senza duplicati, riferimenti orfani o perdita dello storico.

**Attività pianificate**

- Aggiungere al modulo di creazione/modifica dell’Automobile una sezione facoltativa per il finanziamento con importo rata, frequenza, prossima scadenza, rate residue o data di fine, categoria, metodo di pagamento e conto/Cassa.
- Creare o aggiornare Automobile e relativa Ricorrenza con un solo comando atomico validato; riutilizzare il collegamento `vehicleId` già presente e garantire al massimo un piano rateale attivo gestito dal mezzo.
- Mantenere sincronizzati nome, frequenza, scadenze, rate residue, stato e riferimenti finanziari. Le variazioni successive dell’importo devono riusare la cronologia tariffaria della M19, senza modificare tariffa base o rate confermate.
- Classificare come `installment` le registrazioni Automobile generate dalle scadenze del piano, conservando UUID e collegamenti bidirezionali con le Transazioni durante modifica e conferma.
- Chiudere e riaprire insieme mezzo e piano collegato, eliminando o rigenerando soltanto le pianificazioni pertinenti; definire una cancellazione esplicita che preservi le operazioni confermate e rimuova ogni riferimento orfano.
- Rendere rollover e importazione conservativi: copiare il piano soltanto insieme al mezzo attivo, mantenere rate residue e cronologia tariffaria ed evitare ricorrenze riferite a mezzi assenti.

**Criteri di accettazione**

- Navigazione, titoli e manuali continuano a usare **Automobile** in italiano e **Vehicles** in inglese; non è prevista alcuna rinomina dello schema tecnico o dei fogli esistenti.
- Salvare un mezzo con finanziamento produce una sola Ricorrenza collegata e immediatamente visibile; modifiche ripetute e cambio tariffa non creano duplicati né riscrivono rate confermate.
- Ogni scadenza pianificata o confermata conserva una sola coppia Transazione↔registrazione Automobile classificata come rata, con importo e UUID coerenti.
- Chiusura, riapertura, cancellazione, importazione e rollover preservano lo storico confermato e non lasciano Ricorrenze, Transazioni o registrazioni con riferimenti orfani.
- Il flusso resta accessibile da tastiera e leggibile in tema chiaro/scuro, IT/EN e alla larghezza minima di 1080 px.

**Test richiesti:** unit test del comando atomico mezzo/ricorrenza, unicità del piano, classificazione `installment` e transizioni chiusura/riapertura/cancellazione; integrazione e round-trip workbook; regressione importazione, cambio tariffa M19, rate residue e rollover senza orfani; Playwright di creazione, modifica e riapertura del finanziamento in IT/EN e chiaro/scuro.

**Documentazione:** aggiornamento di manuali IT/EN, README, MAP, schema workbook se necessario, SECURITY_MODEL se cambia il comando persistito e note di rilascio.

**Esito 2026-08-01:** aggiunta nel modulo Automobile la sezione facoltativa per il finanziamento con importo, frequenza, prossima scadenza, rate residue o data di fine, categoria, metodo e Conto/Cassa. Il nuovo comando atomico salva mezzo e piano in un’unica trasformazione, sincronizza il nome, mantiene un solo piano attivo per `vehicleId` e riusa la cronologia tariffaria M19 senza modificare tariffa base o rate confermate. Ogni scadenza genera una sola coppia Transazione↔registrazione Automobile classificata `installment`; chiusura e riapertura agiscono su entrambi, la cancellazione definitiva è bloccata in presenza di storico e la disattivazione del finanziamento conserva le operazioni confermate. Importazione e rollover non mantengono piani riferiti a mezzi assenti o esclusi. Lo schema workbook resta v9 perché i collegamenti persistenti necessari erano già disponibili. Versione applicativa portata a `1.9.0`; aggiornati UI IT/EN, manuali, README, quick start, MAP, modello di sicurezza e specifica import. Gate locale verde: lint, typecheck, 161 test Vitest, build renderer/Electron, controllo documentale, `npm audit` con 0 vulnerabilità e 5 test Playwright a 1080 px, inclusi creazione, modifica, chiusura/riapertura in IT/scuro ed EN/chiaro senza errori console o overflow. Collaudo del proprietario superato. La milestone è stata implementata nel commit `213abbd` e integrata in `main` con fast-forward. CI verdi sul branch (`30716282002`), su `main` (`30716477387`) e sul tag `v1.9.0` (`30716648185`). Il workflow Release `30716648199` ha completato packaging, ispezione e smoke test del pacchetto e dell’installazione su macOS ARM64/x64 e Windows x64; la release pubblicata contiene sei artifact applicativi e `SHA256SUMS.txt`, verificato rispetto ai digest SHA-256 esposti da GitHub.

## M22 — Aggiornamento Node.js e toolchain

**Obiettivo:** aggiornare e rendere coerente la versione minima di Node.js usata da sviluppo, CI e documentazione, così da rimuovere il blocco ricorrente degli aggiornamenti della toolchain e integrare in sicurezza `jsdom` 30.

**Contesto:** la PR automatica Dependabot #45 proponeva `jsdom` da `29.1.1` a `30.0.1`, ma è stata chiusa senza merge perché `jsdom` 30 richiede Node.js `^22.22.2 || ^24.15.0 || >=26`, mentre ContaMì dichiara ancora Node.js `>=22.12.0`. La stessa incompatibilità di versione è già emersa più volte e deve essere risolta alla radice, non rimandata al successivo avviso automatico.

**Attività pianificate**

- Scegliere una baseline Node.js LTS supportata che soddisfi i requisiti delle dipendenze dirette, di Electron e degli strumenti di build su macOS e Windows.
- Allineare `package.json`, lockfile, workflow GitHub Actions, istruzioni operative e ogni altro punto che dichiara o installa Node.js, evitando versioni divergenti tra locale e CI.
- Aggiornare `jsdom` alla versione 30 e revisionare gli aggiornamenti transitivi del lockfile senza incorporare modifiche applicative estranee.
- Verificare compatibilità di Vitest, Playwright, Electron, moduli nativi, packaging e script di release con la nuova baseline.
- Aggiungere un controllo automatico che rilevi quando la versione Node.js configurata nella CI non soddisfa più `engines` o i requisiti delle dipendenze dirette, così da prevenire il ripetersi del problema.
- Riesaminare gli avvisi Dependabot rimasti dopo l’aggiornamento e documentare eventuali blocchi reali invece di lasciare PR automatiche ricorrenti senza una decisione esplicita.

**Criteri di accettazione**

- Installazione pulita e comandi di sviluppo funzionano con la nuova versione minima documentata di Node.js su macOS e Windows.
- `jsdom` 30 è integrato senza errori di engine, regressioni dei test o vulnerabilità introdotte.
- Configurazione locale, CI e manuali indicano la stessa baseline; un disallineamento futuro viene intercettato automaticamente.
- Build e pacchetti conservano sandbox, CSP, blocchi di rete e separazione renderer/main esistenti.

**Test richiesti:** installazione pulita, lint, typecheck, test unitari e di integrazione, build, Playwright, packaging/smoke macOS e Windows, controllo documentale e `npm audit`.

**Documentazione:** aggiornamento di `AGENTS.md`, README, manuali IT/EN, workflow e note di rilascio; `MAP.md` e `SECURITY_MODEL.md` soltanto se cambiano struttura o confini di sicurezza.

**Esito 2026-08-03:** scelta come baseline unica Node.js 24 LTS `24.15.0`, prima versione della linea 24 compatibile con `jsdom` 30; `package.json` limita lo sviluppo alla linea `^24.15.0`, `.node-version` alimenta sia gli ambienti locali sia `actions/setup-node` in CI e i riferimenti IT/EN sono stati allineati. `jsdom` è stato aggiornato a `30.0.1`; un nuovo controllo di preflight usa `semver` per verificare baseline, `engines`, requisiti Node delle dipendenze dirette, workflow e documentazione, impedendo future divergenze. La versione applicativa è `1.10.0`. Installazione pulita e gate Windows con Node `24.15.0` verdi: controllo baseline, lint, typecheck, 161 test Vitest, build renderer/Electron, controllo documentale, 5 test Playwright IT/EN e chiaro/scuro a 1080 px, `npm audit` con 0 vulnerabilità, packaging Windows x64, ispezione `app.asar`, smoke unpacked e ciclo installazione/avvio/rimozione NSIS. Non risultano PR Dependabot aperte; la PR #45 è assorbita dalla milestone. Commit funzionale `89920d6`, PR `#46` e merge commit `22093a7`; CI verdi sul branch e sulla PR (`30802370343`, `30802386874`), su `main` (`30802735364`) e sul tag `v1.10.0` (`30803086034`). Il workflow Release `30803085947` ha completato packaging, ispezione e smoke unpacked/installato su macOS ARM64/x64 e Windows x64; la release stabile pubblicata contiene sei artifact applicativi e `SHA256SUMS.txt`, riconciliato con tutti i digest SHA-256 esposti da GitHub.

## M23 — Landing page bilingue per GitHub Pages

**Obiettivo:** mantenere nella directory pubblicabile `docs/` una presentazione pubblica, statica e bilingue di ContaMì, coerente con l’identità visiva dell’applicazione e distribuibile tramite GitHub Pages.

**Attività pianificate**

- Realizzare una landing page responsive in italiano e inglese, con selettore lingua chiaro e contenuti equivalenti nelle due versioni.
- Riutilizzare la stessa icona di ContaMì e la palette del programma, mantenendo leggibilità, focus tastiera, contrasto e supporto al tema chiaro/scuro.
- Presentare in modo sintetico le funzionalità principali: Panoramica, Transazioni, Immobili, Automobile, Investimenti, Pensione Integrativa, Ricorrenze, Spese condivise, Casse e workbook locale.
- Preparare screenshot e brevi GIF dimostrative esclusivamente con dati sintetici, senza workbook, percorsi o informazioni personali; ottimizzare peso, testo alternativo e fallback statici, rispettando `prefers-reduced-motion`.
- Inserire collegamenti evidenti alla pagina dei download/release e al repository GitHub, con gestione comprensibile del caso in cui una risorsa richieda ancora autenticazione.
- Rendere tutti gli asset e i percorsi compatibili con la pubblicazione GitHub Pages sotto un eventuale sottopercorso, senza dipendenze da CDN, font remoti, telemetria, cookie o servizi di terze parti.
- Configurare la pubblicazione GitHub Pages da `main` + `/docs`, mantenendo anteprima e verifica automatica nella CI generale.

**Criteri di accettazione**

- La pagina viene pubblicata correttamente dal contenuto di `docs/` e funziona anche sotto un percorso di pubblicazione non radice, senza link o asset assoluti rotti.
- Italiano e inglese descrivono le stesse funzionalità; navigazione, cambio lingua, immagini, GIF e link restano utilizzabili da tastiera e su desktop/mobile.
- Icona, colori e tono visivo sono riconoscibili come ContaMì e non richiedono asset remoti.
- I link a download e repository puntano alle destinazioni GitHub corrette; nessun dato reale compare nel codice, nei media o nella cronologia Git.
- Il sito non modifica il modello local-first dell’app e non introduce telemetria, profilazione o capacità di rete nel pacchetto Electron.

**Test richiesti:** build o validazione statica, controllo link e percorsi di pubblicazione, verifica IT/EN, responsive e chiaro/scuro, navigazione tastiera, accessibilità, `prefers-reduced-motion` e ispezione dei media sintetici prima del commit.

**Documentazione:** README con link alla landing e istruzioni di pubblicazione, `MAP.md` per le directory `docs/` e `documents/`, note di manutenzione dei media e aggiornamento di `SECURITY_MODEL.md` per distinguere chiaramente il sito pubblico dall’app desktop senza rete.

**Completamento anticipato 2026-08-04:** creato il branch `milestone/23-landing-page` dalla `main` pulita `1.11.1`, separando fin dall’inizio la consegna web dal versionamento dell’applicazione desktop. La direzione visiva selezionata usa un impianto editoriale coerente con i temi chiaro/scuro e la palette di ContaMì; la pagina statica rileva italiano soltanto quando la lingua del browser inizia con `it`, usa inglese in ogni altro caso e permette un override manuale locale. I collegamenti puntano sempre alla release GitHub più recente e al repository. I media rimangono relativi e locali: screenshot IT/EN chiaro/scuro come poster e dimostrazioni MP4 H.264 ottimizzate, derivate dalle GIF sorgente mantenute fuori da Git. La pubblicazione GitHub Pages usa il contenuto di `docs/` su `main`, mentre la validazione statica resta nel preflight generale. Il collaudo dedicato usa un server HTTP che espone soltanto `docs/`, senza live reload incompatibile con la CSP, e copre rilevamento/persistenza lingua, temi e media localizzati, riproduzione delle demo, focus da tastiera e assenza di overflow mobile. Il confronto visuale con il concept editoriale approvato è stato completato a desktop, tema scuro e mobile: identità, gerarchia e ritmo risultano coerenti; la maggiore estensione verticale è intenzionale per dare a ciascuna delle nove aree una descrizione e una demo completa. La hero usa prospettiva CSS tridimensionale e i media ritagliano a runtime la cornice del sistema operativo senza alterare gli asset sorgente. L’ispezione locale con contact sheet di tutti i 36 poster e di fotogrammi delle 18 demo non ha rilevato nomi personali, percorsi privati o dati finanziari dell’utente. L’ambiente locale Windows del proprietario è aggiornato a Node.js `24.18.1`; i gate locali sono verdi: validazione dei nove set bilingui, lint, typecheck, build renderer/Electron, 184 test Vitest, controllo documentale, `npm audit` con 0 vulnerabilità e 7 test Playwright dedicati alla landing senza errori console, richieste runtime remote o overflow a 1080/1536 px e mobile. La consegna web iniziale è identificata dal tag separato `landing-v1.0.0`, che non attiva il workflow Release desktop. La pubblicazione effettiva viene verificata in CI/Pages dopo l’integrazione in `main`.

**Adeguamento sorgente Pages 2026-08-05:** sul branch `patch/landing-v1.0.1-docs-source` la landing è stata spostata integralmente da `landing/` a `docs/`, con `.nojekyll`; i tre documenti tecnici preesistenti e le note di manutenzione sono stati separati in `documents/`. Il workflow Pages personalizzato è stato rimosso in favore della modalità GitHub **Deploy from a branch**, configurata su `main` + `/docs`; validazione statica e Playwright restano nella CI multipiattaforma. Gate locali Windows verdi con Node.js `24.18.1`: baseline Node, validazione dei nove set bilingui, lint, typecheck, build renderer/Electron, 197 test Vitest, controllo documentale, `npm audit` con 0 vulnerabilità e 7 test Playwright dedicati alla landing in IT/EN e chiaro/scuro, inclusi media, tastiera, mobile e apertura diretta da `docs/index.html`. Il commit `aa5b880` è stato integrato tramite PR `#57` nel merge commit `5fb4314`; CI verdi sul branch (`31014448725`), sulla PR (`31014481205`), su `main` (`31014785080`) e sul tag annotato `landing-v1.0.1` (`31015096299`). La pubblicazione Pages da `main/docs` è verde (`31015833448`) ed è stata riconfermata dopo M11 (`31016224632`); il tag web non ha avviato la Release desktop. Con la successiva chiusura di M10 e M11, la previsione desktop `v1.14.0` è stata ritirata: M23 è completa come release web separata e l’ultima release dell’app resta `v1.13.0`.

**Patch collegamenti ai manuali 2026-08-08:** assegnata la revisione web `landing-v1.0.2` al branch `patch/landing-v1.0.2-manual-links`. La hero e la fascia finale aggiungono una terza CTA che apre `ISTRUZIONI.md` quando la lingua attiva è italiana e `INSTRUCTIONS.md` in inglese. Nella hero, prezzo/piattaforme/licenza e le CTA sono raccolti in una fascia inferiore: i pulsanti seguono l'ordine Download, Istruzioni, GitHub sulla stessa riga a desktop e tornano a capo in modo responsive sotto 981 px. Poiché GitHub Pages pubblica soltanto `docs/`, i link usano destinazioni assolute `blob/main` nello stesso repository e vengono aggiornati localmente insieme alle stringhe, senza fetch automatici, nuove origini di asset, telemetria o modifiche all’app Electron. Validazione statica ed E2E coprono entrambe le destinazioni, ordine e geometria desktop della fascia hero, cambio lingua persistito, temi, tastiera, mobile e assenza di richieste runtime remote. Gate locale verde con Node.js `24.18.1`: preflight completo, 202 test Vitest, build renderer/Electron, CSP rigorosa, controllo di 15 documenti, 7 test Playwright della landing e `npm audit` con 0 vulnerabilità. Il collaudo Playwright CLI ha verificato la fascia in IT/chiaro a 1080 px, EN/scuro a 1080 e 1536 px e mobile a 390 px: nessuna sovrapposizione o eccedenza orizzontale e zero errori/warning console. Il commit `75b1591` è stato integrato tramite PR `#63` nel merge commit `592cc58`; CI verdi sulla PR (`31260886044`), sul branch dopo il rerun di un timeout E2E Windows transitorio e non correlato alla landing (`31260869612`), su `main` (`31261162470`) e sul tag annotato `landing-v1.0.2` (`31261312964`). GitHub Pages ha pubblicato correttamente `main/docs` (`31261162038`); il tag web non ha avviato il workflow Release desktop.

**Dominio personalizzato 2026-09-16:** assegnata la revisione web `landing-v1.0.4` al branch `patch/custom-domain-docs`. L’indirizzo pubblico canonico della landing è `https://contami.glaucosilvestri.it/`. Il file versionato `docs/CNAME` conserva il dominio personalizzato, mentre la distribuzione tecnica continua a usare GitHub Pages da `main` + `/docs`. La documentazione pubblica e operativa deve citare esclusivamente il dominio canonico come URL del sito.

**Patch dominio canonico e sito principale 2026-09-17:** creata dal `main` pulito la patch `1.19.1`, con revisione web `landing-v1.0.5`. La landing dichiara `https://contami.glaucosilvestri.it/` sia come URL canonico HTML sia come origine Open Graph, e i controlli automatici rifiutano eventuali indirizzi pubblici alternativi. Nell’area destra dell’header è presente una casetta che porta a `https://glaucosilvestri.it/`, con nome accessibile localizzato in italiano e inglese, focus da tastiera e resa chiaro/scuro e mobile. La verifica diretta del proprietario è superata e il flusso di pubblicazione è autorizzato.

**Revisione web 2026-12-21 / Website update 21 December 2026.** Il branch `patch/landing-v1.0.6-closed-positions` sposta i report stampabili nelle Funzionalità prima di Impostazioni e import, che chiude la sezione. Novità presenta lo sfondo più scuro e la possibilità di nascondere investimenti e comparti chiusi, con due schermate IT/EN ottenute dai dati dimostrativi. Tag web previsto `landing-v1.0.6`. / The branch moves printable reports into Features, immediately before Settings & import, which remains last. What's new shows the darker background and hide controls for closed investments and pension compartments, with two localized screenshots of demo data. Planned web tag `landing-v1.0.6`.

**Verifiche locali / Local checks.** Validazione statica, otto test browser della landing, controllo visivo desktop e mobile, lint sui sorgenti, controllo tipi, 460 test, build, CSP e audit npm a zero. / Static validation, eight landing browser tests, desktop and mobile visual checks, source lint, type checking, 460 tests, build, CSP, and a clean npm audit.

**Esito locale 2026-09-17:** versione sorgente portata a `1.19.1`; il preflight integrato è verde con baseline Node.js, validazione landing, lint, typecheck, 277 test Vitest in 47 file, build renderer/Electron e CSP rigorosa. Sono inoltre verdi il controllo dei 15 documenti obbligatori, `npm audit` con zero vulnerabilità e tutti i 7 test Playwright dedicati alla landing: il collegamento al sito principale resta sul lato destro dell’header, cambia nome accessibile con la lingua, riceve focus e non introduce overflow a 390 px. Una ricerca su documentazione e sorgenti pubblici non rileva l’indirizzo predefinito di GitHub Pages. Il proprietario ha completato la verifica diretta e autorizzato commit, merge, tag, push e rimozione del branch.

## M24 — Saldi filtrati puri e totali odierni separati

**Obiettivo:** rendere immediatamente confrontabili sia il risultato economico del sottoinsieme filtrato sia la situazione assoluta di Conto e Cassa alla data odierna, evitando che i saldi iniziali alterino il significato di un filtro.

**Comportamento previsto**

- Senza filtri attivi, i KPI **Saldo Conto** e **Saldo Cassa** comprendono i rispettivi saldi iniziali e tutti gli effetti delle righe dell’anno mostrate dalla vista, incluse le pianificazioni come già previsto dai KPI superiori.
- Quando è attivo almeno uno tra testo, tipo, categoria, metodo di pagamento o mese, gli stessi KPI escludono ogni saldo iniziale e mostrano il netto puro delle sole righe corrispondenti.
- **Entrate** e **Uscite** filtrate continuano a usare lo stesso insieme visibile e i trasferimenti interni restano attribuiti in modo opposto a Conto e Cassa.
- **Totali alla data odierna** usa sempre tutte le Transazioni confermate dall’inizio dell’anno fino a oggi, senza dipendere dai filtri, dalle righe future o dalle pianificazioni.
- La fascia odierna espone due righe distinte, Conto e Cassa, ciascuna con entrate, uscite e saldo comprensivo dei saldi iniziali disponibili entro la data odierna.
- La trasformazione resta nel dominio puro; non cambiano schema workbook, migrazioni, persistenza, IPC, preload, rete o capacità del renderer.

**Criteri di accettazione**

- Applicando qualunque filtro, il saldo mostrato coincide con entrate meno uscite del solo sottoinsieme e non incorpora saldi iniziali di Conto o Cassa.
- Azzerando tutti i filtri, i saldi iniziali tornano inclusi nei KPI e sono indicati nel dettaglio del riquadro.
- Modificare o azzerare i filtri non cambia nessuno dei sei valori odierni; i due saldi odierni si riconciliano con saldo iniziale più movimenti confermati attribuiti al rispettivo gruppo.
- Italiano/inglese, tema chiaro/scuro e larghezza minima 1080 px restano leggibili, senza overflow e con gruppi accessibili separati.

**Test richiesti:** unit test di dominio per inclusione/esclusione esplicita dei saldi iniziali; regressione renderer su filtro attivo/azzerato e invarianza dei totali odierni; suite completa; Playwright CLI IT/EN, chiaro/scuro e 1080 px con dati sintetici; lint, typecheck, build, controllo documentale e `npm audit`.

**Documentazione:** `PLAN.md`, README, manuali IT/EN, quick start, MAP e SECURITY_MODEL; versione applicativa sorgente `1.14.0`. Nessun workbook privato, screenshot allegato o dato reale viene copiato in test, fixture o artifact.

**Esito locale 2026-08-08:** creato il branch `milestone/24-transaction-balance-summaries` dalla `main` pulita e portata la versione sorgente a `1.14.0`. Il dominio espone la scelta esplicita di includere il saldo iniziale nel saldo calcolato; la vista la disattiva quando esiste almeno un filtro e usa invece tutte le righe non filtrate, confermate e comprese tra inizio anno e data odierna per i due riepiloghi assoluti Conto/Cassa. Aggiunte stringhe IT/EN, layout accessibile e regressioni sintetiche di dominio e renderer; README, manuali, quick start, MAP e modello di sicurezza sono allineati. Durante il gate `npm audit` ha segnalato due nuove vulnerabilità high transitive, risolte con i soli aggiornamenti compatibili `js-yaml 4.3.1` e `nanoid 3.3.18`; l’audit finale è a 0 vulnerabilità. Gate locale verde su Node.js `24.18.1`: lint, typecheck, 202 test Vitest, build renderer/Electron, controllo documentale, CSP rigorosa e 9 test Playwright automatici. Il collaudo Playwright CLI con dati sintetici ha verificato filtro Carta+agosto, reset, invarianza dei sei totali odierni, IT/chiaro ed EN/scuro a 1080 px, assenza di overflow orizzontale ed errori/warning console. Non sono stati usati né modificati workbook o screenshot privati. Al termine del gate locale restavano da eseguire CI macOS/Windows, packaging, checksum e release, successivamente completati come registrato di seguito.

**Pubblicazione 2026-08-08:** commit funzionale `9970652`, PR `#61` e merge commit `556bad1`. CI macOS/Windows verdi sul branch (`31254922399`), sulla PR (`31254932709`), su `main` (`31255066780`) e sul tag annotato `v1.14.0` (`31255255530`); Pages da `main/docs` verde (`31255066437`). Il workflow Release `31255255533` ha completato preflight, packaging, ispezione e smoke installato su macOS e Windows, pubblicando sei artifact applicativi non firmati e `SHA256SUMS.txt`. I sei checksum del file sono stati riconciliati con i digest SHA-256 calcolati da GitHub. M24 e la release desktop `v1.14.0` sono completate.

## Patch 1.14.1 / landing-v1.0.3 — Trasparenza dell’icona

**Obiettivo:** eliminare gli angoli neri visibili quando l’icona ContaMì viene mostrata senza la maschera applicata dal sistema operativo, in particolare nella landing pubblica e nel DMG macOS.

**Comportamento previsto**

- `assets/icon.png` resta la sorgente canonica condivisa dal packaging macOS e conserva dimensioni e contenuto grafico, ma usa un canale alpha reale con angoli completamente trasparenti.
- `docs/assets/contami-icon.png` resta una copia byte-identica della sorgente canonica, così favicon, testata e footer della landing non possono divergere dall’icona distribuita.
- L’ICO Windows già trasparente e l’aspetto dell’icona dell’app restano invariati.
- La validazione statica decodifica il PNG senza dipendenze esterne, verifica formato RGBA, dimensioni, centro opaco, quattro angoli trasparenti e identità tra copia pubblica e sorgente.

**Test richiesti:** validazione landing, lint, typecheck, suite Vitest, build, controllo documentale, `npm audit`, Playwright landing IT/EN chiaro/scuro e packaging DMG macOS con ispezione dell’asset generato.

**Esito locale 2026-08-08:** sostituito il PNG RGB opaco condiviso da landing e packaging macOS con una versione RGBA delle stesse dimensioni e con angoli trasparenti; l’ICO Windows, già corretto, è rimasto invariato. La validazione statica rifiuta ora copie landing diverse dalla sorgente canonica, PNG senza RGBA, dimensioni inattese, centro non opaco o uno dei quattro angoli non trasparente. Gate locale verde su Node.js `24.18.1`: lint, typecheck, 202 test Vitest, build renderer/Electron, controllo di 15 documenti, `npm audit` con 0 vulnerabilità e 7 test Playwright della landing. Il collaudo Playwright CLI ha verificato IT/chiaro ed EN/scuro a 1080 px senza spigoli neri, warning console o richieste remote. Dopo un’installazione pulita delle dipendenze per rimuovere copie locali duplicate dentro `node_modules`, il packaging macOS ARM64 non firmato ha prodotto ZIP e DMG; il volume montato in sola lettura contiene una copia byte-identica del PNG canonico e usa lo stesso `icon.icns` trasparente per volume e applicazione, con angoli alpha zero nella variante 1024 px.

**Pubblicazione 2026-08-08:** i commit `eb94ba6` e `c594dff` sono stati integrati con fast-forward in `main`; la CI `31264986444` è verde su macOS e Windows e il deploy Pages `31264985917` è completato. I tag annotati `v1.14.1` e `landing-v1.0.3` puntano a `c594dff`. Il workflow Release `31265133645` ha completato preflight, packaging, ispezione e smoke del pacchetto e dell'installazione su entrambe le piattaforme, pubblicando sei artifact applicativi non firmati e `SHA256SUMS.txt`. I sei checksum del manifesto coincidono riga per riga con i digest SHA-256 calcolati da GitHub sugli asset pubblicati.

## M25 — Report immobili per proprietari

**Obiettivo:** produrre per ogni immobile un resoconto bilingue, chiaro e riconciliabile con il workbook, stampabile tramite il dialogo di sistema o salvabile localmente in PDF per la condivisione con il comproprietario.

**Comportamento previsto**

- Dalla scheda del singolo immobile l’utente sceglie **Anno corrente** oppure **Intera storia**, indica i nomi dei due proprietari e avvia **Stampa** o **Salva PDF**. Le quote percentuali derivano sempre da `ownershipShare` e dal suo complemento, senza duplicare o modificare i dati autorevoli.
- Il report è diviso in sezioni autonome: immobile e periodo, sintesi entrate/uscite, ripartizione per proprietario, andamento dei costi, movimenti di condominio, utenze, previsioni fino a fine anno, valore di mercato e movimenti economici inclusi.
- Per l’anno corrente entrate, uscite, condominio, costi/consumi di elettricità, gas, telefono/internet e acqua e valore di mercato sono raggruppati mese per mese. Il valore di mercato mensile usa l’ultima valutazione disponibile alla fine del mese e non inventa variazioni future.
- Per l’intera storia le stesse grandezze sono raggruppate anno per anno, riusando i consuntivi `Property History` per gli anni archiviati e le registrazioni confermate per l’anno attivo. Il documento distingue esplicitamente aggregati storici e righe puntuali ancora disponibili.
- Le spese previste comprendono soltanto Transazioni `expense` pianificate e collegate all’immobile, con scadenza dalla data locale odierna al 31 dicembre dell’anno attivo; righe confermate, entrate e movimenti non collegati sono esclusi. Il totale previsto resta separato dal consuntivo e confluisce anche nel totale proiettato di fine anno.
- Totale consuntivo, totale previsto e totale proiettato mostrano al centesimo la quota personale e quella del comproprietario. Importi e percentuali restano riconciliabili con i totali di sezione.
- Il PDF usa solo HTML/CSS e grafica vettoriale generati localmente, senza script, font o asset remoti. Ogni testo proveniente dal workbook o dal modulo viene sottoposto a escaping; il renderer invia soltanto UUID immobile, periodo, lingua, azione e nomi limitati, mai percorsi.
- Il percorso PDF viene scelto esclusivamente da un dialogo nativo nel main process; al renderer torna soltanto annullamento o nome base del file. La stampa usa il dialogo di sistema e lo stesso documento già validato. Nessun report viene inserito nel workbook, nei backup o nei log.
- Per mantenere un budget esplicito, ciascuna tabella di dettaglio include al massimo 2.000 righe ordinate cronologicamente e segnala l’eventuale troncamento; aggregazioni e totali continuano a usare l’intero insieme validato.
- Non cambiano schema workbook, migrazioni o adapter Excel/Numbers. Il dominio espone soltanto trasformazioni pure; servizio PDF, IPC/preload e renderer restano separati.

**Criteri di accettazione**

- Con dati sintetici, i totali di entrate, uscite, condominio, utenze, consumi, previsioni e quote coincidono con le righe/aggregati origine, senza doppio conteggio delle coppie Property Entry↔Transaction.
- Anno corrente produce dodici periodi mensili; intera storia produce un periodo per ogni anno disponibile e non perde i consuntivi ereditati dal rollover.
- Elettricità usa kWh, gas e acqua m³, telefono/internet il solo costo; periodi privi di dati restano leggibili e non vengono rappresentati come misurazioni inventate.
- Il valore di mercato usa acquisto, valutazioni e valori annuali disponibili in ordine temporale; la quota patrimoniale dei proprietari resta distinta dal valore totale dell’immobile.
- Stampa e salvataggio PDF funzionano su macOS e Windows, mantengono intestazione, piè di pagina, numeri pagina, tabelle e grafici leggibili e non espongono percorsi al renderer.
- Dialogo, stati caricamento/disabilitato/errore, focus tastiera e azioni sono leggibili in IT/EN, tema chiaro/scuro e a larghezza minima 1080 px.
- Nessun workbook, report o dato privato entra in Git, test, screenshot, log o artifact.

**Test richiesti:** unit test delle aggregazioni mensili/annuali, quote, carry-forward del valore, consuntivi storici, previsioni e limiti; test HTML per escaping e sezioni IT/EN; test IPC e servizio main per dialoghi, nomi file redatti, stampa/salvataggio e cancellazione; rendering di PDF sintetici con estrazione testo e ispezione visuale delle pagine; test renderer e Playwright CLI IT/EN, chiaro/scuro e 1080 px; lint, typecheck, suite completa, build, controllo documentale e `npm audit`.

**Documentazione:** `PLAN.md`, README, manuali IT/EN, quick start, MAP e SECURITY_MODEL; versione applicativa sorgente `1.15.0`. La milestone non autorizza pubblicazione di report reali né modifica dei dati utente.

**Avvio 2026-08-22:** creato il branch `milestone/25-property-owner-reports` dalla `main` pulita `v1.14.1`. Il perimetro è read-only rispetto al workbook e non introduce rete, telemetria, servizi remoti o persistenza di nomi dei proprietari.

**Esito locale 2026-08-22:** implementati trasformazione di dominio, documento HTML/CSS bilingue, finestra Electron isolata, stampa, salvataggio PDF atomico, canale IPC ristretto, dialogo renderer e documentazione. La verifica con soli dati sintetici ha superato `npm run lint`, `npm run typecheck`, 215 test Vitest in 43 file, `npm run build`, `node scripts/check-required-docs.mjs`, `npm audit` con zero vulnerabilità e tutti gli 11 test Playwright a 1080 px. Il workflow Playwright CLI ha controllato manualmente IT/EN e chiaro/scuro. Due PDF A4 sintetici, corrente IT e storico EN, sono stati estratti e ispezionati pagina per pagina: entrambi hanno tre pagine, nessun JavaScript e nessuna pagina bianca residua. Restano intenzionalmente esterni a questo esito locale packaging su macOS/Windows, ispezione `app.asar`, smoke degli artifact, firma, tag e pubblicazione della release.

**CI 2026-08-22:** aperta la PR `#71`; le esecuzioni definitive `32589662261` e `32589664386`, attivate rispettivamente da push e pull request sull'ultimo commit del branch, hanno completato con esito verde i job Quality su macOS e Windows, inclusi preflight, Playwright applicazione/landing e audit.

**Pubblicazione 2026-08-23:** la PR `#71` è stata integrata in `main` dal merge commit `f8db441`; la CI `32601241937` è verde su macOS e Windows e Pages `32601241838` è completato. Il tag annotato `v1.15.0` punta allo stesso merge e la relativa CI `32601428740` è verde su entrambe le piattaforme. Il workflow Release `32601428746` ha completato preflight, packaging, ispezione di `app.asar`, smoke del pacchetto e smoke installato su macOS ARM64/x64 e Windows x64, pubblicando sei artifact applicativi non firmati più `SHA256SUMS.txt`. Tutti i sei digest ricalcolati dai file pubblicati coincidono con il manifesto e tutti i sette file, manifesto incluso, coincidono con i digest SHA-256 registrati da GitHub. M25 e la release desktop `v1.15.0` sono completate.

## M26 — Riconciliazione del capitale investito e riepiloghi dei movimenti

**Obiettivo:** rendere affidabile e auditabile la modifica di Versamenti e Liquidazioni e mostrare separatamente le componenti che determinano il capitale netto di investimenti e pensioni integrative.

**Attività pianificate**

- Riprodurre localmente il problema segnalato usando il workbook privato soltanto in lettura e copie tecniche temporanee, senza inserirlo in Git, fixture, log, screenshot, servizi remoti o artifact.
- Tracciare il flusso completo di creazione e modifica tra `Investment Entry` e `Transaction`, incluse posizioni ordinarie, comparti pensione, versamento iniziale, movimenti successivi e liquidazioni.
- Correggere la trasformazione di dominio affinché ogni modifica aggiorni in posto la stessa coppia UUID bidirezionale, senza creare righe aggiuntive, lasciare il vecchio effetto di cassa o moltiplicare il capitale investito.
- Rendere conservativa e idempotente la gestione di collegamenti storici mancanti o incoerenti: riutilizzare soltanto corrispondenze esplicite o esatte e univoche, segnalare le ambiguità e non indovinare associazioni.
- Definire una trasformazione pura unica per quattro grandezze: capitale iniziale, versamenti successivi, liquidazioni e saldo netto tra capitale versato e liquidato. Le sole righe confermate partecipano ai totali; valutazioni e pianificazioni restano escluse.
- Mostrare i quattro riepiloghi nella pagina Investimenti e nel dettaglio di ogni posizione finale; aggregare senza doppio conteggio eventuali gruppi di investimento.
- Mostrare gli stessi quattro riepiloghi nella pagina Pensione Integrativa, nel dettaglio di ogni comparto e, per i raccoglitori, come somma dei soli comparti finali.
- Mostrare nel box Patrimonio netto della Panoramica anche il valore al netto degli immobili, calcolato sottraendo la quota immobiliare già inclusa nel totale.
- Aggiungere tutte le nuove stringhe in italiano e inglese, mantenendo stati vuoto/errore/caricamento/disabilitato, focus tastiera, temi chiaro/scuro e leggibilità a 1080 px.
- Conservare schema workbook v9, IPC, preload, rete e confini del renderer se i campi persistenti esistenti risultano sufficienti; qualsiasi migrazione necessaria dovrà essere prima versionata e documentata.

**Criteri di accettazione**

- Modificare ripetutamente importo, data, descrizione, tipo, categoria, metodo o Conto/Cassa di un Versamento o di una Liquidazione conserva una sola `Investment Entry` e una sola `Transaction` collegate dagli stessi UUID.
- Dopo ogni modifica, il capitale investito e il saldo del Conto/Cassa cambiano soltanto per il delta tra vecchio e nuovo movimento; redditi e spese correnti restano invariati perché il movimento continua a essere un trasferimento patrimoniale.
- Il capitale iniziale corrisponde al primo Versamento confermato disponibile per data della posizione, con ordinamento deterministico. Quando un anno chiuso conserva soltanto il consuntivo aggregato di `Investment History`, il totale Versamenti del primo consuntivo disponibile è l'unica granularità storica autorevole e costituisce il capitale iniziale; gli altri Versamenti confluiscono nei versamenti successivi, le Liquidazioni sono mostrate positive e il saldo netto coincide con capitale iniziale più versamenti successivi meno liquidazioni, senza azzeramenti intermedi impliciti.
- I totali della pagina Investimenti coincidono con la somma delle sole posizioni finali non pensionistiche; i totali pensione coincidono con la somma dei comparti finali e i raccoglitori non duplicano i figli.
- Il valore secondario del box Patrimonio netto coincide con patrimonio netto meno valore immobili e non modifica alcun dato persistito.
- I movimenti pianificati e le valutazioni non alterano le quattro grandezze. Casi storici ambigui restano invariati e producono una segnalazione redatta.
- Il workbook privato usato per la diagnosi rimane intatto; eventuali correzioni dei dati reali richiedono una copia recuperabile, rilettura, controllo conteggi/collegamenti e seconda apertura idempotente.

**Test richiesti:** unit test sintetici per modifiche ripetute da entrambe le viste, cambio Versamento↔Liquidazione, delta di capitale e liquidità, pianificazioni e aggregazioni investimento/pensione; integration test di round-trip workbook e riconciliazione idempotente; regressione rollover e importazione; Playwright CLI IT/EN, chiaro/scuro e 1080 px su pagina e dettagli; `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node scripts/check-required-docs.mjs` e `npm audit`.

**Documentazione:** `PLAN.md`, README, manuali IT/EN, quick start e MAP se viene introdotto un nuovo modulo; `SECURITY_MODEL.md` soltanto per cambi a schema, salvataggio, riconciliazione, IPC o altri confini di sicurezza. Versione applicativa prevista `1.16.0`.

**Avvio 2026-08-29:** creato il branch `milestone/26-investment-capital-reconciliation` dalla `main` pulita. La prima attività in corso è la diagnosi e correzione della modifica dei movimenti collegati; i quattro riepiloghi saranno implementati dopo la regressione sul capitale e sui saldi.

**Diagnosi e prima correzione 2026-08-29:** il workbook privato è stato analizzato localmente in sola lettura tramite una copia tecnica temporanea, senza inserirne dati, percorsi o valori nelle fixture permanenti. Le coppie Movimento investimento↔Transazione risultano univoche, reciproche e prive di duplicati o collegamenti orfani. La causa operativa riprodotta è nei movimenti storici importati anteriori all'intervallo del Conto/Cassa conservato nel workbook: ogni correzione veniva rifiutata dalla validazione temporale, inducendo a ridatare o reinserire il movimento e quindi a sommare nuovamente capitale ed effetto di cassa. La trasformazione di dominio consente ora di correggere in posto questi record soltanto mantenendo invariati investimento, data, metodo e Conto/Cassa originari; esistenza del metodo, valuta e compatibilità del conto vengono ricontrollate, mentre riferimenti nuovi o spostati fuori intervallo restano vietati. Test unitari sintetici coprono correzioni ripetute, UUID e conteggi stabili, inversione Versamento↔Liquidazione, delta di capitale/liquidità e rifiuto dei nuovi riferimenti storici invalidi; un test d'integrazione copre salvataggio, backup e round-trip `.xlsx`. Il workbook privato originale non è stato modificato. I quattro riepiloghi restano la seconda fase di M26.

**Verifica prima fase 2026-08-29:** completati con esito verde `npm run lint`, `npm run typecheck`, 219 test Vitest in 43 file, `npm run build`, `node scripts/check-required-docs.mjs` e `npm audit` con zero vulnerabilità. Non essendoci modifiche UI in questa prima fase, il collaudo Playwright IT/EN e chiaro/scuro resta associato alla seconda fase dei quattro riepiloghi.

**Esito seconda fase 2026-08-29:** implementata una trasformazione pura condivisa per capitale iniziale, versamenti successivi, liquidazioni e saldo, con continuità sui consuntivi annuali e aggregazione delle sole posizioni finali attive. I quattro valori sono visibili nella pagina, nelle schede e nei dettagli di Investimenti e Pensione Integrativa, inclusi raccoglitori e comparti; il box Patrimonio netto mostra inoltre il valore esclusi gli immobili. La correzione di un dettaglio storico aggiorna per delta anche l'eventuale consuntivo `Investment History`, mentre schema workbook v9, IPC, preload e rete restano invariati. Con soli dati sintetici sono verdi `npm run lint`, `npm run typecheck`, 224 test Vitest in 43 file, `npm run build`, `node scripts/check-required-docs.mjs` e `npm audit` con zero vulnerabilità. Il workflow Playwright CLI ha verificato Panoramica, Investimenti, dettaglio investimento, Pensione Integrativa e comparti a 1080 px in italiano/tema chiaro e inglese/tema scuro, senza overflow orizzontale o errori console. Il workbook privato originale non è stato modificato.

**Estensione richiesta 2026-08-29 — correzioni manuali e andamento:**

- Nella modifica da Transazioni di un Versamento o di una Liquidazione collegati, presentare il normale tipo Uscita/Entrata e nascondere la scelta tecnica dell'effetto di cassa. Il dominio continua a salvarli come trasferimenti patrimoniali `outflow`/`inflow`, quindi restano esclusi da redditi e spese correnti e non possono diventare per errore trasferimenti interni neutri.
- Aggiungere nei blocchi delle singole posizioni finali di Investimenti e dei comparti pensione un'azione **Correzione** con data, direzione, importo, descrizione e note. Una correzione aumenta soltanto Versamenti successivi oppure Liquidazioni e il relativo saldo; non crea Transazioni, non modifica liquidità o controvalore e resta riconoscibile nel dettaglio.
- Distinguere persistentemente le correzioni dai movimenti reali, validarle come record privi di categoria, metodo, Conto/Cassa e `transactionId`, conservarle nel passaggio d'anno senza incorporarle una seconda volta nei consuntivi e migrare in modo deterministico i workbook precedenti.
- Mostrare accanto al valore attuale delle singole posizioni una freccia verso l'alto o verso il basso quando l'ultima valutazione disponibile è rispettivamente maggiore o minore della precedente; valori uguali o meno di due rilevazioni non mostrano indicatori.
- Conservare l'unico canale IPC `execute`, il renderer isolato e i blocchi di rete; aggiornare schema workbook, manuali IT/EN, README, quick start, MAP e SECURITY_MODEL.

**Criteri di accettazione dell'estensione:** una correzione non produce né riconcilia una Transazione, non cambia saldi o controvalore, confluisce soltanto nei quattro riepiloghi ed è preservata da salvataggio, riapertura e rollover. La modifica di una Transazione collegata non espone più l'opzione Neutro tra conti e conserva UUID, investimento, verso di cassa e validazioni del conto. Le frecce confrontano soltanto valutazioni confermate e consuntivi storici canonici, sono accompagnate da testo accessibile e restano leggibili in IT/EN, chiaro/scuro e a 1080 px.

**Test dell'estensione:** unit test per validazione, assenza della Transazione, totali, controvalore, liquidità, cancellazione, trend e rollover; migrazione e round-trip workbook sintetico; regressione della modifica da Transazioni; Playwright CLI sui tre flussi e preflight completo previsto da `AGENTS.md`.

**Esito dell'estensione 2026-08-29:** la modifica da Transazioni di Versamenti e Liquidazioni usa ora il modulo standard Uscita/Entrata, mantiene fisso l'investimento collegato e traduce il dato nel trasferimento patrimoniale corretto senza esporre l'effetto neutro. Le singole posizioni e i comparti pensione dispongono dell'azione Correzione: i nuovi record espliciti incrementano soltanto Versamenti successivi o Liquidazioni, non hanno campi di pagamento o collegamenti a Transazioni e non cambiano liquidità, controvalore o grafico del valore. Le correzioni restano distinguibili, modificabili e cancellabili nel dettaglio e sono preservate una sola volta dal rollover. Lo schema corrente è v10, senza nuove colonne; la migrazione v9→v10 conserva integralmente record e cronologia tariffaria. Le schede delle posizioni finali mostrano inoltre una freccia accessibile in aumento o diminuzione confrontando le ultime due osservazioni canoniche, mentre raccoglitori, valori invariati e serie insufficienti non mostrano indicatori. Con soli dati sintetici sono verdi `npm run lint`, `npm run typecheck`, 234 test Vitest in 43 file, `npm run build`, `node scripts/check-required-docs.mjs`, `npm audit` con zero vulnerabilità e tutti gli 11 test Playwright automatici. Il workflow Playwright CLI ha verificato in italiano/tema chiaro e inglese/tema scuro, a 1080 px, il modulo standard della Transazione collegata, entrambe le direzioni di Correzione, Investimenti, comparti pensione e frecce sia in salita sia in discesa; non sono emersi overflow orizzontali o errori console. Il workbook privato originale non è stato modificato.

**Correzione di riconciliazione 2026-08-29:** la verifica locale in sola lettura ha rilevato un comparto con Versamento storico confermato ma componente Versamenti pari a zero nel consuntivo annuale dello stesso anno. La trasformazione scartava l'intero dettaglio in presenza di qualsiasi consuntivo e mostrava quindi capitale investito zero. La riconciliazione è ora distinta per direzione: una componente annuale positiva resta autorevole e sopprime i dettagli omologhi, mentre una componente assente o zero usa i movimenti confermati disponibili senza influire sull'altra direzione. Una regressione interamente sintetica copre il caso su comparto e raccoglitore pensione, inclusa la prevenzione del doppio conteggio. Sono verdi lint, typecheck, build, controllo documentale, audit senza vulnerabilità, 235 test Vitest in 43 file e tutti gli 11 test Playwright automatici. Il workbook privato è rimasto invariato.

**Integrazione e pubblicazione 2026-08-29:** il commit funzionale `98fbbb4` è stato verificato sul branch dalla CI `33256948662` e nella PR `#73` dalla CI `33257122548`, entrambe verdi su macOS e Windows. La PR è stata integrata in `main` dal merge commit `6e5b66c`; Pages `33257292251` e la CI di `main` `33257292723` sono verdi. Il tag annotato `v1.16.0` punta allo stesso merge; la CI del tag `33257447026` e il workflow Release `33257446996` hanno completato con successo qualità, packaging, ispezione e smoke test su macOS ARM64/x64 e Windows x64. La release pubblicata contiene sei artifact applicativi più `SHA256SUMS.txt`: tutti i file sono stati scaricati in streaming, i digest SHA-256 sono stati ricalcolati senza conservarne copie locali e coincidono sia con il manifesto sia con i digest registrati da GitHub. M26 e la release desktop `v1.16.0` sono completate.

## M27 — Rendimenti percentuali di investimenti, pensioni e immobili locati

**Obiettivo:** mostrare rendimenti percentuali mensili e annuali riconciliabili con i dati locali per ogni investimento, comparto di pensione integrativa e immobile in affitto, distinguendo la performance finanziaria depurata dai flussi dal rendimento locativo netto.

**Definizioni di calcolo**

- Per investimenti e comparti, calcolare il rendimento mensile con il metodo Modified Dietz: `R = (Vf - Vi - ΣF) / (Vi + Σ(w × F))`, dove i Versamenti sono flussi positivi, le Liquidazioni flussi negativi e il peso `w` rappresenta la quota di periodo per cui ciascun flusso è rimasto investito. Il risultato è una stima del rendimento time-weighted che non trasforma nuovi Versamenti o Liquidazioni in guadagni o perdite.
- Usare soltanto movimenti e valorizzazioni confermati. Pianificazioni e Correzioni M26 sono escluse dai flussi di rendimento: le prime non sono ancora avvenute, le seconde rettificano la base contabile ma non rappresentano denaro entrato o uscito né modificano il controvalore.
- Calcolare ogni punto mensile fra l’ultima valorizzazione confermata del mese e l’osservazione precedente, applicando Modified Dietz all’intervallo effettivo fra le due date. Il primo Versamento all’apertura costituisce capitale iniziale con peso pieno e non un flusso di rendimento. Due mesi consecutivi con osservazioni producono un punto coperto anche se le date non coincidono con il fine mese. Mesi privi di valutazione restano lacune esplicite e l’eventuale intervallo successivo su più mesi è parziale; la linea può collegare i punti disponibili ai lati senza interpolare prezzi, assegnare un valore al mese mancante, annualizzare o mostrare `0%` in assenza di misurazione.
- Ottenere il rendimento annuale di investimenti e comparti collegando geometricamente i rendimenti mensili coperti: `(Π(1 + Rm)) - 1`. Un anno incompleto deve essere indicato come parziale/YTD; un anno con lacune non può apparire come rendimento completo. Quando il dettaglio non è più disponibile, ricavare una stima Original Dietz dai consuntivi di due anni consecutivi, usando il valore di chiusura precedente come apertura e dichiarando l’ipotesi dei soli flussi successivi a metà periodo. Nel primo anno, in assenza di una chiusura precedente, riclassificare il primo Versamento dettagliato come capitale iniziale o, se resta soltanto l’aggregato, usare il totale Versamenti del consuntivo come migliore base ricostruibile; il risultato resta una stima anche sui workbook migrati e non ne riscrive retroattivamente lo storico.
- Per gli immobili con `usage = rental`, calcolare il rendimento locativo netto non annualizzato del mese come `(entrate da affitto confermate - spese immobiliari confermate) / valore di mercato di riferimento`. Le entrate periodiche seguono il mese di competenza `dueDate` quando disponibile, non il giorno dell'incasso; le spese seguono la propria data. Il rendimento annuale usa gli stessi componenti aggregati per anno. Valore assente o nullo produce dato non disponibile.
- Applicare numeratore e denominatore all'intero immobile oppure alla medesima quota di proprietà: la percentuale deve restare invariata. Tooltip e documentazione devono rendere visibili entrate, spese, valore di riferimento, periodo, formula e qualità della copertura.
- Per gruppi di investimento e pensioni-raccoglitore, aggregare prima valori e flussi delle sole posizioni finali applicabili e calcolare poi la percentuale; non sommare né mediare aritmeticamente percentuali dei figli. In presenza di valute diverse senza tasso di conversione, omettere l'aggregato percentuale e mantenere disponibili i rendimenti delle singole posizioni.

**Attività pianificate**

- Introdurre nel dominio una trasformazione pura e condivisa per periodi, Modified Dietz, collegamento geometrico, copertura del dato e aggregazione gerarchica, separata dai componenti React e riusabile da investimenti e pensioni.
- Introdurre una trasformazione pura distinta per il rendimento locativo netto, riusando le regole esistenti su registrazioni confermate, competenza degli affitti, consuntivi annuali e valore commerciale.
- Aggiungere nel dettaglio di ogni investimento e comparto, immediatamente sotto il grafico cifra investita/controvalore, un grafico cartesiano mensile con mesi sull'asse X, percentuale con segno sull'asse Y, linea dello zero, tooltip accessibile e lacune riconoscibili.
- Aggiungere nel dettaglio di ogni immobile locato, sotto il grafico del valore commerciale, lo stesso tipo di grafico mensile per il rendimento locativo netto. Residenze e immobili non locati non mostrano il grafico.
- Inserire in ogni box riassuntivo applicabile un grafico compatto dotato di assi e percentuale sulla Y: nell’anno solare di apertura investimenti finali e comparti mostrano i mesi sulla X, dagli anni successivi gli anni; gli immobili locati mantengono l’annuale. Gruppi e pensioni-raccoglitore mostrano l'aggregato soltanto quando calcolabile senza doppio conteggio o conversioni implicite.
- Aggiungere tra i riepiloghi e le singole posizioni della pagina Investimenti un confronto annuale globale Titoli/Fondi/Fogli, ottenuto aggregando valori e flussi delle posizioni finali di ciascuna tipologia prima della formula e non mediando i rendimenti individuali.
- Estendere `HistoryChart` o introdurre un componente specializzato senza stili inline, mantenendo CSP rigorosa, riduzione movimento, navigazione/focus da tastiera, collegamento configurabile attraverso i nulli, linea della media aritmetica, tooltip sopra l’area tracciata e resa corretta di valori positivi, negativi e nulli.
- Aggiungere formattazione percentuale localizzata IT/EN e stringhe per rendimento mensile/annuale, YTD, stima, copertura insufficiente, formula e componenti del calcolo.
- Portare lo schema workbook a v11 se necessario per conservare dopo il rollover rendimento annuale, metodo e copertura calcolati mentre il dettaglio è ancora disponibile. La migrazione v10→v11 deve lasciare assenti i valori storici non ricostruibili, senza inventarli; salvataggio, backup, verifica e rollback restano quelli esistenti.
- Conservare invariati IPC, preload, blocco rete e capacità del renderer: tutti i rendimenti derivano dalla copia `FinanceData` già validata e non richiedono quotazioni, servizi remoti o nuove fonti dati.

**Criteri di accettazione**

- Il primo Versamento di una posizione costituisce capitale iniziale e non viene dimezzato come flusso a metà periodo; un Versamento successivo o una Liquidazione, a parità di valore di mercato, non genera da solo un rendimento positivo o negativo e la sua data incide soltanto sul peso Modified Dietz. Correzioni e pianificazioni non alterano i rendimenti.
- Ogni punto percentuale è riconciliabile con valori e flussi origine; denominatore nullo/non finito, copertura insufficiente e valute incompatibili producono uno stato esplicito, mai `NaN`, infinito o `0%` fittizio.
- I rendimenti annuali completi coincidono con il collegamento geometrico dei mesi coperti. YTD, stime storiche e anni incompleti sono distinguibili visivamente e tramite testo accessibile.
- Il rendimento locativo usa soltanto immobili in affitto e righe confermate, assegna il canone alla competenza corretta e non cambia quando numeratore e valore sono entrambi riportati dalla quota intera alla stessa quota di proprietà.
- Pensioni-raccoglitore, gruppi e serie globali Titoli/Fondi/Fogli non duplicano le posizioni finali; ogni aggregato percentuale è ottenuto da valori e flussi aggregati e non dalla media delle percentuali individuali.
- Nell’anno solare di apertura, la card di una posizione o di un comparto mostra l’andamento mensile; dagli anni successivi mostra quello annuale, mentre il dettaglio conserva sempre il mensile.
- Grafici mensili di dettaglio e annuali compatti restano leggibili in italiano/inglese, tema chiaro/scuro e alla larghezza minima di 1080 px, inclusi serie vuota, un solo punto, valori negativi, intervalli lunghi, linea media, collegamento visivo attraverso una lacuna, tooltip esterno al tracciato, focus e `prefers-reduced-motion`.
- Rollover e round-trip preservano i soli dati di rendimento eventualmente necessari alla continuità; workbook precedenti si aprono senza perdita e nessuna percentuale derivata modifica movimenti, liquidità, controvalori o consuntivi economici.

**Test richiesti:** unit test sintetici per formula Modified Dietz, pesi giornalieri, anni bisestili, più flussi nello stesso giorno, Versamenti/Liquidazioni, Correzioni, pianificazioni, denominatore nullo, lacune, YTD e collegamento geometrico; aggregazioni di gruppi/pensioni e valute incompatibili; rendimento locativo mensile/annuale con competenza e incasso separati, spese, quote e valori mancanti; migrazione v10→v11 se necessaria, rollover e round-trip; test renderer e Playwright CLI su investimenti, comparti e immobili locati in IT/EN, chiaro/scuro e 1080 px; `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node scripts/check-required-docs.mjs` e `npm audit`.

**Documentazione:** `PLAN.md`, README, manuali IT/EN, quick start, glossario delle formule e MAP per gli eventuali moduli nuovi; `SECURITY_MODEL.md` per ogni cambiamento a schema, rollover o persistenza. Versione applicativa prevista `1.17.0`. Nessun workbook privato, valore reale o screenshot dell'utente entra in test, Git, CI, documentazione o artifact.

**Avvio 2026-09-05:** creato il branch `milestone/27-asset-return-charts` dalla `main` pulita e allineata al commit `d81d7db`. L'analisi di fattibilità conferma che movimenti, valorizzazioni, competenza degli affitti e consuntivi annuali esistenti costituiscono una base sufficiente; l'implementazione deve prima consolidare formula, copertura e continuità del rollover con dati esclusivamente sintetici.

**Esito locale 2026-09-05:** implementate trasformazioni pure di dominio per Modified Dietz mensile, collegamento geometrico annuale, stime annuali Original Dietz dichiarate, copertura completa/parziale/mancante e aggregazione di gruppi e pensioni-raccoglitore prima del calcolo. Ogni punto mensile confronta due valutazioni osservate consecutive sull’intervallo effettivo fra le date e include i soli flussi intercorsi; il primo Versamento all’apertura è ora capitale iniziale con peso pieno, eliminando le percentuali abnormi prodotte dal precedente peso `0,5`. Osservazioni in mesi consecutivi producono punti consecutivi anche senza date di fine mese; una valutazione assente resta una lacuna senza valore, il successivo intervallo su più mesi è parziale e la linea collega comunque i punti disponibili. I consuntivi di chiusura di due anni consecutivi generano in memoria una stima annuale anche sui workbook migrati v10 e nei singoli comparti pensionistici; nel primo anno il Versamento di apertura dettagliato, o il totale Versamenti del consuntivo quando resta solo l’aggregato, fornisce la base iniziale senza riscrivere lo storico. Investimenti e comparti mostrano il grafico mensile sotto cifra investita/controvalore; nell’anno solare di apertura anche la card mostra il mensile, mentre dagli anni successivi passa all’annuale. La pagina Investimenti aggiunge fra riepiloghi e posizioni il confronto annuale globale Titoli/Fondi/Fogli: ogni serie deduplica le posizioni finali e aggrega valori e flussi prima della formula, senza medie di percentuali. Gli immobili locati applicano lo stesso layout al rendimento netto, usando competenza dei canoni, spese confermate e valore commerciale. Ogni grafico di rendimento mostra una linea tratteggiata con la media aritmetica dei punti disponibili e colloca il tooltip sopra l’area tracciata per non ostacolare il passaggio fra punti. Lacune, valute miste, denominatori non validi, stime e YTD sono espliciti; i tooltip espongono anche le date osservate, oltre a copertura e componenti origine, e ogni periodo è raggiungibile da tastiera. Un affitto pagato dopo il passaggio d'anno viene attribuito al consuntivo dell'anno di competenza e conservato al rollover successivo. Lo schema workbook è v11: `Investment History` conserva il rendimento annuale già calcolato, metodo, copertura, stato parziale e data dell’ultima osservazione; un valore iniziale trascinato non diventa uno `0%` misurato. I punti mensili restano derivati e non cambiano IPC, preload o rete. Versione portata a `1.17.0`, documentazione e glossario bilingue aggiornati. Con dati esclusivamente sintetici sono verdi lint, typecheck, 257 test Vitest in 45 file, build renderer/Electron, controllo dei 15 documenti obbligatori, baseline Node.js, CSP rigorosa, `npm audit` con zero vulnerabilità e tutti gli 11 test Playwright automatici. Il workflow Playwright CLI ha verificato investimenti e comparti in italiano/tema chiaro e inglese/tema scuro a 1080 px, inclusi una lacuna luglio collegata visivamente tra giugno e agosto senza punto inventato, linea media, tooltip sopra il tracciato, stime annuali, card mensile nell’anno di apertura, confronto globale Titoli/Fondi/Fogli, focus, assenza di overflow e assenza di errori console; il collaudo M27 precedente copriva inoltre immobili locati e badge stima/parziale. Nessun workbook privato è stato aperto, modificato o usato come fixture.

## M28 — Inserimento assistito delle registrazioni Automobile

**Obiettivo:** ridurre gli inserimenti duplicati e gli errori di calcolo nella modale **Nuova spesa / rilevazione** dell’Automobile, ricavando percorrenza e litri dai dati già disponibili e rendendo chiusa e coerente la scelta dell’alimentazione del singolo rifornimento.

**Comportamento previsto**

- Quando l’utente indica **Chilometri totali**, proporre automaticamente **Chilometri percorsi** sottraendo l’ultima lettura del contachilometri della stessa automobile con data strettamente precedente. In modifica, escludere dal confronto la registrazione corrente; registrazioni di altre automobili e letture dello stesso giorno, prive di un ordine certo, non possono diventare la base implicita.
- Se nel workbook attivo non esiste una lettura dettagliata precedente, usare come continuità soltanto il `closingOdometer` più recente e antecedente disponibile in `Vehicle History`. Se non esiste una base certa, lasciare il campo vuoto e modificabile senza inventare una percorrenza.
- Non generare mai distanze negative o non finite. Una lettura totale inferiore alla base mostra un messaggio bilingue e non produce un valore automatico; una differenza pari a zero resta valida. Il valore proposto rimane correggibile per gestire letture mancanti o sostituzioni del contachilometri.
- Ricalcolare il suggerimento quando cambiano automobile, data o chilometri totali finché l’utente non modifica manualmente **Chilometri percorsi**; svuotare il campo riattiva il calcolo automatico. Il salvataggio conserva il solo numero finale, senza aggiungere stato UI o provenienza al workbook.
- Per una registrazione di tipo **Carburante**, quando importo pagato e **Prezzo al litro** sono positivi e finiti, proporre **Litri** come `importo / prezzo al litro`, arrotondato alla precisione di inserimento già usata dal modulo. Variazioni di importo o prezzo aggiornano il suggerimento con la stessa regola di override manuale; dati mancanti o prezzo zero non producono `NaN`, infinito o un valore fittizio.
- Sostituire la textbox facoltativa **Alimentazione** della registrazione di rifornimento con un menu a discesa contenente Benzina, Diesel, GPL, Metano, Elettricità e Idrogeno. La prima scelta usa la convenzione già presente nei selettori opzionali dell’app, `—`, equivalente a **Nessuno / None**: salva `undefined` e una cella vuota, mai il testo dell’etichetta.
- Usare codici persistenti stabili e stringhe visibili in italiano e inglese. Eventuali valori legacy non compresi nel nuovo elenco restano leggibili e vengono preservati durante apertura e round-trip; in modifica sono mostrati come valore corrente finché l’utente non sceglie una voce supportata o il campo vuoto.
- Implementare selezione della lettura precedente, sottrazione, divisione e arrotondamento come trasformazioni pure e limitate nel dominio, lasciando al componente React la sola gestione dell’interazione. Riutilizzare campi, comando `execute`, salvataggio, backup e rollback esistenti; non cambiano schema workbook, IPC, preload, rete o capacità del renderer.

**Criteri di accettazione**

- Con due letture cronologiche della stessa automobile, l’inserimento della seconda calcola esattamente la differenza; cambio di automobile/data, modifica di una riga storica, prima lettura dell’anno e fallback al consuntivo precedente usano sempre la base deterministica corretta.
- Assenza di letture precedenti, più letture nello stesso giorno o contachilometri inferiore non generano una distanza implicita errata. Un valore inserito manualmente non viene sovrascritto da modifiche non pertinenti e può essere riportato alla modalità automatica svuotandolo.
- Con importo `60,00` e prezzo `2,000` il modulo propone `30,000` litri; cambio di uno dei due valori, override manuale, campo incompleto e prezzo zero seguono le regole dichiarate senza blocchi o risultati non finiti.
- **Alimentazione** è un dropdown in IT/EN; la scelta vuota persiste come campo assente, mentre le sei alimentazioni previste sopravvivono a salvataggio, riapertura e round-trip senza trasformarsi in testo localizzato.
- I calcoli non modificano registrazioni precedenti o successive, Transazioni collegate, Spese condivise, consuntivi o altre automobili e restano leggibili da tastiera, in tema chiaro/scuro e alla larghezza minima di 1080 px.

**Test richiesti:** unit test sintetici per scelta della lettura precedente, esclusione della riga in modifica, date uguali, fallback `Vehicle History`, differenza zero/negativa e limiti numerici; unit test per divisione, precisione, prezzo zero, override e riattivazione automatica; test renderer del dropdown e dei ricalcoli; regressione dei record collegati e del round-trip workbook; Playwright CLI in IT/EN, tema chiaro/scuro e 1080 px; `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node scripts/check-required-docs.mjs` e `npm audit`.

**Documentazione:** `PLAN.md`, README, manuali IT/EN e quick start; MAP se viene aggiunto un nuovo modulo di dominio. Riesaminare `SECURITY_MODEL.md` e aggiornarlo soltanto se l’implementazione cambia i confini descritti. Versione applicativa prevista `1.18.0`; tutti i test e gli screenshot usano esclusivamente dati sintetici.

**Esito locale 2026-09-15:** aggiunto un modulo di dominio puro e limitato che seleziona soltanto l’ultima lettura univoca e strettamente precedente della stessa automobile, esclude la riga in modifica e le pianificazioni e usa `Vehicle History` solo come fallback annuale deterministico. La modale propone la differenza del contachilometri e i litri ottenuti da importo/prezzo al litro, mantiene gli override manuali e riattiva il calcolo quando il campo viene svuotato; una lettura inferiore mostra un avviso senza generare una distanza negativa. **Alimentazione** è ora un dropdown bilingue con campo vuoto `—`, Benzina, Diesel, GPL, Metano, Elettricità e Idrogeno; valori legacy restano leggibili e preservati. Schema workbook v11, IPC, preload, rete e flussi atomici di salvataggio non cambiano. Versione sorgente portata a `1.18.0`; README, manuali IT/EN, quick start, MAP e modello di sicurezza sono allineati. Con soli dati sintetici sono verdi baseline Node.js, landing bilingue, lint, typecheck, 266 test Vitest in 46 file, build renderer/Electron, CSP rigorosa, controllo dei 15 documenti obbligatori, `npm audit` con zero vulnerabilità e tutti gli 11 test Playwright automatici. Gli advisory emersi durante il gate sono stati chiusi con soli aggiornamenti patch compatibili di Vitest/coverage `4.1.11`, Joi `18.2.9` e js-yaml `4.3.2`. Il workflow Playwright CLI ha verificato italiano/tema chiaro e inglese/tema scuro a 1080×800, calcoli `19.000 − 18.200 = 800` km e `60 / 2 = 30` litri, dropdown, override/riattivazione, avviso per lettura inferiore, focus, assenza di overflow orizzontale ed errori console. Nessun workbook, sorgente o screenshot privato è stato aperto, modificato o usato come fixture.

**Esito release 2026-09-15:** commit e merge fast-forward su `main`, tag annotato `v1.18.0` e push sono completati. CI su `main` e sul tag e workflow Release risultano verdi; la release pubblica contiene artifact macOS ARM/x64 e Windows x64, oltre a `SHA256SUMS.txt`.

## M29 — Codice ISIN opzionale per investimenti e correzioni

**Obiettivo:** associare facoltativamente a ogni posizione finanziaria il proprio codice ISIN e consentirne l’inserimento sia durante la creazione dell’investimento sia dalla modale **Correzione**, senza rendere obbligatoria l’informazione o duplicarla nei movimenti.

**Comportamento previsto**

- Aggiungere una textbox **ISIN** ai moduli **Nuovo investimento / New investment** e **Modifica investimento / Edit investment** e alla modale **Correzione / Correction**, inclusa la modifica di una correzione esistente. Il campo è sempre facoltativo: lasciarlo vuoto non impedisce il salvataggio dell’investimento o della correzione.
- Conservare l’ISIN come metadato della posizione `Investment`, non come proprietà di ogni `InvestmentEntry`: la modale Correzione mostra e modifica lo stesso valore della posizione selezionata, evitando copie divergenti. Per i comparti pensione che condividono il modello Investment il campo resta disponibile e facoltativo; i raccoglitori pensione non richiedono un ISIN.
- Normalizzare un valore presente rimuovendo gli spazi esterni e convertendolo in maiuscolo. Validare localmente il formato ISO 6166 di 12 caratteri alfanumerici e la cifra di controllo; un campo vuoto diventa `undefined`, mentre un valore non vuoto non valido produce un errore bilingue vicino al campo. Posizioni distinte possono condividere lo stesso ISIN, per esempio quando lo stesso strumento è detenuto in rapporti diversi.
- Salvare insieme, in una sola trasformazione atomica, l’eventuale aggiornamento dell’ISIN della posizione e la nuova/modificata Correzione. Annullamento, errore di validazione o conflitto esterno lasciano invariati entrambi; il comando continua a passare dall’unico canale IPC `execute` già validato.
- Portare lo schema workbook da v11 a v12 aggiungendo la colonna opzionale `isin` a `Investments`. La migrazione v11→v12 lascia il campo vuoto per le posizioni esistenti, convalida l’intero `FinanceData` prima del salvataggio e riusa temporaneo, rilettura, backup e rollback; una seconda apertura non riscrive il file.
- Preservare l’ISIN durante modifica, chiusura/riapertura, rollover, copia Numbers e round-trip `.xlsx`. Aggiornare il template/importazione Investimenti con una colonna facoltativa `isin` in una nuova versione compatibile, continuando ad accettare i template v1/v2 senza inventare valori.
- Non effettuare ricerca o verifica su servizi esterni: formato e cifra di controllo sono verificati interamente in locale. Non cambiano blocco rete, preload o accesso del renderer al filesystem e l’ISIN viene trattato come dato finanziario locale, senza log o telemetria.

**Criteri di accettazione**

- Nuovo investimento e Correzione si salvano normalmente con ISIN vuoto. Un ISIN valido digitato in minuscolo o con spazi esterni viene persistito una sola volta, in maiuscolo, e ricompare uguale dopo riapertura e nelle due modali.
- Un valore non vuoto con lunghezza, caratteri o cifra di controllo non validi riceve un messaggio accessibile IT/EN e non viene scritto; nessun controllo richiede rete.
- Creare o modificare una Correzione con un ISIN aggiornato modifica atomicamente la posizione e la Correzione, senza creare Transazioni, cambiare liquidità/controvalore o alterare la semantica dei quattro riepiloghi M26 e dei rendimenti M27.
- Migrazione v11→v12, rollover, workbook `.xlsx`, mirror Numbers e template di importazione conservano il valore opzionale; workbook e template precedenti restano apribili/importabili senza perdita di dati.
- Campo, aiuto, errore, stato disabilitato e ordine del focus restano leggibili in italiano/inglese, tema chiaro/scuro e alla larghezza minima di 1080 px.

**Test richiesti:** unit test sintetici per normalizzazione e cifra di controllo ISIN, campo vuoto, valori non validi e duplicati ammessi; test dei comandi atomici investimento/correzione; migrazione v11→v12 idempotente, rollover e round-trip workbook; generazione/importazione del template aggiornato con regressione v1/v2; test renderer e Playwright CLI delle modali Nuovo investimento e Correzione in IT/EN, chiaro/scuro e 1080 px; regressione su Transazioni, riepiloghi M26 e rendimenti M27; `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node scripts/check-required-docs.mjs` e `npm audit`.

**Documentazione:** `PLAN.md`, README, manuali IT/EN, quick start, specifica dei template, MAP e `SECURITY_MODEL.md` per schema v12, migrazione e salvataggio atomico. Versione applicativa prevista `1.19.0`; nessun workbook, codice ISIN reale o screenshot dell’utente entra in test, Git, CI, documentazione o artifact.

**Esito locale 2026-09-15:** introdotti normalizzazione e validazione ISO 6166 pure nel dominio; il campo facoltativo è disponibile in Nuovo/Modifica investimento, Correzione e comparti pensione, mentre i raccoglitori non lo richiedono. Due nuovi comandi validati aggiornano Correzione e metadato della posizione in una sola trasformazione: gli scenari sintetici confermano che annullamento o input non valido non scrivono nulla e che Transazioni, liquidità, controvalore, riepiloghi M26 e rendimenti M27 non vengono alterati. Lo schema workbook è v12 con colonna `isin` in `Investments`; la migrazione v11→v12 è idempotente e lascia vuoto lo storico, mentre round-trip `.xlsx`, chiusura/riapertura, rollover e percorso di mirror Numbers preservano il valore senza nuove dipendenze. I template sono v3 e aggiungono `isin` a Investimenti e comparti; l’importazione valida localmente il codice e mantiene la compatibilità esatta con v1/v2 senza inventare valori, inclusa la risoluzione conservativa dell’unico conto compatibile nei v1. Versione sorgente portata a `1.19.0`; README, manuali IT/EN, quick start, specifiche di importazione, MAP e modello di sicurezza sono allineati. Con soli dati sintetici sono verdi baseline Node.js, landing bilingue, lint, typecheck, 277 test Vitest in 47 file, build renderer/Electron, CSP rigorosa, controllo dei 15 documenti obbligatori, `npm audit` con zero vulnerabilità e tutti gli 11 test Playwright automatici. Il workflow Playwright CLI ha verificato Nuovo investimento in italiano/tema chiaro e Correzione in inglese/tema scuro a 1080×800: campo vuoto non bloccante, errori accessibili distinti per formato e cifra di controllo, normalizzazione al blur, salvataggio atomico e persistenza dello stesso ISIN nella successiva Correzione e in Modifica investimento; focus, assenza di overflow orizzontale ed errori console sono confermati. Nessun workbook, ISIN reale, sorgente o screenshot privato è stato aperto, modificato o usato come fixture. Restano da eseguire commit, integrazione, CI macOS/Windows, tag e pubblicazione della release.

## M30 — Verifica dei rendimenti e quantità di quote negli investimenti

**Obiettivo:** riconciliare i rendimenti mostrati per investimenti e comparti di pensione integrativa con tutti i versamenti e le liquidazioni confermati; registrare e rappresentare nel tempo le quote/quantità acquistate e detenute nelle singole posizioni di investimento.

**Attività 1 — Rendimenti dopo versamenti successivi**

- Riprodurre con dati sintetici il caso segnalato: posizione già in perdita, versamento iniziale, versamento successivo di circa 1.000 € e valutazione prima/dopo il nuovo flusso. Verificare valore corrente, capitale netto versato, rendimento del periodo e rendimento complessivo, nelle viste Investimenti e Pensione Integrativa.
- Tracciare i flussi confermati, le date e le valutazioni usati da Modified Dietz, dai riepiloghi M26, dalle stime annuali e dalle card/grafici M27. Correggere nel dominio o nella presentazione qualsiasi doppio conteggio, flusso omesso, peso errato o etichetta di periodo ambigua, senza alterare i movimenti originali.
- Distinguere esplicitamente la performance del mese/anno dalla differenza complessiva tra controvalore e capitale netto versato: un periodo può essere positivo mentre la posizione resta in perdita dall'apertura. Rendere riconciliabili formula, periodo e dati origine nei tooltip e nella documentazione.

**Attività 2 — Quote/Quantità degli investimenti**

- Aggiungere un campo facoltativo **Quote/Quantità** in **Nuovo investimento** e **Modifica investimento** per le singole posizioni, con data di riferimento esplicita; quando si crea anche il versamento iniziale, collegare la quantità iniziale alla stessa data. Non sommare quantità di strumenti differenti nei gruppi.
- Consentire di registrare le quantità acquistate con i versamenti successivi e quelle cedute con le liquidazioni, così da ricostruire quantità detenuta e variazione per data. Una modifica della quantità nella scheda della posizione deve essere una rilevazione datata, senza riscrivere o duplicare retroattivamente movimenti monetari.
- Mostrare quantità attuale e variazione nel dettaglio della posizione e un grafico temporale dedicato sotto il grafico cifra investita/controvalore: quantità e euro hanno unità diverse e richiedono scale distinte. Tooltip e asse devono indicare data, quantità detenuta e variazione; dati storici mancanti restano lacune esplicite, senza quantità inventate.
- Validare quantità finite, non negative e con precisione/limiti documentati; impedire quantità detenute negative e mantenere il campo facoltativo per posizioni non espresse in quote. Versionare lo schema workbook e migrare i file esistenti senza attribuire quantità sconosciute; preservare round-trip `.xlsx`, copia Numbers, importazione e rollover.

**Criteri di accettazione**

- Quando il controvalore cambia soltanto dell'importo del nuovo Versamento o della Liquidazione, il rendimento del periodo non diventa positivo. Se il controvalore resta inferiore al capitale netto versato, la perdita complessiva resta negativa; un eventuale rendimento positivo del solo periodo è identificato come tale e spiegato dai dati del periodo.
- La stessa sequenza di movimenti e valutazioni produce rendimenti riconciliabili in investimento, comparto pensione e relativi aggregati, senza doppio conteggio di gruppi/raccoglitori; lacune, stime e denominatori non validi restano espliciti.
- Una quantità inserita in Nuovo/Modifica investimento riappare dopo salvataggio e riapertura. Acquisti, cessioni e rilevazioni successive aggiornano solo la serie della posizione interessata; il grafico mostra variazioni e saldo nelle date corrette senza cambiare capitale, liquidità, controvalore o rendimenti.
- Workbook precedenti restano apribili con quantità assenti; migrazione e seconda apertura sono idempotenti. UI e grafico funzionano in IT/EN, tema chiaro/scuro, a 1080 px, con stato vuoto, errore, campo disabilitato e focus da tastiera.

**Test richiesti:** unit test sintetici per il caso del versamento successivo con perdita preesistente, più flussi nello stesso periodo, liquidazioni, stime e aggregati investimento/pensione; test di persistenza, migrazione, importazione, rollover e round-trip delle quantità; Playwright CLI su Nuovo/Modifica investimento, movimenti e grafico in IT/EN e chiaro/scuro; `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node scripts/check-required-docs.mjs` e `npm audit`.

**Documentazione:** `PLAN.md`, README, manuali IT/EN, glossario dei rendimenti, specifica workbook/importazione, MAP e `SECURITY_MODEL.md` per schema, migrazione e salvataggio. Checkpoint desktop previsto `1.20.0`; usare solo dati sintetici in test, documentazione e artifact.

**Esito locale 2026-09-28:** il caso sintetico con perdita precedente, versamento successivo di 1.000 € e controvalore ancora inferiore al capitale netto versato produce risultato complessivo negativo in investimento, comparto e raccoglitore pensione; i rendimenti mensili Modified Dietz restano distinti, con il flusso pesato nel periodo corretto. Card e dettagli mostrano ora il risultato complessivo come controvalore meno capitale netto versato, con percentuale solo quando il denominatore è positivo. Nuovo/Modifica investimento registra una rilevazione datata delle quote in modo atomico con l'eventuale versamento iniziale; Versamenti e Liquidazioni accettano quantità facoltative e la serie della singola posizione mostra saldo e variazione con lacune esplicite. Le rilevazioni non creano Transazioni né alterano liquidità, capitale, controvalore o rendimenti. Schema workbook v13, migrazione v12→v13 idempotente, round-trip `.xlsx` e rollover sono verificati con dati sintetici; import/template v3 continuano a lasciare ignote le quote non fornite. Versione sorgente `1.20.0`; README, manuali, formule, specifica import, MAP e modello di sicurezza sono allineati. Gate locali verdi: lint, typecheck, 284 test in 48 file, build renderer/Electron, controllo dei 15 documenti obbligatori e `npm audit` con zero vulnerabilità. Playwright CLI ha verificato Nuovo investimento, Modifica, movimento e grafico in IT/EN e chiaro/scuro a 1080 px, inclusi campo disabilitato, focus, storico e console senza errori. Non sono stati usati workbook, sorgenti o screenshot privati. Il lavoro è registrato sul branch M30; restano integrazione, CI macOS/Windows, artifact/checksum e release. Nessuna release è stata pubblicata.

**Integrazione 2026-09-28:** la PR [#98](https://github.com/gloutchov/ContaMi/pull/98) è stata integrata nel commit `6f82fb1`. Sono verdi le CI macOS e Windows del [branch](https://github.com/gloutchov/ContaMi/actions/runs/36466139311), della [PR](https://github.com/gloutchov/ContaMi/actions/runs/36466289825) e di [main](https://github.com/gloutchov/ContaMi/actions/runs/36466799052). Il packaging locale macOS ARM64/x64 ha prodotto DMG e ZIP; l'ispezione dei due `app.asar` non ha trovato file sensibili e i checksum SHA-256 locali sono stati calcolati. Lo smoke locale ARM64 termina con `SIGABRT` prima del codice applicativo, come già documentato per bundle non firmati su questa macchina. Restano da verificare packaging e smoke del workflow macOS/Windows, artifact e checksum prima del tag e della pubblicazione di `v1.20.0`; nessuna release M30 è stata pubblicata.

**Release 2026-09-28:** il tag annotato [`v1.20.0`](https://github.com/gloutchov/ContaMi/releases/tag/v1.20.0) punta a `51906ec`, dopo la chiusura documentale della PR #99. Sono verdi la CI di `main` e del [tag](https://github.com/gloutchov/ContaMi/actions/runs/36469107367), la [prova di packaging senza tag](https://github.com/gloutchov/ContaMi/actions/runs/36468127035) e il [workflow Release](https://github.com/gloutchov/ContaMi/actions/runs/36469107305): ispezione `app.asar`, avvio del pacchetto, installazione, avvio e rimozione su macOS/Windows. La release pubblica DMG e ZIP ARM64/x64 per macOS, installer e ZIP x64 per Windows, più `SHA256SUMS.txt`. Tutti e sei i pacchetti scaricati dalla release superano la verifica SHA-256 contro quel file; il suo digest coincide con quello registrato da GitHub. I pacchetti restano non firmati e la release include le istruzioni Gatekeeper/SmartScreen. Nessun workbook o dato privato è stato incluso negli artifact.

## M31 — Manutenzione dipendenze e catena di rilascio

**Obiettivo:** valutare e integrare in modo controllato gli aggiornamenti npm e GitHub Actions proposti da Dependabot dopo `v1.20.1`, mantenendo riproducibili build, test e pacchetti su macOS e Windows. Checkpoint desktop previsto `1.21.0`; pianificazione e chiusura delle vecchie PR non costituiscono una release.

**Proposte da rivalutare sulla versione corrente, senza riutilizzare ciecamente i diff del 2026-09-19**

- [#97](https://github.com/gloutchov/ContaMi/pull/97): `@testing-library/jest-dom` `7.0.0` → `7.0.1`; verificare test React e peer dependency Vitest.
- [#95](https://github.com/gloutchov/ContaMi/pull/95): `eslint` `10.8.0` → `10.10.0` e `globals` `17.8.0` → `17.12.0`; controllare configurazione, lint e regole effettive.
- [#94](https://github.com/gloutchov/ContaMi/pull/94): Playwright e `@playwright/test` `1.62.0` → `1.63.0`; verificare runner, browser installati e flussi desktop/landing.
- [#93](https://github.com/gloutchov/ContaMi/pull/93): `react` e `react-dom` `19.2.8` → `19.3.0`; controllare rendering, interazioni e accessibilità.
- [#96](https://github.com/gloutchov/ContaMi/pull/96): `lucide-react` `1.27.0` → `1.46.0`; trattare separatamente il salto di versione e controllare icone, dimensioni e resa in entrambe le lingue e i temi.
- [#92](https://github.com/gloutchov/ContaMi/pull/92): `softprops/action-gh-release` `3.0.2` → `3.0.3`; verificare il commit SHA nel repository ufficiale e provare packaging, pubblicazione e checksum senza spostare tag pubblicati.

**Verifica locale 2026-09-29:** le PR Dependabot #92–#97 risultavano chiuse senza merge e sono state rivalutate sulla base corrente. `@testing-library/jest-dom` 7.0.1, ESLint 10.11.0 con `globals` 17.12.0, Playwright 1.63.0, React 19.3.0, `lucide-react` 1.48.0 e `softprops/action-gh-release` 3.0.3 sono stati integrati separatamente. La Action di release è fissata al commit verificato `efb35369e0ad2afab669f228072c1b0d510eae64` del repository ufficiale.

L'advisory moderato `GHSA-3wwx-pv8p-q78v` è risolto sostituendo le versioni transitive di `undici` 6.28.0, 7.29.0 e 8.10.0 con 6.29.0, 7.30.0 e 8.11.2. Il lockfile è stato poi aggiornato alle restanti versioni compatibili, inclusi Electron 43.7.5, TypeScript 6.0.3, Vite 8.3.1, Vitest 4.1.11 e Zod 4.6.5; la allowlist npm consente `esbuild` 0.28.2 ed `electron-winstaller` 5.4.0. Electron 44, TypeScript 7 e Vitest/coverage 5 restano esclusi perché sono migrazioni major. CI e Release eseguono ora `npm audit` completo, senza soglia che ignori le vulnerabilità moderate.

**Attività pianificate**

- Rileggere versioni disponibili, changelog, requisiti Node.js e advisory al momento dell'implementazione. Applicare aggiornamenti separati per area, riesaminando ogni modifica al lockfile e la allowlist degli script npm.
- Eseguire installazione pulita da `package-lock.json`, controllo della baseline Node.js 24 e `npm audit`; risolvere eventuali advisory senza override non verificati.
- Verificare che gli aggiornamenti runtime non alterino dati, schema workbook v13, IPC, CSP, sandbox, blocchi di rete o capacità del renderer. Aggiornare `SECURITY_MODEL.md` se cambia la superficie di rischio o la catena di rilascio.
- Riesaminare la configurazione Dependabot e il ciclo delle PR automatiche, così da mantenere visibili gli avvisi di sicurezza ed evitare aggiornamenti duplicati non tracciati.

**Criteri di accettazione**

- Ogni dipendenza scelta è compatibile con la baseline Node.js documentata; `package.json` e lockfile sono coerenti, l'installazione pulita è riproducibile e `npm audit` non segnala vulnerabilità note non risolte.
- CI macOS/Windows, lint, typecheck, test, build e Playwright sono verdi sulla base aggiornata. UI controllata in IT/EN, chiaro/scuro e a 1080 px, con attenzione a icone, focus e stati vuoto/errore.
- Il workflow Release mantiene Action fissate a SHA verificati, package inspection, smoke installato e `SHA256SUMS.txt` riconciliato con gli artifact su macOS e Windows. Il tag e la release `v1.21.0` si creano solo dopo questi gate.

**Test richiesti:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node scripts/check-required-docs.mjs`, `npm audit`, Playwright CLI IT/EN e chiaro/scuro; CI e packaging/smoke macOS/Windows, con verifica dei checksum prima della pubblicazione.

**Documentazione:** aggiornare `PLAN.md`, README e manuali IT/EN all'implementazione; `MAP.md` e `SECURITY_MODEL.md` quando cambiano struttura, dipendenze di sicurezza o pipeline. Usare soltanto dati sintetici per test e artifact.

**Esito locale 2026-09-29:** versione sorgente `1.21.0`; nessuna modifica allo schema workbook v13, al dominio finanziario, agli IPC o alle capacità del renderer. L'installazione pulita da lockfile è riproducibile. Sono verdi preflight, lint, typecheck, 290 test in 49 file, build renderer/Electron, CSP, landing, controllo dei 15 documenti obbligatori e `npm audit` con 0 vulnerabilità. Playwright 1.63 ha superato 11 flussi desktop e 7 flussi landing; il controllo Playwright CLI a 1080 px ha verificato UI e icone in italiano/tema chiaro e inglese/tema scuro con soli dati sintetici. Il packaging locale macOS ARM64/x64 ha prodotto DMG e ZIP: due archivi `app.asar` ispezionati senza contenuti sensibili, smoke del bundle verde, installazione dal DMG, avvio e rimozione verificati, con SHA-256 calcolati per i quattro pacchetti. README, manuali IT/EN, MAP e modello di sicurezza sono allineati.

**Verifica remota pre-release 2026-09-29:** prima del merge, la PR [#104](https://github.com/gloutchov/ContaMi/pull/104) era integrabile. CI macOS/Windows era verde sia sul [push del branch](https://github.com/gloutchov/ContaMi/actions/runs/36607735759) sia sulla [PR](https://github.com/gloutchov/ContaMi/actions/runs/36607774120). Il [workflow Release senza tag](https://github.com/gloutchov/ContaMi/actions/runs/36607806227) ha superato audit, preflight, packaging, ispezione `app.asar`, smoke del pacchetto e installazione/avvio/rimozione su macOS e Windows. I sei artifact scaricati sono stati inventariati e verificati con SHA-256; questi gate hanno autorizzato l'integrazione e la promozione.

**Release 2026-09-29:** la PR [#104](https://github.com/gloutchov/ContaMi/pull/104) è stata integrata nel commit `d4254b8`; la [CI di `main`](https://github.com/gloutchov/ContaMi/actions/runs/36609412050) è verde. Il tag annotato [`v1.21.0`](https://github.com/gloutchov/ContaMi/releases/tag/v1.21.0) punta allo stesso commit: sono verdi la [CI del tag](https://github.com/gloutchov/ContaMi/actions/runs/36609897771) e il [workflow Release](https://github.com/gloutchov/ContaMi/actions/runs/36609897740), inclusi audit completo, preflight, packaging, ispezione `app.asar`, smoke del pacchetto e installazione/avvio/rimozione su macOS e Windows. La release pubblica DMG e ZIP ARM64/x64 per macOS, installer e ZIP x64 per Windows, più `SHA256SUMS.txt`. Tutti e sei i pacchetti scaricati superano il manifesto; il digest di ogni pacchetto e del manifesto coincide con i metadati GitHub. I pacchetti restano non firmati e le note includono le istruzioni Gatekeeper/SmartScreen. Nessun workbook o dato privato è stato incluso negli artifact. M31 è completata.

## M32 — Letture acqua per gli immobili di residenza

**Obiettivo:** consentire di annotare acqua fredda e acqua calda, con i relativi costi conoscitivi, quando l'acqua è fornita e addebitata dal condominio. Rendere consultabili consumi e costi per anno senza generare una seconda spesa: la rata condominiale resta l'unico movimento finanziario. L'acqua con utenza autonoma continua a essere registrata tramite **Utenze**.

**Attività pianificate**

- Aggiungere **Lettura Acqua** nelle azioni del dettaglio di un immobile con destinazione **Residenza**. Il modulo registra immobile, periodo di riferimento e data, m³ di acqua fredda e calda, costo totale e, quando il riparto è noto, costi distinti per le due componenti. Non attribuire importi a una componente senza un riparto esplicito. Consentire consultazione, modifica e rimozione con conferma, anche dopo la riapertura del workbook.
- Conservare queste osservazioni in dati di dominio validati e in una tabella `.xlsx` riconoscibile e documentata, separata da `Transactions` e dagli importi delle `Property Entries` economiche. Nessuna lettura crea o modifica Transazioni, saldi di Conto/Cassa, entrate/uscite, patrimonio, rate condominiali o Spese condivise. Non richiedere categoria, metodo di pagamento o conto. Il salvataggio usa le protezioni esistenti di temporaneo, rilettura, backup, controllo di modifiche esterne e rollback.
- Definire esplicitamente nel modulo se i m³ immessi rappresentano consumi del periodo o valori progressivi di contatore; per questi ultimi ricavare il consumo solo da due letture compatibili e segnalare prime letture, sostituzioni del contatore e lacune senza inventare m³. Impedire intervalli duplicati o sovrapposti che gonfierebbero i consuntivi e imporre limiti di precisione e grandezza a quantità e costi.
- Nel dettaglio **Residenza**, mostrare grafici e totali annuali distinti per acqua fredda e calda. Trattare il campo storico **Acqua** delle utenze autonome come **acqua fredda**; non reinterpretare i dati storici come acqua calda. Mostrare chiaramente la provenienza dei costi: **Utenze** è una spesa contabilizzata, **Lettura Acqua** è un costo già incluso nel Condominio. Se nello stesso anno sono presenti entrambe le fonti, evitare sovrapposizioni e non sommare il costo informativo alle spese finanziarie.
- Estendere i consuntivi annuali e il passaggio d'anno per conservare separatamente m³ freddi, m³ caldi e costi statistici senza duplicare gli aggregati finanziari. Migrare in modo conservativo i workbook precedenti: `waterCubicMeters` e `waterCost` restano riferiti all'acqua fredda dell'utenza; l'acqua calda e i costi condominiali storici restano sconosciuti finché non sono registrati. Verificare anche la presentazione nei report immobili già esistenti.
- Aggiungere etichette e spiegazioni in italiano e inglese, con stati vuoto, errore e disabilitato leggibili in tema chiaro/scuro, navigazione da tastiera e larghezza minima 1080 px. Nessuna fonte remota di dati o nuovo privilegio al renderer.

**Criteri di accettazione**

- In una Residenza con acqua condominiale, una Lettura Acqua salvata riappare dopo il riavvio; i grafici e i consuntivi mostrano separatamente m³ freddi e caldi e i costi disponibili nell'anno corretto. La stessa registrazione non appare in Transazioni e lascia invariati Conto, Cassa, entrate, uscite e spese condominiali.
- In una Residenza con utenza autonoma, **Utenze → Acqua** mantiene l'attuale flusso contabile; consumo e costo già presenti compaiono come acqua fredda. In assenza di letture calde, il grafico indica dati mancanti senza suggerire che il consumo sia zero.
- Dove i costi dell'acqua sono già inclusi nelle rate condominiali, i totali finanziari contano solo la rata; i costi informativi restano visibili separatamente e non alterano nemmeno i report per proprietari. Letture sovrapposte, numeri non validi e assenze di baseline non generano consumi inventati.
- Migrazione, seconda apertura, round-trip `.xlsx`, copia `.numbers` ove disponibile e rollover preservano dati e separazione contabile. La UI funziona in IT/EN, chiaro/scuro e a 1080 px.

**Test richiesti:** unit test sintetici per quantità, costi, periodi sovrapposti e invarianti dei saldi; integrazione per migrazione, persistenza, round-trip workbook e rollover; regressione dei consuntivi e dei report immobili; Playwright CLI su inserimento, modifica, grafici e stati in IT/EN e chiaro/scuro; `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `node scripts/check-required-docs.mjs` e `npm audit`, seguiti dai gate CI e packaging macOS/Windows prima del rilascio.

**Documentazione:** aggiornare `PLAN.md`, README, manuali IT/EN, specifica workbook, MAP e `SECURITY_MODEL.md` all'implementazione per nuovo schema, migrazione e persistenza. Checkpoint desktop previsto `1.22.0` dopo M31; usare solo dati sintetici in test, documentazione e artifact.

**Verifica locale pre-release 2026-09-29:** implementati dominio, comandi atomici, schema workbook v14, migrazione conservativa v13→v14, rollover, report proprietari e flusso UI bilingue per consumi di periodo o letture progressive. I costi informativi restano fuori da Transazioni, saldi, entrate, uscite, rate condominiali e Spese condivise; l'acqua autonoma storica resta acqua fredda contabilizzata. Sono verdi baseline Node.js, landing, lint, typecheck, 298 test in 50 file, build renderer/Electron, CSP, documentazione obbligatoria e `npm audit` con 0 vulnerabilità. Passano inoltre 11 flussi Playwright E2E e 7 flussi della landing. Playwright CLI ha verificato con dati sintetici inserimento, modifica, validazioni, letture progressive, grafici, costi e invarianti finanziarie in IT/EN, chiaro/scuro e a 1080 px, inclusi dati mancanti e valori zero distinti. Il pacchetto macOS ARM64 locale non firmato supera ispezione `app.asar`, smoke diretto e installazione/avvio/rimozione dal DMG.

**Verifica remota pre-release 2026-09-29:** la PR [#106](https://github.com/gloutchov/ContaMi/pull/106) è integrabile. CI macOS/Windows è verde sia sul [push del branch](https://github.com/gloutchov/ContaMi/actions/runs/36616623623) sia sulla [PR](https://github.com/gloutchov/ContaMi/actions/runs/36616672266). Il [workflow Release senza tag](https://github.com/gloutchov/ContaMi/actions/runs/36617117408) ha superato audit, preflight, packaging, ispezione `app.asar`, smoke del pacchetto e installazione/avvio/rimozione su macOS e Windows. I sei artifact scaricati — DMG e ZIP ARM64/x64 per macOS, installer e ZIP x64 per Windows — sono stati inventariati e verificati localmente con SHA-256. Questi gate autorizzano merge e promozione; i pacchetti restano non firmati.

**Release 2026-09-29:** la PR [#106](https://github.com/gloutchov/ContaMi/pull/106) è stata integrata nel commit `3116aa0`; la [CI di `main`](https://github.com/gloutchov/ContaMi/actions/runs/36618749402) è verde. Il tag annotato [`v1.22.0`](https://github.com/gloutchov/ContaMi/releases/tag/v1.22.0) punta allo stesso commit: sono verdi la [CI del tag](https://github.com/gloutchov/ContaMi/actions/runs/36619272249) e il [workflow Release](https://github.com/gloutchov/ContaMi/actions/runs/36619272061), inclusi audit, preflight, packaging, ispezione `app.asar`, smoke del pacchetto e installazione/avvio/rimozione su macOS e Windows. La release pubblica DMG e ZIP ARM64/x64 per macOS, installer e ZIP x64 per Windows, più `SHA256SUMS.txt`. Tutti e sei i pacchetti scaricati superano il manifesto; il digest di ogni pacchetto e del manifesto coincide con i metadati GitHub. I pacchetti restano non firmati e le note includono le istruzioni Gatekeeper/SmartScreen. Nessun workbook o dato privato è stato incluso negli artifact. M32 è completata.

## Patch 1.22.1 — Configurazione Vite compatibile con il loader nativo

**Obiettivo:** eliminare l'avviso introdotto da Vite 8 per l'import TypeScript senza estensione nella configurazione del renderer e mantenere l'avvio di sviluppo compatibile con il futuro loader nativo.

**Attività pianificate**

- Rendere esplicita l'estensione `.ts` dell'import di `rendererCsp` in `vite.config.ts` e autorizzare questi import nel typecheck `noEmit`, senza sopprimere l'avviso tramite variabili d'ambiente.
- Verificare che il loader Vite standard e `--configLoader native` avviino la stessa configurazione CSP senza warning o errori.
- Conservare invariati schema workbook v14, dominio, IPC, renderer, CSP risultante, blocchi di rete e artifact applicativi.

**Criteri di accettazione:** `npm run dev` non mostra più l'avviso sul loader nativo; il caricamento nativo esplicito raggiunge lo stato `ready`; lint, typecheck, test, build, CSP, documentazione e audit restano verdi su Node.js 24. Nessun dato privato entra in test o pacchetti.

**Test richiesti:** avvio temporaneo Vite con loader standard e nativo, `npm run preflight`, E2E desktop e landing, `node scripts/check-required-docs.mjs`, `npm audit`, CI e packaging/smoke macOS/Windows prima del rilascio.

**Documentazione:** aggiornare `PLAN.md`, README, manuali IT/EN, MAP e `SECURITY_MODEL.md`. Versione prevista `1.22.1`; nessuna migrazione workbook.

**Verifica locale pre-release 2026-09-29:** l'import CSP in `vite.config.ts` usa ora l'estensione `.ts` esplicita e `tsconfig.json` abilita `allowImportingTsExtensions` nel typecheck `noEmit`. `npm run dev` raggiunge Vite `ready` senza il precedente avviso; anche un avvio esplicito con `--configLoader native` è verde. Sono verdi baseline Node.js, landing, lint, typecheck, 298 test in 50 file, build renderer/Electron, CSP, documentazione obbligatoria, 11 E2E desktop, 7 E2E landing e `npm audit` con 0 vulnerabilità. Il pacchetto macOS ARM64 locale non firmato supera ispezione `app.asar`, smoke diretto e installazione/avvio/rimozione dal DMG; DMG e ZIP hanno digest SHA-256 calcolati. Non cambiano UI, dati, schema workbook v14, dominio, IPC, CSP risultante o capacità di rete.

**Verifica remota pre-release 2026-09-29:** la PR [#108](https://github.com/gloutchov/ContaMi/pull/108) è integrabile. CI macOS/Windows è verde sia sul [push del branch](https://github.com/gloutchov/ContaMi/actions/runs/36624040917) sia sulla [PR](https://github.com/gloutchov/ContaMi/actions/runs/36624089772). Il [workflow Release senza tag](https://github.com/gloutchov/ContaMi/actions/runs/36624533060) ha superato audit, preflight, packaging, ispezione `app.asar`, smoke del pacchetto e installazione/avvio/rimozione su macOS ARM64/x64 e Windows x64. I sei artifact scaricati — DMG e ZIP ARM64/x64 per macOS, installer e ZIP x64 per Windows — sono stati inventariati e verificati localmente con SHA-256. Questi gate autorizzano merge e promozione; i pacchetti restano non firmati.

**Release 2026-09-29:** la PR [#108](https://github.com/gloutchov/ContaMi/pull/108) è stata integrata nel commit `dd83daa`; la [CI di `main`](https://github.com/gloutchov/ContaMi/actions/runs/36626173409) è verde. Il tag annotato [`v1.22.1`](https://github.com/gloutchov/ContaMi/releases/tag/v1.22.1) punta allo stesso commit: sono verdi la [CI del tag](https://github.com/gloutchov/ContaMi/actions/runs/36626669604) e il [workflow Release](https://github.com/gloutchov/ContaMi/actions/runs/36626669566), inclusi audit, preflight, packaging, ispezione `app.asar`, smoke del pacchetto e installazione/avvio/rimozione su macOS e Windows. La release pubblica DMG e ZIP ARM64/x64 per macOS, installer e ZIP x64 per Windows, più `SHA256SUMS.txt`. Tutti e sei i pacchetti scaricati superano il manifesto; il digest di ogni pacchetto e del manifesto coincide con i metadati GitHub. I pacchetti restano non firmati e le note includono le istruzioni Gatekeeper/SmartScreen. Nessun workbook o dato privato è stato incluso negli artifact. La patch è completata.

## Pulizia Dependabot — inventario 2026-10-07

Il checkout locale è stato aggiornato con fast-forward da `db166ff` a `0e727cd` (`origin/main`, release verificata `v1.22.2`); prima dell'aggiornamento il worktree era pulito e non c'erano altri worktree o branch locali. Sul remoto restano soltanto `main` e i quattro branch delle PR Dependabot [#114](https://github.com/gloutchov/ContaMi/pull/114), [#112](https://github.com/gloutchov/ContaMi/pull/112), [#113](https://github.com/gloutchov/ContaMi/pull/113) e [#115](https://github.com/gloutchov/ContaMi/pull/115). Tutte e quattro le PR hanno CI macOS/Windows rossa: #114 e #112 raggiungono `npm audit` e falliscono per `http-cache-semantics@4.2.0` nella catena di sviluppo `electron-builder → @electron/get → got → cacheable-request`; #113 e #115 falliscono prima dei test perché `@vitest/coverage-v8` richiede la **stessa** versione di `vitest`. La vulnerabilità dell'audit è presente anche nel lockfile di `main`, quindi va risolta prima di attribuire il rosso a Lucide o Electron. Un aggiornamento locale del lockfile ha rilevato inoltre advisory per `source-map-js@1.2.1` e la vecchia catena `global-agent → roarr → sprintf-js`; il tentativo locale con override `@electron/get@^5.1.0` e `source-map-js@^1.2.2` elimina le catene vulnerabili e porta l'audit a zero, ma richiede ancora i gate e il packaging. Non applicare `npm audit fix --force` né disabilitare l'audit.

Procedere nell'ordine M33 → M34 → M35/M36. Per ogni passaggio usare dati sintetici, controllare il diff delle dipendenze, aggiornare il lockfile con installazione riproducibile e verificare `npm ci`, baseline Node, lint, typecheck, test, build, documenti obbligatori e audit. Per modifiche a icone o UI aggiungere Playwright CLI IT/EN, chiaro/scuro a 1080 px; per Electron includere CSP, `app.asar`, smoke e packaging macOS/Windows in CI prima di un rilascio. Non cambiare schema workbook, dominio finanziario, IPC, telemetria o accesso di rete per questi aggiornamenti. Ogni PR originaria va chiusa soltanto dopo che la modifica equivalente è integrata o dopo una decisione motivata di non adottarla. Verificare che non restino PR aperte, eliminare i soli branch Dependabot dopo chiusura/merge e controllo CI, e lasciare `main` come unico branch locale e remoto; conservare tag e cronologia. La regola in `AGENTS.md` richiede il controllo e l'approvazione del proprietario sul commit finale prima di push, merge, tag o rimozione di branch.

## M33 — Lucide e ripristino dell'audit, PR #114

**Obiettivo:** aggiornare il vincolo `lucide-react` da `^1.48.0` a `^1.49.0` e risolvere il blocco comune dell'audit senza cambiare la UI o introdurre nuove capacità.

**Attività:** verificare changelog e diff della PR; aggiornare manifest e lockfile; eliminare dal grafo di sviluppo le catene vulnerabili tramite override mirati di `@electron/get` e `source-map-js`; controllare `npm ls` e `npm audit`; verificare icone, accessibilità, CSP e pacchetto. Se la PR bot diventa obsoleta a causa della correzione del lockfile, integrarla tramite branch sostitutivo e chiuderla come sostituita dopo merge verificato.

**Criteri di accettazione:** `npm ci` riproducibile; nessuna vulnerabilità nota in `npm audit`; lint, typecheck, test, build e documenti verdi; verifica Playwright IT/EN e chiaro/scuro a 1080 px; CI macOS/Windows verde prima dell'integrazione. Nessun dato privato nei test o negli artifact.

**Verifica locale 2026-10-07:** il lockfile risolve precisamente `lucide-react@1.49.0`, `@electron/get@5.1.0` anche per `electron-builder`, e `source-map-js@1.2.2`; elimina le vecchie catene `got/cacheable-request/http-cache-semantics` e `global-agent/roarr/sprintf-js`. Passano `npm ci`, baseline Node, lint, typecheck, 300 test in 50 file, build, controllo dei 15 documenti, CSP, `npm audit` con 0 vulnerabilità e 11 test Playwright con IT/EN, chiaro/scuro a 1080 px. Il pacchetto Windows locale supera build, ispezione `app.asar` senza file sensibili e avvio smoke dell'eseguibile unpacked. Restano da verificare CI e packaging/smoke macOS/Windows sul branch remoto; la modifica della major transitiva `@electron/get` rende questo gate obbligatorio. Branch locale `milestone/33-dependabot-lucide-audit`; push e merge attendono il controllo del commit finale previsto da `AGENTS.md`.

**Integrazione 2026-10-07:** il proprietario ha approvato il commit finale `ba2193e`. La [PR #116](https://github.com/gloutchov/ContaMi/pull/116) è stata integrata nel merge `fcffa44` dopo CI verde su [push](https://github.com/gloutchov/ContaMi/actions/runs/37601230639) e [PR](https://github.com/gloutchov/ContaMi/actions/runs/37601299619), e [packaging senza tag](https://github.com/gloutchov/ContaMi/actions/runs/37601311348) verde su macOS/Windows inclusi ispezione, smoke unpacked e installato. Anche la [CI di `main`](https://github.com/gloutchov/ContaMi/actions/runs/37602125597) è verde. La #114 è stata chiusa e il suo branch, insieme al branch M33 locale/remoto, è stato rimosso dopo i gate. Dependabot aveva nel frattempo aggiornato #114 alla successiva `lucide-react@1.52.0`; il lockfile verificato e integrato resta volutamente a `1.49.0`, mentre eventuali versioni future richiedono una valutazione separata. Nessuna release o tag è stata pubblicata.

## M34 — Aggiornamento Electron 44, PR #112

**Obiettivo:** valutare e adottare Electron 44.5.1 da 43.7.5 solo dopo M33, mantenendo isolamento e funzionamento del pacchetto desktop.

**Attività:** ricreare il lockfile dalla `main` aggiornata, verificare breaking change e compatibilità Node/Builder; eseguire test dei confini Electron, CSP, navigazione e permessi; ispezionare `app.asar` e verificare packaging e smoke di installazione su macOS e Windows. Chiudere #112 soltanto dopo merge della modifica verificata o motivare nel piano l'eventuale rifiuto dell'upgrade.

**Criteri di accettazione:** gate locali obbligatori e `npm audit` verdi; CI e packaging/smoke macOS/Windows verdi; nessuna regressione di sandbox, preload, IPC, CSP, blocchi di rete o salvataggio. Le build Electron 44 dichiarano e codificano macOS 13 come minimo, poiché Electron 44 non supporta macOS 12; la release `v1.22.2` resta su Electron 43. Nessuna release o tag senza i gate previsti.

**Verifica in corso 2026-10-07:** il commit Dependabot della #112 è stato applicato senza modifiche al manifest/lockfile sul branch locale `milestone/34-dependabot-electron`; la CI aggiornata della PR bot è verde su macOS e Windows. Un workflow Release senza tag sul branch bot verifica packaging e smoke su entrambe le piattaforme. Il codice non usa le API Electron 44 modificate per clipboard, certificati client, integrazione di subframe o librerie ANGLE. La configurazione locale aggiunge `minimumSystemVersion: "13.0"` al pacchetto macOS e allinea README, manuali IT/EN, quick start e modello di sicurezza. Prima della review servono i gate locali sul branch definitivo e la verifica CI/packaging dopo l'eventuale push approvato.

**Verifica locale 2026-10-07:** `electron@44.5.1` e `npm ci` sono compatibili con la baseline; preflight completo (baseline Node, landing, lint, typecheck, 300 test in 50 file, build e CSP), controllo dei 15 documenti e `npm audit` con 0 vulnerabilità sono verdi. Il pacchetto Windows Electron 44 supera build, ispezione `app.asar` e smoke dell'eseguibile unpacked. Il commit bot `bd61b41` supera la [CI macOS/Windows](https://github.com/gloutchov/ContaMi/actions/runs/37602435688) e il [packaging senza tag](https://github.com/gloutchov/ContaMi/actions/runs/37602778357), inclusi smoke dei pacchetti installati; il branch M34 aggiunge il limite macOS e la documentazione, quindi richiederà un proprio gate remoto prima del merge. Le [note ufficiali di Electron 44](https://www.electronjs.org/blog/electron-44-0) confermano che macOS 12 non è più supportato. Nessun workbook privato è stato aperto o usato nei test.

**Integrazione 2026-10-07:** il proprietario ha approvato il commit finale `532e207` e il minimo macOS 13. La [PR sostitutiva #117](https://github.com/gloutchov/ContaMi/pull/117) è stata integrata nel merge `aec11b7` dopo CI verde sul [push](https://github.com/gloutchov/ContaMi/actions/runs/37605206671) e sulla [PR](https://github.com/gloutchov/ContaMi/actions/runs/37605254013). Il [packaging senza tag](https://github.com/gloutchov/ContaMi/actions/runs/37605262173) ha superato su macOS e Windows audit, preflight, ispezione `app.asar`, smoke unpacked e installato; la [CI di `main`](https://github.com/gloutchov/ContaMi/actions/runs/37606001760) è verde su entrambi i sistemi. Dependabot ha chiuso automaticamente la #112 e rimosso il proprio branch; il branch M34 locale e remoto è stato rimosso solo dopo i gate. Nessuna release o tag è stata pubblicata.

## M35 — Coverage Vitest 5, PR #113

**Obiettivo:** preparare l'aggiornamento di `@vitest/coverage-v8` da 4.1.11 a 5.0.3 e verificare le differenze di copertura rispetto alla versione corrente.

**Attività:** esaminare configurazione e report esistenti, fissare la versione 5.0.3 e aggiungere i cambiamenti necessari ai test. Il pacchetto coverage 5 richiede `vitest@5.0.3`: il commit di M35 è una fase preparatoria e la verifica di installazione/CI è congiunta con M36, senza forzare peer dependency né integrare un albero non installabile.

**Criteri di accettazione:** dopo M36, `npm ci`, `npm test` e `npm run test:coverage` riproducibili e risultati di copertura esaminati; gate locali e CI macOS/Windows verdi sul changeset combinato.

**Verifica locale 2026-10-07:** il commit preparatorio `deaae72` modifica soltanto il vincolo di `@vitest/coverage-v8` e non è installabile isolatamente, come previsto dal vincolo peer esatto. Il confronto sul precedente `main` in un worktree temporaneo, poi rimosso, e sul changeset M35/M36 usa gli stessi due worker e tutti i 300 test. La copertura Vitest 4 → 5 passa da 78,60% a 78,53% per gli statement, resta 68,98% per i branch e 73,33% per le funzioni, e passa da 85,12% a 85,08% per le righe. I denominatori cambiano rispettivamente da 7101 a 7078 statement e da 5399 a 5383 righe nel report della versione 5; le differenze percentuali sono di 0,07 e 0,04 punti, senza regressioni nei test. Con il parallelismo predefinito, sia Vitest 4 sia Vitest 5 hanno superato il budget temporale del test di performance sotto strumentazione, pur passando il test isolato e `npm test` non strumentato. Lo script di copertura limita quindi i worker a due senza escludere test né allentare la soglia.

## M36 — Vitest 5 e chiusura delle PR accoppiate, PR #115

**Obiettivo:** aggiornare `vitest` da 4.1.11 a 5.0.3 insieme a M35, mantenendo affidabili test e copertura.

**Attività:** valutare la guida di migrazione, aggiornare `vitest` e lockfile, correggere solo incompatibilità dimostrate dai test, eseguire l'intera suite e la copertura; presentare i due commit distinti per review in un unico branch/PR sostitutivo, poiché le due PR Dependabot isolate falliscono entrambe su `npm ci`. Dopo merge verificato chiudere #113 e #115 come sostituite e rimuovere i rispettivi branch bot.

**Criteri di accettazione:** versioni Vitest e coverage esattamente compatibili; `npm ci`, lint, typecheck, test, coverage, build, documenti e audit verdi; CI macOS/Windows verde; nessuna modifica finanziaria o a dati utente. Al termine dell'intera sequenza, nessuna PR Dependabot aperta e solo `main` tra i branch locali/remoti.

**Verifica locale 2026-10-07:** il lockfile risolve `vitest@5.0.3` e `@vitest/coverage-v8@5.0.3`; `npm ci` è riproducibile. Il preflight completo con Node.js 24, landing, lint, typecheck, 300 test in 50 file, build renderer/Electron e CSP è verde. `npm run test:coverage` con due worker passa tutti i test e produce il confronto riportato in M35. Passano anche il controllo dei 15 documenti richiesti e `npm audit` con 0 vulnerabilità. Nessuna UI, logica finanziaria, API IPC, persistenza o capacità di rete è cambiata. CI macOS/Windows e chiusura delle due PR bot richiedono prima la review del commit finale prevista da `AGENTS.md`.

**Integrazione 2026-10-07:** il proprietario ha approvato il commit finale `f402b01`, preceduto dal commit preparatorio M35 `deaae72`. La [PR sostitutiva #118](https://github.com/gloutchov/ContaMi/pull/118) è stata integrata nel merge `fda287c` dopo CI verde sul [push](https://github.com/gloutchov/ContaMi/actions/runs/37609097046) e sulla [PR](https://github.com/gloutchov/ContaMi/actions/runs/37609154322), con preflight ed E2E macOS/Windows. Anche la [CI di `main`](https://github.com/gloutchov/ContaMi/actions/runs/37609642244) è verde su entrambi i sistemi. Dependabot ha chiuso automaticamente #113 e #115 ed eliminato i loro branch; il branch M35/M36 locale e remoto è stato rimosso dopo i gate. La verifica finale ha trovato zero PR aperte e soltanto `main` fra i branch locali e remoti. Nessuna release o tag è stata pubblicata.

## M37 — Release desktop 1.23.0 con Electron 44

**Obiettivo:** distribuire il runtime Electron 44 e la manutenzione M33–M36 come release desktop verificata, senza cambiare funzioni, dati, workbook v14, IPC o capacità di rete. Le build 1.23.0 richiedono macOS 13 o successivo su Intel/Apple Silicon; la precedente `v1.22.2` con Electron 43 resta disponibile per macOS 12. Windows resta `x64`.

**Attività:** fissare `1.23.0` in manifest e lockfile, aggiornare README, manuali IT/EN, quick start, landing, modello di sicurezza e note di release bilingui; verificare nel bundle macOS il campo `LSMinimumSystemVersion` tramite `plutil`. Non introdurre firma, notarizzazione, migrazione workbook o nuova dipendenza runtime.

**Gate prima della pubblicazione:** `npm ci`, baseline Node, landing, lint, typecheck, test, build, CSP, documenti obbligatori e audit senza vulnerabilità; Playwright IT/EN e chiaro/scuro a 1080 px per la landing; packaging Windows locale con ispezione `app.asar` e smoke. Dopo review del commit finale prevista da `AGENTS.md`, CI push/PR macOS e Windows e workflow Release senza tag sul branch devono superare packaging, controllo dei metadati macOS, ispezione e smoke unpacked/installato. Scaricare i sei pacchetti di prova, verificarne dimensioni e SHA-256 e confermare assenza di dati privati. Solo dopo merge e CI verde su `main` creare il tag annotato; CI del tag e workflow Release devono restare verdi, pubblicare DMG/ZIP ARM64 e x64 macOS, installer/ZIP Windows x64 e `SHA256SUMS.txt`. Ricalcolare i digest dei sette artifact pubblicati e riconciliarli col manifesto e i digest GitHub prima di dichiarare la release completata. Nessun branch va eliminato prima di merge e gate.

**Verifica locale 2026-10-07:** `npm ci` e `npm run preflight` superati (baseline Node, landing, lint, typecheck, 300 test in 50 file, build e CSP); controllo dei 15 documenti richiesti e `npm audit` con zero vulnerabilità. Playwright passa 7/7 test landing e 11/11 test desktop, inclusi IT/EN, chiaro/scuro, focus e larghezza 1080 px. Il test desktop esteso di accessibilità ha ora un limite di 60 secondi: isolato passa in 17,8 secondi e l'intera suite con quattro worker passa. Il packaging Windows locale `1.23.0` supera ispezione `app.asar` (nessun file sensibile) e smoke dell'eseguibile unpacked. Il packaging macOS, la CI remota e i checksum degli artifact pubblicati restano gate successivi alla review del commit finale.

**Rilascio 2026-10-07:** dopo l'approvazione del commit finale `dcb02d8`, la [PR #120](https://github.com/gloutchov/ContaMi/pull/120) è stata integrata nel merge `e5e268e`. CI del [push](https://github.com/gloutchov/ContaMi/actions/runs/37635576666), della [PR](https://github.com/gloutchov/ContaMi/actions/runs/37635639278), di [`main`](https://github.com/gloutchov/ContaMi/actions/runs/37636955827) e del [tag](https://github.com/gloutchov/ContaMi/actions/runs/37637623481) verdi su macOS e Windows. Il [packaging senza tag](https://github.com/gloutchov/ContaMi/actions/runs/37635653670) e il [workflow Release](https://github.com/gloutchov/ContaMi/actions/runs/37637624125) hanno superato audit, preflight, controllo di `LSMinimumSystemVersion=13.0`, ispezione `app.asar` e smoke unpacked/installato su entrambe le piattaforme. I sei pacchetti di prova sono stati scaricati, inventariati e sottoposti a SHA-256. Il tag annotato [`v1.23.0`](https://github.com/gloutchov/ContaMi/releases/tag/v1.23.0) punta al merge `e5e268e`; la release privata contiene sei pacchetti e `SHA256SUMS.txt`. I sei checksum del manifesto coincidono con i file scaricati e dimensioni e digest SHA-256 di tutti e sette gli asset coincidono con i metadati GitHub; SHA-256 del manifesto `2e0d2f4c0d35ce5bb89b4f1dc7504fc06717341bd76708b045cc276dc12905a9`. Le note bilingui dichiarano macOS 13+, la disponibilità di `v1.22.2` per macOS 12 e gli avvisi per pacchetti non firmati. Il branch di sviluppo M37 è stato rimosso localmente e dal remoto dopo i gate; nessun workbook o backup personale è entrato in Git o negli artifact.

## Patch grafici, menu release e integrità UUID

**Obiettivo:** correggere prima di M16 la leggibilità dei grafici piccoli nella modale immobili, il menu dell’app compilata e le collisioni UUID introdotte da ritocchi manuali al workbook.

**Attività pianificate**

- Sistemare i grafici compatti dei consumi e delle spese immobiliari — elettricità, gas, acqua, Telefono/Internet, Condominio e altri grafici analoghi — in modo che l’asse X e le etichette temporali siano visibili senza scrollbar verticale interna.
- Rivedere altezza, padding interno, area asse/etichette e overflow dei box grafico: la card può mantenere la sola scrollbar orizzontale quando la serie è larga, ma non deve tagliare verticalmente barre, assi o label né perdere la scala proporzionale delle barre.
- Verificare il caso reale mostrato nello screenshot del 2026-07-25, oltre a dataset sintetici con molti anni, valori zero, valori alti e categorie prive di dati.
- Ridurre i menu Electron nella versione compilata macOS e Windows, rimuovendo voci di debug/sviluppo e lasciando soltanto:
  - **File → Quit**, che deve chiudere completamente l’applicazione e non solo la finestra;
  - **Window**, con le azioni standard di ridimensionamento/gestione finestra supportate dalla piattaforma;
  - **Info**, con apertura della finestra informazioni dell’app.
- Aggiornare la finestra **Info** perché mostri il copyright `Copyright © 2026 Gloutchov`.
- All’apertura di un workbook, rilevare UUID duplicati nelle tabelle con identificativo, conservare la prima occorrenza e assegnare nuovi UUID alle successive senza eliminare righe o modificare importi, date e descrizioni.
- Riallineare soltanto i collegamenti transazione/registrazione non ambigui; in presenza di uno stesso riferimento copiato più volte, conservare entrambi i record ma rimuovere dalla copia successiva il collegamento ambiguo.
- Applicare la correzione direttamente alle sole celle interessate, tramite temporaneo verificato, backup recuperabile e sostituzione con rollback; mostrare un avviso bilingue dopo la riparazione.

**Criteri di accettazione**

- Nelle modali immobili l’asse X dei grafici compatti è visibile in tema chiaro/scuro, IT/EN e a larghezza minima 1080 px; non compare scrollbar verticale interna nei box dei grafici.
- Le barre dei grafici immobiliari e del confronto auto occupano l’altezza disponibile in proporzione ai rispettivi valori, incluso il valore massimo.
- Serie storiche larghe restano consultabili orizzontalmente senza tagliare l’asse X o la base delle barre.
- Le build compilate macOS e Windows non mostrano menu Electron di default o voci di sviluppo; `Quit` termina l’applicazione completa e il processo non resta attivo.
- La finestra **Info** è accessibile da menu e riporta correttamente nome/versione applicazione e `Copyright © 2026 Gloutchov`.
- Un workbook modificato manualmente con UUID duplicati viene riaperto con lo stesso numero di righe e gli stessi valori economici; gli UUID risultano univoci e gli eventuali riferimenti univoci restano bidirezionali.
- Prima della correzione automatica viene conservato un backup in `.contami-backups`; una seconda apertura del file già corretto non lo riscrive né crea nuovi backup.

**Test richiesti:** unit/integration test per configurazione menu e handler di quit; test renderer dei grafici compatti con dataset sintetici; test di dominio e round-trip per UUID duplicati e collegamenti; Playwright IT/EN e chiaro/scuro a 1080 px sulla modale immobile; smoke dei pacchetti compilati macOS/Windows verificando menu, quit completo e finestra Info.

**Documentazione:** aggiornare README/manuali se cambia il comportamento dei menu o della finestra Info; aggiornare MAP/SECURITY_MODEL solo se cambiano file, IPC, confini Electron o modello di packaging.

**Stato locale 2026-07-25:** implementati layout e scala proporzionale dei grafici compatti condivisi da immobili e confronto auto, menu compilato ridotto, finestra Info, riparazione conservativa degli UUID duplicati e bump versione `1.3.2`. La correzione UUID modifica solo le celle necessarie, conserva tutte le righe, riallinea i collegamenti non ambigui e passa da temporaneo verificato, backup e rollback. Una copia privata aggiornata è stata corretta e verificata localmente, restando esclusa da Git e release. La verifica Playwright su dati sintetici conferma asse X visibile, assenza di overflow verticale e barre proporzionate all’altezza della pista. Gate locale verde: lint, typecheck, 90 test unit/integration, build renderer/Electron, controllo documentazione, `npm audit` con 0 vulnerabilità e Playwright IT/EN chiaro/scuro a 1080 px; l’ispezione ASAR della parte grafici/menu resta valida. Lo smoke locale del pacchetto macOS non arriva al codice applicativo e termina con `SIGABRT` durante la registrazione AppKit dell’app non firmata; resta da riverificare nel workflow release macOS/Windows prima della pubblicazione.

## Patch limiti e chiusura rate

**Obiettivo:** impedire che un pagamento rateale continui a generare scadenze fino a fine anno dopo l’esaurimento del numero di rate indicato.

**Comportamento previsto**

- La sincronizzazione genera al massimo il numero di rate residue e non supera l’eventuale data di fine.
- La conferma di una rata riduce di una unità il residuo e aggiorna la prossima scadenza.
- Dopo l’ultima conferma la ricorrenza viene chiusa logicamente, le righe pianificate residue scompaiono e tutte le rate confermate restano nello storico.
- Il rollover conserva il residuo aggiornato e genera nel nuovo workbook soltanto le rate ancora dovute nell’anno nuovo.
- Per piani storici caricati da un altro foglio, `nextDueDate` rappresenta la prima rata non pagata e `remainingInstallments` il solo residuo, non la data iniziale e il numero originario del piano.
- Le ricorrenze non rateali continuano a essere pianificate fino alla data di fine o alla fine dell’anno.
- In Impostazioni, il pulsante per importare un file compilato è allineato verticalmente al menu della strategia duplicati; il testo di aiuto occupa una riga separata e il layout resta impilato sotto i 900 px.

**Test richiesti:** unit test sintetici per limite numerico, data di fine, decremento progressivo, chiusura automatica, conservazione delle rate confermate e piano a cavallo d’anno; regressione completa dei test di dominio e integrazione; Playwright dell’allineamento importazione in IT/EN, chiaro/scuro e a 1080 px.

**Documentazione:** aggiornare manuali IT/EN, README, MAP e versione applicativa. Non sono previste modifiche a UI, traduzioni, schema workbook, IPC o modello di sicurezza.

**Esito 2026-07-27:** implementata nel commit `9e4290a` sul branch `patch/1.3.3-installment-limits` e integrata in `main` dal merge commit `5e0a2f3`. Gate locale verde: lint, typecheck, 93 test unit/integration, build renderer/Electron, controllo documentazione, `npm audit` con 0 vulnerabilità e Playwright IT/EN chiaro/scuro a 1080 px, incluso il controllo geometrico dell’allineamento tra strategia duplicati e pulsante di importazione. CI verdi sul branch (`30273773479`), su `main` (`30273847224`) e sul tag `v1.3.3` (`30273854813`). Il workflow Release `30273854755` ha completato packaging, ispezione, smoke installato e pubblicazione privata per macOS ARM64/x64 e Windows x64; gli asset includono DMG, ZIP, installer Windows e `SHA256SUMS.txt`.

## Revisione roadmap — 2026-08-01

- Il 2026-08-01 è stata inserita M22 subito dopo M16 per aggiornare la baseline Node.js e la toolchain, risolvere la ricorrenza segnalata dalla PR Dependabot #45 e integrare `jsdom` 30; M9, M10 e M11 slittano rispettivamente ai checkpoint `v1.11.0`, `v1.12.0` e `v1.13.0`.
- È stata aggiunta M23 come ultima milestone della roadmap per realizzare in `docs/` il sito bilingue compatibile con GitHub Pages, con identità visiva ContaMì, panoramica delle funzioni, screenshot/GIF sintetici e link a download e repository. Il checkpoint desktop inizialmente previsto come `v1.14.0` è stato successivamente sostituito dal versionamento web separato `landing-v1.0.x`.
- Il 2026-08-01 è stata inserita M21 davanti alle attività ancora pianificate per distinguere competenza e incasso delle rate di affitto e correggere il caso di pagamento tardivo; M19, M16, M9, M10 e M11 slittano rispettivamente ai checkpoint da `v1.8.0` a `v1.12.0`.
- Il 2026-08-01 è stata inserita M20 davanti a tutte le attività ancora pianificate: introduce Casse, trasferimenti interni e indicatori di perdita; M19, M16, M9, M10 e M11 slittano rispettivamente ai checkpoint da `v1.7.0` a `v1.11.0`.
- Inserite M17, M18 e M19 prima di M16 e delle successive attività di hardening, integrità dei salvataggi e CSP.
- M17 raccoglie i filtri mancanti nelle modali di Immobili, automobili, investimenti e comparti pensione, completa il filtro descrizione delle Spese condivise e porta **Aggiorna valore** nel dettaglio dell’investimento.
- M18 verifica e rende obbligatoria la rappresentazione nelle Transazioni dei Versamenti e delle Liquidazioni di investimenti e comparti, sia una tantum sia periodici, mantenendoli trasferimenti patrimoniali senza doppio conteggio.
- M19 introduce cambi tariffa con decorrenza mensile e cronologia persistente: lo storico confermato resta immutato e vengono aggiornate soltanto le pianificazioni future interessate.
- Il filtro delle automobili già previsto in M16 è stato anticipato in M17. Il 2026-08-01 è stata annullata la rinomina Automobile→Trasporti perché troppo generica; M16 resta dedicata al collegamento atomico e stabile dei pagamenti rateali con le Ricorrenze e alla correzione dei relativi cicli di vita.
- La sequenza desktop era stata inizialmente ripianificata fino a `v1.14.0`; la previsione è stata superata dalla consegna separata della landing. L’app desktop resta locale e non introduce rete, telemetria, cloud o dati reali nei test; l’artifact web non amplia le capacità di rete del pacchetto Electron.

## Chiusura roadmap — 2026-08-05

- Tutte le milestone elencate nella tabella sono completate o rilasciate; non esistono milestone correnti assegnate o aperte.
- La sequenza desktop termina con M11 e `v1.13.0`; M23 è stata pubblicata separatamente tramite `landing-v1.0.0`, corretta con `landing-v1.0.1` e distribuita da `main/docs` mediante GitHub Pages.
- Il precedente checkpoint desktop `v1.14.0` non è più previsto. Ogni ulteriore sviluppo funzionale richiederà una nuova milestone e un nuovo checkpoint esplicitamente aggiunti a questo piano.

## Riapertura roadmap — 2026-08-08

- La richiesta di distinguere il netto filtrato dai saldi assoluti ha aperto M24 sul branch `milestone/24-transaction-balance-summaries` e assegnato il nuovo checkpoint desktop `1.14.0`.
- M24 non altera workbook, dati persistenti o confini di sicurezza: interviene sulle trasformazioni pure dei riepiloghi, sulla vista Transazioni, sulle traduzioni, sui test e sulla documentazione.
- M24 è stata integrata dalla PR `#61` e pubblicata come release desktop `v1.14.0` dopo il completamento di CI, packaging, smoke e verifica dei checksum su macOS e Windows.

## Riapertura roadmap — 2026-08-22

- La richiesta di un resoconto immobili destinato al comproprietario ha aperto M25 sul branch `milestone/25-property-owner-reports` e assegnato il checkpoint desktop `1.15.0`.
- M25 riusa registrazioni, consuntivi annuali e quota di proprietà dello schema v9: non richiede migrazioni e non modifica il workbook durante stampa o esportazione.
- La generazione resta interamente locale; PDF e stampa attraversano un nuovo canale IPC ristretto e validato, senza esporre percorsi, HTML o dati finanziari grezzi oltre il renderer già autorizzato.
- M25 è stata integrata dalla PR `#71` e pubblicata come release desktop `v1.15.0` dopo il completamento di CI, packaging, smoke e verifica dei checksum su macOS e Windows.

## Riapertura roadmap — 2026-08-29

- La segnalazione di modifiche ripetute che gonfiano capitale investito e saldi ha aperto M26 sul branch `milestone/26-investment-capital-reconciliation` e assegnato il checkpoint desktop `1.16.0`.
- La prima fase corregge e verifica l'aggiornamento in posto della coppia Movimento investimento↔Transazione e la sua incidenza differenziale sul Conto/Cassa, usando il workbook reale soltanto per diagnosi locale in sola lettura e test permanenti esclusivamente sintetici.
- La seconda fase aggiunge capitale iniziale, versamenti successivi, liquidazioni e saldo netto nelle viste complessive e di dettaglio di Investimenti e Pensione Integrativa, aggregando soltanto le posizioni finali per evitare doppio conteggio; in Panoramica espone inoltre il patrimonio al netto degli immobili.

## Riapertura roadmap — 2026-09-05

- La richiesta di rendimenti percentuali mensili e annuali ha aperto M27 sul branch `milestone/27-asset-return-charts` e assegnato il checkpoint desktop `1.17.0`.
- Investimenti e comparti useranno rendimenti depurati da Versamenti e Liquidazioni, con Modified Dietz mensile e collegamento geometrico annuale; lacune di valorizzazione, anni parziali e stime da consuntivi storici resteranno espliciti.
- Gli immobili locati useranno un rendimento locativo netto separato, basato su competenza dei canoni, spese confermate e valore di mercato di riferimento. La funzione resta locale e non introduce quotazioni esterne, rete, telemetria o nuovi privilegi del renderer.

## Decisione futura — Cifratura portabile

La precedente M12 non fa più parte della sequenza di sviluppo né ha una versione assegnata. ContaMì non implementerà ora una cifratura applicativa: workbook, temporanei e backup restano interoperabili e protetti tramite permessi del filesystem, FileVault/BitLocker, blocco della sessione e backup adeguati.

La decisione potrà essere rivalutata in futuro soltanto se esisterà una soluzione standard, manutenibile e verificabile che conservi apertura diretta, modifica, salvataggio, importazione Numbers e recupero con Excel e Numbers su macOS e Windows. Non saranno accettati contenitori proprietari, dipendenze cloud, chiavi in preferenze o log, né soluzioni che rendano il recupero meno affidabile.

## Checklist obbligatoria di chiusura per ogni milestone

La checklist seguente è un gate riutilizzabile da verificare alla chiusura di ciascuna milestone; non è il registro cumulativo dello stato del progetto. Gli esiti effettivi sono riportati nella tabella e nei registri di avanzamento.

- [ ] Branch milestone creato.
- [ ] Implementazione e migrazioni completate.
- [ ] Lint, typecheck e test pertinenti eseguiti.
- [ ] Smoke test o verifica manuale eseguiti.
- [ ] Versione sincronizzata quando prevista.
- [ ] `README.md`, `ISTRUZIONI.md` e `INSTRUCTIONS.md` aggiornati.
- [ ] `SECURITY_MODEL.md` aggiornato per cambi a sicurezza, rete, dati, file, IPC, logging o distribuzione.
- [ ] `MAP.md` e `AGENTS.md` aggiornati se struttura o regole operative cambiano.
- [ ] `PLAN.md` aggiornato con esito e limiti.
- [ ] Commit finale creato e diff controllato.
- [ ] PR/merge verso `main` eseguito secondo il flusso previsto.
- [ ] CI verificata sul branch/PR e su `main`.
- [ ] Tag annotato di checkpoint `milestone/C<numero>` creato su `main`, pubblicato e verificato per ogni milestone; tag versione e release soltanto quando previsti e approvati.
- [ ] Artifact e checksum verificati quando esiste una release.
- [ ] Branch obsoleto eliminato solo dopo merge e verifiche.

## Registro di avanzamento — 2026-07-18

- M0: analizzato localmente e senza upload il workbook Numbers 26.3.1 (11 fogli, 43 tabelle nella sezione immobili); hash sorgente conservato nella nota di analisi e file originale intatto. Repository GitHub privato creato come `gloutchov/Contami`: GitHub non accetta `ì` nel nome tecnico e aveva convertito `Contamì` in `Contam-`, quindi è stata scelta la variante pulita più vicina.
- M1: shell Electron/React modulare, branding, i18n IT/EN, tema sistema/chiaro/scuro, configurazione validata e documenti obbligatori completati. Verifica Playwright di tutte le viste: 0 errori e 0 warning console.
- M2: schema workbook aggiornato alla v2 con 15 fogli, lettura/migrazione v1, round-trip validato, scrittura temporanea e rilettura, backup (10), rollback e rilevamento modifiche esterne. Il mirror `.numbers` è stato collaudato con successo sulla nuova installazione **Numbers Creator Studio**, rilevata tramite bundle id `com.apple.Numbers`.
- M3/M4: inserimenti guidati, CRUD controllato, dettagli, filtri e dashboard generale/tematiche completati; chiusura/riapertura logica e transazioni pianificate da ricorrenze implementate.
- M5: rollover estratto in funzione di dominio e coperto da casi di test per saldi, posizioni attive, valutazioni, ricorrenze e spese condivise.
- M6: sandbox/isolamento/CSP/IPC allowlist/blocco rete, misure prestazionali su dataset ampi, accessibilità, supply chain e smoke dei pacchetti completati; audit npm con 0 vulnerabilità e checkpoint `v0.9.0` verificato su macOS e Windows.
- M7: repository privato e workflow CI/release macOS+Windows con checksum configurati; CI cross-platform verde nel run `29643193163`. Per scelta progettuale le preview sono prodotte senza certificati e senza firma ad-hoc del bundle. Il crash del primo bundle Apple Silicon dipendeva dai metadati Unicode del pacchetto, non da Gatekeeper: bundle, metadati tecnici ed eseguibile usano `Contami`, mentre logo, titolo e UI mantengono `ContaMì`. Il bundle ARM non firmato supera lo smoke locale mantenendo l’Hardened Runtime predefinito. Manuali e note release documentano Gatekeeper, SmartScreen e Smart App Control senza suggerire di disattivare globalmente le protezioni. La preview `v0.1.0` precede la futura stabile `v1.0.0`.
- M8: schema v3 con migrazione v1/v2, sincronizzazione bidirezionale, CRUD, filtri/parziali, viste di dettaglio, dashboard storiche, grafici dei consumi domestici e sezione Automobile completati. Investimenti e Pensione Integrativa restano aree distinte; il rollover conserva consuntivi dettagliati per immobile/utenza, investimento/comparto e veicolo. Il workbook personale 2026 è stato ricostruito localmente dalla nuova copia Numbers, validato con rilettura dell’adapter applicativo e mantenuto escluso da Git e release; nessun dato reale è usato nei test o nella documentazione. Preflight locale completato con 29 test automatici, build renderer/Electron, controllo documenti, audit npm senza vulnerabilità e verifica Playwright IT/EN, chiaro/scuro a 1080 px senza errori console. CI cross-platform verde sul branch nel run `29694831210` e su `main` nel run `29694927686`; il checkpoint fu inizialmente pubblicato come preview storica `v0.2.0` ed è stato successivamente promosso, senza cambiare il perimetro funzionale, al tag di maturità `v0.8.0`. Gli artifact restano non firmati come documentato.

## Registro ritocchi — 2026-07-19

- Panoramica: le liste recenti usano la data odierna, escludono movimenti futuri/pianificati e distinguono le spese ricorrenti confermate.
- UI: filtri distribuiti su tutta la larghezza disponibile in Transazioni, Ricorrenze e Spese condivise, con etichette accessibili per i controlli.
- Immobili: aggiunti gli indicatori bilingui Telefono/Internet e Canone TV alla residenza, con aggregazione testata su categoria e descrizione.
- Pensione Integrativa: nuova area separata dagli Investimenti con pulsanti **Crea pensione** e **Crea comparto**; Fondo Pensione Fideuram è il raccoglitore e Linea Equilibrio, Linea Valore e Linea Crescita sono i comparti correlati. Dashboard e patrimonio evitano il doppio conteggio.
- Avvio: se il workbook ricordato è stato spostato o cancellato, il percorso obsoleto viene rimosso e l’app si apre nello stato non configurato con le azioni per aprire o creare un file; workbook non validi continuano a produrre errore senza essere sovrascritti.
- Impostazioni: categorie e metodi di pagamento mostrano un badge con il numero di utilizzi prima dei comandi di modifica; il conteggio include tutte le registrazioni collegate ed è condiviso con la protezione dalla cancellazione.
- Spese condivise: l’importazione privata è stata ricostruita dai dodici prospetti mensili `SPESE ORDINARIE`, riconciliando le quote al centesimo e collegando soltanto le corrispondenze certe con le Transazioni.
- Investimenti e Pensione Integrativa: i grafici cifra investita/controvalore usano tutte le valutazioni e i movimenti datati disponibili, con etichette temporali compatte e aggregazione dei comparti.
- Automobile: il confronto usa i nomi delle vetture sull’asse X e il costo/km sull’asse Y; per la vettura corrente distanza e costi provengono dalle registrazioni di dettaglio, mentre i consuntivi storici restano disponibili per le vetture precedenti.

## Revisione del piano — 2026-07-20

- Ripristinata la progressione di maturità originaria: la `v0.2.0` resta la preview storica precedente e il perimetro funzionale completato con M8 è stato promosso alla `v0.8.0`; `v0.9.0` e `v1.0.0` restano rispettivamente i gate di hardening e stabilità installabile.
- Corretti gli stati superati: il mirror Numbers e la CI M8 risultano collaudati; la checklist generale è esplicitamente un modello di gate e non un elenco globale di attività ancora aperte.
- `npm install` conclude con 0 vulnerabilità note ma segnala pacchetti transitivi deprecati. Le catene correnti partono da `exceljs` (`lodash.isequal`, `fstream`, `rimraf`, `glob`, `inflight`) e dalla toolchain `electron-builder` (`boolean`, `rimraf`, `glob`, `inflight`); nessuno di questi pacchetti è una dipendenza diretta di ContaMì. Il gate `v0.9.0` deve rivalutare gli aggiornamenti upstream o alternative compatibili senza usare override non verificati.
- npm richiede inoltre di autorizzare consapevolmente gli script di installazione di `esbuild` e `electron-winstaller`; la decisione e l’eventuale configurazione riproducibile vanno verificate insieme alla build e al packaging, senza approvazioni automatiche indiscriminate.
- Revisione applicativa `v0.8.0`: corretti controvalori di investimenti e comparti pensione includendo movimenti confermati e valutazioni in ordine temporale; aggiunto il versamento iniziale con Transazione collegata e limitato il badge Ricorrente ai soli collegamenti espliciti.
- Immobili: aggiunta valutazione per totale o €/m²; introdotti flussi dedicati Utenze (fasce F1/F2/F3/F2+F3, m³ gas/acqua) e Tasse (Canone TV, IMU, TARI, numero rata e checkbox per il riepilogo delle Spese comuni), collegati atomicamente a Transazioni e opzionalmente a Spese condivise tra persone. I dettagli propongono tutti i dodici mesi e i grafici di valore commerciale ed entrate/uscite seguono le date effettive degli inserimenti.
- Preflight della revisione completato con lint, typecheck, build renderer/Electron e 42 test automatici; controllo documentale superato. La verifica visiva interattiva delle nuove modali resta da ripetere quando è disponibile un browser integrato o sull'app Electron locale.

## Avvio e chiusura M6 — 2026-07-21

- Creato il branch `milestone/06-hardening` dal checkpoint pulito `v0.8.0`; chiarita nel registro M8 la distinzione tra preview storica `v0.2.0` e promozione di maturità `v0.8.0`.
- Rafforzato il confine Electron: IPC accettato soltanto dal frame principale e dall’URL autorizzato, tuple e arità validate, blocco anche di WebSocket/webview/drag navigation, doppio diniego delle autorizzazioni e DevTools disabilitati nel pacchetto.
- Migliorata l’accessibilità delle modali con focus iniziale, contenimento Tab/Shift+Tab, Escape e ripristino del focus; aggiunti riduzione movimento, navigazione tradotta e stato di salvataggio annunciato.
- Ottimizzate dashboard e valorizzazione investimenti eliminando scansioni ripetute; aggiunto un budget automatico con 25.000 transazioni, 1.200 immobili e 1.200 investimenti sintetici.
- Aggiunti Playwright riproducibile a 1080 px per IT/EN, chiaro/scuro, focus e overflow, smoke dell’eseguibile unpacked nei workflow release, controllo del perimetro `asar`/packaging e pin SHA delle GitHub Actions.
- L’audit M6 ha rilevato la vulnerabilità high di `shell-quote 1.8.4` nella toolchain `concurrently`: risolta con override compatibile `>=1.10.0`. Gli script npm sono ora negati salvo allowlist versionata per i soli `esbuild@0.28.1` ed `electron-winstaller@5.4.0` necessari.
- Il percorso di avvio Electron con profilo QA separato supera lo smoke locale. Il packaging Windows locale resta bloccato prima della copia applicativa da un lock `EPERM` sulla rinomina dell’Electron appena estratto, riprodotto anche fuori sandbox; la verifica dei pacchetti effettivi resta quindi affidata alla CI macOS/Windows prima di promuovere `v0.9.0`.
- Gate locale M6 superato: lint, typecheck, build renderer/Electron, 48 test Vitest, Playwright Chromium, controllo documentale e `npm audit` con 0 vulnerabilità; i successivi gate CI e release hanno poi completato la verifica multipiattaforma riportata nei punti seguenti.
- PR M6 `#12` unita nel commit `8f0d663`; CI macOS/Windows verde sulla PR nel run `29820819987` e su `main` nel run `29821309419`. Manifest e lockfile sono sincronizzati a `0.9.0`; resta il solo gate del workflow release sul tag con artifact, smoke e checksum.
- Preparazione release unita con PR `#13` nel commit `3db6cbd`; CI finale verde su PR e `main`. Il tag annotato `v0.9.0` ha completato CI nel run `29822581872` e Release nel run `29822581930`: packaging e smoke degli eseguibili superati su macOS e Windows, sei artifact `0.9.0` pubblicati e digest riconciliati con `SHA256SUMS.txt`. M6 è completata; la release resta una preview privata non firmata.

## Avvio e chiusura M7 — 2026-07-21

- Creato `milestone/07-release` dalla `main` pulita successiva a M6 e corrette le due descrizioni storiche che presentavano ancora come incompleti gate già superati da `v0.9.0`.
- Sincronizzati manifest e lockfile a `1.0.0`; aggiunti ispezione del contenuto effettivo di `app.asar` e delle risorse, installazione temporanea da DMG/NSIS, avvio smoke e rimozione automatica sui runner macOS/Windows.
- Aggiornati workflow, README, quick start, manuali IT/EN, mappa e modello di sicurezza per descrivere la release stabile e le procedure esplicite di installazione/disinstallazione; gli artifact restano privati e non firmati.
- Gate locali superati: preflight con 48 test, Playwright IT/EN e chiaro/scuro a 1080 px, controllo documentale, audit con 0 vulnerabilità, packaging Windows, ispezione `app.asar`, smoke unpacked e ciclo NSIS di installazione/avvio/rimozione.
- PR M7 `#15` unita nel commit `956c826`; CI macOS/Windows verde sulla PR nel run `29832816551` e su `main` nel run `29834535669`. La release candidate manuale `29834862508` ha verificato i pacchetti installati su entrambi i sistemi senza eseguire il job di pubblicazione.
- Il tag annotato `v1.0.0` ha completato CI nel run `29837197589` e Release nel run `29837197402`: packaging, ispezione, smoke unpacked e installato superati su macOS e Windows; sei artifact stabili pubblicati e tutti i digest riconciliati con `SHA256SUMS.txt`. La release privata resta deliberatamente non firmata, come documentato.

## Revisione roadmap — 2026-07-21

- Rimossa la precedente M9 dedicata a dati web, quotazioni immobiliari e mercati ISIN perché non più richiesta; ContaMì resta interamente local-first e continua a bloccare la rete.
- Pianificati hardening dell’apertura workbook (M9), integrità e concorrenza dei salvataggi (M10), CSP senza stili inline (M11) e un gate di fattibilità per la cifratura portabile (M12).
- Firma, notarizzazione e Authenticode restano fuori dalle milestone finché non saranno disponibili le relative credenziali.

## Estensione roadmap — 2026-07-23

- Priorità aggiornata su richiesta del proprietario: M13, M14 e M15 precedono M9, M10 e M11, così template e importazione possono essere collaudati prima sui dati storici locali.
- Avviata M13 per sostituire Canone TV, IMU e TARI hardcoded con un catalogo tasse configurabile, portabile nel workbook e migrato senza perdita dello storico.
- Pianificata M14 per generare da Impostazioni otto template Excel versionati, con colonne guidate e menu a discesa alimentati dai cataloghi disponibili.
- Pianificata M15 per importare i template con preflight, anteprima, diagnostica per riga, gestione esplicita dei duplicati e applicazione atomica con backup e rollback.
- La precedente M12 è stata rimossa dalla sequenza e riclassificata come decisione futura senza implementazione o versione assegnata.
- Le nuove funzioni restano interamente locali: non introducono rete, telemetria, servizi cloud, macro o uso di dati personali in test e documentazione.

## Avvio e chiusura M13 — 2026-07-23

- Creato il branch `milestone/13-configurable-taxes` e portato manifest e lockfile a `1.1.0`; la milestone è stata integrata in `main`, taggata e pubblicata dopo la verifica multipiattaforma.
- Introdotto nel dominio il catalogo `TaxType` con UUID stabile, nome univoco senza distinzione tra maiuscole e minuscole, ambito residenza/locazione/entrambi, da 1 a 24 rate e stato attivo/archiviato.
- Migrato il workbook allo schema v4 con il foglio `Tax Types`; le migrazioni v1, v2 e v3 creano Canone TV, IMU e TARI e trasformano deterministicamente le precedenti tasse hardcoded in riferimenti `taxTypeId` e numeri di rata.
- Aggiunto in Impostazioni il CRUD bilingue delle tasse con conteggio utilizzi: una tassa inutilizzata può essere eliminata previa conferma, mentre una tassa già referenziata può soltanto essere archiviata e resta disponibile nello storico.
- I moduli immobiliari propongono soltanto tasse attive e compatibili con il tipo di immobile, rispettano il numero di rate configurato e continuano a collegare atomicamente Transazioni e Spese condivise; rollover e round-trip preservano l’intero catalogo.
- Aggiornati README, manuali IT/EN, MAP e SECURITY_MODEL; tutti i test e la documentazione usano esclusivamente dati sintetici.
- Gate locale M13 superato: lint, typecheck, build renderer/Electron, 54 test Vitest, Playwright Chromium a 1080 px con creazione e uso della tassa in IT/scuro e verifica EN/chiaro, controllo documentale e `npm audit` con 0 vulnerabilità. Durante il gate `fast-uri` è stato aggiornato transitivamente dalla 3.1.3 alla 3.1.4 per correggere l’avviso high dell’audit.
- Commit M13 `9a0abab`; CI del branch verde nel run `29996313238`, CI dei push `main` e tag verdi nei run `29996589713` e `29996589833`. Il tag annotato `v1.1.0` ha completato la Release nel run `29996589794`: packaging, ispezione e smoke installato superati su macOS e Windows, sei artifact applicativi pubblicati e checksum raccolti in `SHA256SUMS.txt`. Il branch M13 è stato rimosso localmente e dal remoto dopo merge e CI.

## Avvio e chiusura locale M14 — 2026-07-23

- Creato il branch `milestone/14-import-templates` e portati manifest, lockfile e documentazione applicativa a `1.2.0`.
- Definiti otto contratti di importazione v1 con intestazioni `snake_case`, campi obbligatori/condizionali/opzionali, chiavi gerarchiche scelte dall’utente e liste chiuse bilingui per residenza, immobili in affitto, transazioni, investimenti, fondo pensione, spese condivise, ricorrenze e automobile.
- Aggiunto un generatore Excel isolato dal workbook autorevole: produce un foglio dati visibile e due fogli tecnici `veryHidden` protetti, fino a 5.000 righe, date e numeri tipizzati, convalide tramite intervalli denominati, metadati verificabili e nessuna formula di cella, macro o link esterno. I cataloghi attivi sono incorporati con UUID soltanto quando provengono da un workbook configurato.
- Integrati dialogo nativo, servizio main, IPC/preload minimo e sezione bilingue **Importazione dati / Data import** in Impostazioni; al renderer tornano solo annullamento e nome file, mai il percorso completo.
- Pubblicata la specifica [documents/import-template-spec.md](documents/import-template-spec.md) e aggiornati manuali IT/EN, README, MAP e SECURITY_MODEL usando esclusivamente dati vuoti o sintetici.
- Gate locale M14 superato: preflight completo con lint, typecheck, build renderer/Electron e 63 test Vitest; Playwright Chromium in IT/scuro e EN/chiaro a 1080 px; controllo documentale; `npm audit` con 0 vulnerabilità. Gli otto file hanno superato round-trip ExcelJS, metadati, protezioni, menu, cataloghi vuoti/popolati, assenza di formule/link e il test produttivo da 5.000 righe.
- Excel desktop, LibreOffice e Numbers non sono installati o disponibili in questa sessione Windows: l’apertura visiva indipendente dei template resta quindi un gate manuale/CI da eseguire sulle piattaforme in cui tali applicazioni sono disponibili. Commit, push, CI multipiattaforma, tag e release costituiscono i successivi passi di pubblicazione.
- Pubblicazione M14 completata: commit funzionale `8084861`, PR `#17` e merge commit `a517d10`; CI verde sul branch (`30000488158`), sulla PR dopo il rerun di un errore transitorio dell’endpoint npm audit (`30005793095`), su `main` (`30006137711`) e sul tag (`30006488191`). Il tag annotato `v1.2.0` ha completato la Release nel run `30006488140`: packaging, ispezione e smoke installato superati su macOS e Windows, sei artifact applicativi pubblicati e checksum raccolti in `SHA256SUMS.txt`.

## Avvio e chiusura M15 — 2026-07-23/24

- Creato il branch `milestone/15-guided-import` da `main` sincronizzato e portati manifest, lockfile e documentazione applicativa a `1.3.0`.
- Implementati preflight `.xlsx`, parser e pianificazione per tutti gli otto template, strategie ignora/crea/aggiorna per identità esatte, riferimenti catalogo UUID o nome univoco, anteprima opaca nel main e diagnostica localizzata senza valori finanziari nei log.
- La conferma riusa i comandi di dominio in una trasformazione in memoria e salva una sola volta tramite il repository esistente: controllo revisione, backup, verifica di rilettura, sostituzione atomica e rollback restano invariati.
- Aggiunti flusso Impostazioni IT/EN, anteprima accessibile, riepilogo create/aggiorna/ignora/importi e copertura sintetica per otto tipologie, formule/macro, versioni, riferimenti, duplicati, annullamento, conferma, backup e atomicità.
- Gate locale M15 superato: lint, typecheck, build renderer/Electron, 76 test Vitest, controllo documentale e `npm audit` con 0 vulnerabilità; Playwright Chromium superato in IT/scuro e EN/chiaro a 1080 px con anteprima, focus da tastiera, conferma, assenza di overflow ed errori console.
- Collaudo manuale del proprietario completato con dati locali: l'anteprima ha identificato riferimenti e valori non validi, la correzione guidata ha risolto gli errori e l'importazione finale di categorie e registrazioni immobiliari è riuscita. I file usati restano esclusi da Git e non sono stati copiati in fixture o servizi remoti.
- Pubblicazione M15 completata: commit funzionale `3b6c950`, PR `#18` e merge commit `b0bded4`; CI verde sulla PR (`30101556907`), su `main` (`30101882085`) e sul tag (`30102161837`). Il tag annotato `v1.3.0` ha completato la Release nel run `30102161664`: packaging, ispezione e smoke installato superati su macOS e Windows, sei artifact applicativi pubblicati e checksum raccolti in `SHA256SUMS.txt`.

## Patch residenza e storico immobili — 2026-07-25

- Avviato il branch `patch/1.3.1-residence-property-history` da `milestone/16-transport-improvements`; dopo approvazione del proprietario la patch è stata committata, mergiata in `main`, taggata come `v1.3.1`, pubblicata e il branch locale è stato eliminato.
- Portato il workbook allo schema v5 aggiungendo a `Property History` i campi aggregati `phoneInternetCost` e `condominiumCost`; i workbook v1, v2, v3 e v4 vengono migrati in memoria e validati come v5.
- Corretti gli indicatori della residenza per riconoscere utenze importate tramite `detailKind` e kWh elettrici da fasce F1/F2/F3/F23; Telefono/Internet e Condominio confluiscono anche nello storico annuale.
- Spostati i filtri descrizione/mese prima dello storico nella modale immobile e aumentato lo spazio verticale dei grafici delle utenze per evitare scrollbar verticali interne.
- Aggiunto il comando atomico per registrare una rata di affitto come entrata ricorrente direttamente dalla nuova registrazione immobile; la rata corrente viene collegata alla ricorrenza e le rate future pianificate restano coerenti con il modello delle Ricorrenze.
- Commit funzionale `772f187` e merge commit `ea53d29`; CI su `main` e sul tag `v1.3.1` verdi. Il workflow Release `30159557120` ha completato packaging, ispezione, smoke installato e pubblicazione privata per macOS e Windows, con checksum in `SHA256SUMS.txt`.

## Rischi e mitigazioni iniziali

| Rischio | Mitigazione |
|---|---|
| Il formato `.numbers` non è documentato né scrivibile nativamente su Windows | Adapter macOS isolato + `.xlsx` interoperabile e sempre recuperabile |
| Corruzione o conflitto durante il salvataggio | Scrittura temporanea, validazione, sostituzione atomica, backup e lock/version check |
| Errori nei KPI finanziari | Logica pura testata, dataset golden, totali di controllo e drill-down alle righe origine |
| Esposizione di dati personali | Local-first, zero telemetria, log redatti, dati di esempio sintetici, esclusioni packaging/Git |
| File modificato contemporaneamente in Excel/Numbers | Rilevamento impronta/mtime e blocco del salvataggio con scelta guidata |
| Importazione parziale, duplicata o riferita a cataloghi ambigui | Template versionati, anteprima obbligatoria, mappatura esplicita, trasformazione atomica, backup e rollback |
| Build non firmate | Nessuna falsa promessa; avvisi documentati e workflow pronto per credenziali future |

## Criterio di completamento del progetto

Il criterio di completamento è soddisfatto dalla release privata `v1.0.0`: include applicazioni installabili e verificate per macOS e Windows, le funzioni richieste sono coperte da test proporzionati al rischio, il workbook resta leggibile fuori dall’app, la chiusura annuale è riconciliata, i documenti obbligatori sono aggiornati e la CI è verde.


## Patch 1.22.3 — Km/l e confronto Automobile — 2026-10-10

- Obiettivo: mostrare il consumo medio Km/l sotto il confronto e riordinare gli undici box secondo la richiesta del proprietario; colonne rettangolari con minimi verdi, intermedi arancioni e massimi rossi.
- Branch: `patch/1.22.3-vehicle-efficiency`; incremento patch `1.22.2 → 1.22.3`; eventuale tag versione `v1.22.3` solo dopo approvazione. Release da concordare per questa patch; nessun nuovo checkpoint milestone.
- Criteri di accettazione: ordine richiesto, Km/l complessivo e assenza litri gestita, colori coerenti anche con parità/unico mezzo, compatibilità IT/EN e chiaro/scuro a 1080 px, nessuno stile inline.
- Attività: riuso del rapporto complessivo esistente, variante del grafico isolata dagli altri usi, traduzioni, documentazione e test sintetici.
- Documentazione: README, manuali IT/EN, MAP, versione documento SECURITY_MODEL; nessuna nuova superficie di sicurezza.
- Verifiche: lint, typecheck, 304 test Vitest su 50 file, build renderer/Electron, controllo dei 15 documenti obbligatori e CSP produzione superati. Playwright CLI a 1080×900 in IT/chiaro ed EN/scuro: ordine degli undici box, 20 km/l sintetici, colonne senza arrotondamento, colori min/max, assenza overflow ed errori console verificati; screenshot locali in `output/playwright/`.
- Limiti: `npm audit` segnala 10 vulnerabilità preesistenti (8 moderate, 2 alte: `http-cache-semantics` e `source-map-js`); grafo dipendenze invariato, nessun audit fix forzato. Packaging e CI multipiattaforma non eseguiti per questa revisione locale; nessun workflow avviato. Tre file utente non tracciati con suffisso ` 2` lasciati intatti ed esclusi dal commit.
- Stato: implementazione e verifiche funzionali completate, branch congelato sul commit locale consegnato al proprietario; revisione pendente. Merge, tag, push, eventuale release e rimozione branch attendono controllo personale e approvazione esplicita del commit finale.


### Integrazione patch 1.22.3 — compatibilità LibreOffice — 2026-10-10

- Il proprietario ha segnalato `OPERATION_FAILED` dopo una modifica manuale del workbook con LibreOffice. L’analisi locale su copia privata ha identificato booleani esportati come `TRUE()`/`FALSE()` e cache false omessa da ExcelJS; nessun dato privato è stato inserito in codice, fixture o documentazione.
- Corretto il lettore per riconoscere solo queste costanti senza eseguire formule. La copia del workbook segnalato viene ora caricata; l’originale non è stato modificato.
- Aggiunti test sintetici di round-trip per vero/falso, mancata cache, rifiuto di formule arbitrarie senza cache e invariabilità del file durante il caricamento. Manuali, README e modello di sicurezza aggiornati.
- Il commit precedente `6e6aa9f` è superato dall’integrazione: occorre controllare e approvare il nuovo commit finale prima di merge, tag o pubblicazione. Verifiche finali superate: lint, typecheck, 306 test su 50 file, build renderer/Electron, controllo documenti e CSP. Caricamento della copia privata riuscito; confronto SHA-256 conferma che l’originale coincide ancora con la copia diagnostica. Audit con gli avvisi preesistenti già documentati; CI e packaging non rieseguiti.


### Integrazione patch 1.22.3 — modifica anagrafica e feedback salvataggio — 2026-10-10

- Riprodotto localmente il blocco del prezzo Automobile: due finanziamenti attivi preesistenti causavano `VEHICLE_INSTALLMENT_PLAN_EXISTS` anche senza variazioni al finanziamento. Il modulo ora usa `updateVehicle` quando i controlli finanziamento sono invariati; la modifica anagrafica non rigenera piani o movimenti. I piani preesistenti restano intatti e le effettive modifiche al finanziamento conservano la validazione di unicità.
- Gli errori erano mostrati dietro la modale: aggiunto un contesto UI con sole chiavi localizzate/sanitizzate, avviso persistente nel modulo dopo il submit e blocco del pulsante durante l’operazione.
- Test su copia privata: prezzo sintetico Automobile e maggiorazione di 20 euro a un affitto del mese corrente salvati e riletti correttamente; originale non modificato. Il problema specifico dell’affitto segnalato dal proprietario non è riprodotto: resta da verificare il messaggio della sua operazione, ora visibile nel modulo.
- Verifiche locali superate: lint, typecheck, 311 test su 51 file, build renderer/Electron, controllo documenti e CSP. Playwright CLI a 1080 px in IT/chiaro ed EN/scuro: errore simulato visibile, input conservato, nuovo tentativo riuscito, modale chiusa e prezzo aggiornato. Screenshot soltanto sintetici in `output/playwright/`.
- Aggiornati README, manuali, MAP e SECURITY_MODEL. Nessuna dipendenza aggiunta, nessun workflow avviato; audit preesistente e gate packaging/CI invariati.
- Il commit `aeb7da8` è superato da questa integrazione. Branch da congelare sul nuovo commit locale; merge/tag/push restano subordinati al controllo personale e all’approvazione esplicita del commit finale.


## Estensione funzionale 1.24.0 — costo d’uso e costo complessivo/km — 2026-10-10

- Obiettivo: confrontare i costi d’uso senza acquisto e mostrare separatamente il costo complessivo sostenuto, con copertura esplicita e senza duplicare acquisto/rate.
- Branch: `patch/1.24.0-vehicle-dual-costs` (inizialmente `patch/1.23.0-vehicle-dual-costs`), derivato dal commit locale `3f36fe1` della patch precedente su richiesta del proprietario; include il lavoro non ancora pubblicato. Nessun merge/tag/push del predecessore viene presunto autorizzato.
- Versione: incremento minore dalla release remota `1.23.0 → 1.24.0`; tag previsto `v1.24.0` solo dopo revisione. Checkpoint milestone non previsto per questa estensione mirata; pubblicazione/release subordinate anche ai gate di distribuzione.
- Attività: calcolo puro dedicato, metadati informativi pagamento acquisto/anticipo/acquisto già nei costi, schema workbook v15 con migrazione conservativa v14, doppio KPI e confronto sul costo d’uso, traduzioni e manuali.
- Accettazione: acquisto unico, finanziamento con anticipo, rate confermate vs pianificate, assenza duplicazioni, dati mancanti/incoerenti segnalati, zero km, IT/EN e chiaro/scuro, round-trip e rollover.
- Test: unitari finanziari, integrazione workbook/migrazione/import e UI sintetica; lint, typecheck, suite, build, documenti, CSP, audit. Nessun dato privato usato come fixture.
- Documenti: README, manuali, MAP, SECURITY_MODEL, AGENTS per schema corrente, PLAN. Stato: implementazione locale completata, in attesa di controllo personale e approvazione del commit finale.
- Esito locale: lint, typecheck, 333 test in 52 file, build renderer/Electron, controllo documentale e CSP superati. Migrazione v14→v15 e round-trip verificati su workbook sintetici; nessun workbook privato aperto o modificato per questa estensione. Playwright CLI a 1080 px conferma salvataggio, dati acquisto mancanti, doppio valore e assenza di overflow in IT/chiaro ed EN/scuro. Audit npm: 10 vulnerabilità preesistenti (8 moderate, 2 alte); nessuna dipendenza aggiunta o aggiornata. CI e packaging multipiattaforma non eseguiti in questa fase locale; restano necessari prima della distribuzione. Screenshot sintetici e diff di revisione in `output/playwright/`, non tracciati.

- Riallineamento autorizzato dal proprietario il 2026-10-10: integrata la main remota `6e621ca`, mantenendo Electron 44, correzioni audit, aggiornamenti Vitest/Lucide, requisito macOS 13 e documentazione M33–M37. La precedente versione locale 1.23.0 era basata su main 1.22.2 ed era in conflitto con il tag già pubblicato. La release remota v1.23.0 resta intatta. Il commit approvato `75c330f` è conservato nella storia; il nuovo commit deve essere verificato e sottoposto nuovamente al controllo personale prima di merge/tag/push/release.
- Verifica finale 1.24.0: installazione pulita da lockfile con Node.js 24.18.1; baseline, landing statica, lint, typecheck, 333 test su 52 file, build renderer/Electron, CSP, documenti e igiene repository superati. Playwright: 11 test app e 7 landing verdi; workflow CLI conferma salvataggio e doppio KPI in IT/chiaro ed EN/scuro a 1080 px, con screenshot sintetici. Audit npm a zero vulnerabilità, grazie alle correzioni già presenti nella main remota (sostituisce l'esito audit della precedente base locale). Build macOS ARM64 non firmata verificata con ispezione app.asar e smoke del pacchetto; prova DMG di installazione/avvio/rimozione eseguita. Checksum locali in `output/playwright/vehicle-1.24-local-SHA256SUMS.txt`. Nessun dato privato o file utente con suffisso ` 2` modificato/tracciato. Restano CI macOS/Windows e pacchetti macOS x64/Windows x64 prima della release; nessun workflow remoto avviato prima del nuovo controllo.
- Chiusura 2026-10-10: dopo il controllo e l’approvazione del commit finale, la [PR #122](https://github.com/gloutchov/ContaMi/pull/122) è stata integrata in `d53f9d0` e la [release privata `v1.24.0`](https://github.com/gloutchov/ContaMi/releases/tag/v1.24.0) è stata pubblicata. I gate remoti e gli artifact sono stati verificati nel ciclo di rilascio; questa nota completa il precedente stato locale in attesa di CI.

## C38 — Manutenzione Dependabot #123–#128 — 2026-10-17

**Obiettivo:** integrare i sei aggiornamenti Dependabot aperti dopo `v1.24.0` in un lockfile coerente, mantenendo riproducibili build e controlli senza cambiare funzioni o dati utente. È una base tecnica per i futuri rilasci macOS/Windows.

**Branch:** `milestone/38-dependabot-maintenance`, creato da `main` al commit `d53f9d0` in un worktree isolato. **Checkpoint previsto:** tag annotato `milestone/C38` sul commit finale di `main` dopo revisione, merge e verifiche. **Versione:** incremento nullo, resta `1.24.0`; nessuna GitHub release prevista.

**Attività:** integrare [#123](https://github.com/gloutchov/ContaMi/pull/123) (setup-node, upload-artifact, download-artifact), [#124](https://github.com/gloutchov/ContaMi/pull/124) (ESLint e globals), [#125](https://github.com/gloutchov/ContaMi/pull/125) (Lucide), [#126](https://github.com/gloutchov/ContaMi/pull/126) (@types/node), [#127](https://github.com/gloutchov/ContaMi/pull/127) (typescript-eslint) e [#128](https://github.com/gloutchov/ContaMi/pull/128) (jsdom); risolvere il solo conflitto del manifest/lockfile tra globals e jsdom; verificare gli SHA delle Actions sui tag ufficiali. La [PR sostitutiva #129](https://github.com/gloutchov/ContaMi/pull/129) raccoglie i sei aggiornamenti; dopo la revisione finale del nuovo commit documentale, integrarla e chiudere le sei PR bot come sostituite, poi controllare `main` e creare/pubblicare il checkpoint solo dopo i gate.

**Criteri di accettazione:** versioni richieste presenti nel manifest e lockfile, `npm ci` riproducibile con Node 24, zero vulnerabilità note nell'audit, preflight e Playwright verdi, SHA delle Actions autentici, CI macOS/Windows verde sul changeset combinato, nessuna modifica a funzioni, schema v15, IPC o capacità di rete. Il workflow di Release senza tag ha collaudato upload e packaging; il download destinato alla pubblicazione resta da verificare al prossimo rilascio.

**Test richiesti:** installazione pulita, baseline Node, landing statica, lint, typecheck, 333 test unitari/integrati, build, CSP, controllo documenti, audit, Playwright app IT/EN e chiaro/scuro a 1080 px, Playwright landing; CI macOS/Windows della PR e, dopo merge approvato, di `main`. **Documenti:** README, manuali IT/EN, SECURITY_MODEL e PLAN; MAP e AGENTS non cambiano perché struttura e regole operative restano le stesse.

**Verifica locale:** sei commit Dependabot applicati sul branch dedicato. Installazione pulita con Node.js 24.18.1 e npm 11.16.0, preflight, 333 test su 52 file, build renderer/Electron, CSP, controllo di 15 documenti, audit npm (0 vulnerabilità), 11 test Playwright app e 7 landing superati. Il pacchetto macOS ARM64 locale non firmato ha superato ispezione `app.asar`, avvio unpacked e ciclo DMG di installazione, avvio e rimozione. Gli SHA dei tre aggiornamenti Actions corrispondono ai tag ufficiali. Nessun file privato o workbook usato. I sette file non tracciati preesistenti nella worktree principale non sono stati modificati.

**Verifica remota:** la [CI del push](https://github.com/gloutchov/ContaMi/actions/runs/39067332651) e la [CI della PR #129](https://github.com/gloutchov/ContaMi/actions/runs/39067354466) sono verdi su macOS e Windows al commit `92a250f`. Il [workflow Release senza tag](https://github.com/gloutchov/ContaMi/actions/runs/39067622300) ha superato audit, preflight, packaging macOS ARM64/x64 e Windows x64, ispezione `app.asar`, smoke unpacked/installato e `upload-artifact` su entrambi i runner. I due artifact caricati sono presenti e non scaduti (macOS 578.401.182 byte; Windows 286.426.270 byte); il job Publish è stato saltato e nessuna release è stata creata. La Action `download-artifact`, eseguita solo dal job Publish su tag versione, resta da collaudare al prossimo rilascio.

**Chiusura 2026-10-17:** il proprietario ha controllato e approvato il commit finale `ab180fa`. La PR #129 è stata integrata in `main` dal merge commit `853594d`; le CI del commit finale su push (`39068830314`) e PR (`39068833057`), di `main` (`39069075209`) e del tag (`39069396780`) sono verdi su macOS e Windows. Il tag annotato `milestone/C38` è pubblicato e punta a `853594d`; il branch C38 remoto e locale è stato eliminato dopo le verifiche. #123, #124 e #128 sono state chiuse automaticamente. Dopo il merge, Dependabot ha aggiornato in loco #125–#127 a nuove versioni: le proposte successive sono trattate in C39. Versione finale `1.24.0`; nessuna release creata. Resta da collaudare il job `download-artifact` al prossimo rilascio con tag versione.

## C39 — Aggiornamenti Dependabot successivi a C38 — 2026-10-17

**Obiettivo:** integrare le versioni proposte da Dependabot subito dopo C38 in un lockfile unico, mantenendo riproducibili build e controlli dell'app desktop. È una base tecnica per i futuri rilasci.

**Branch:** `milestone/39-dependabot-followup`, creato dal merge commit di `main` `853594d` in un worktree isolato. **Checkpoint previsto:** tag annotato `milestone/C39` sul commit finale di `main` dopo revisione, merge e verifiche. **Versione:** incremento nullo, resta `1.24.0`; nessuna GitHub release prevista.

**Attività:** integrare [#125](https://github.com/gloutchov/ContaMi/pull/125) (`lucide-react` 1.57.0), [#126](https://github.com/gloutchov/ContaMi/pull/126) (`@types/node` 26.6.5) e [#127](https://github.com/gloutchov/ContaMi/pull/127) (`typescript-eslint` 8.71.2) dopo l'aggiornamento automatico dei loro commit da parte di Dependabot. Applicare i tre commit esatti sul branch locale e verificare il lockfile combinato; documentare la chiusura effettiva di C38.

**Criteri di accettazione:** versioni richieste presenti nel manifest e lockfile; `npm ci` riproducibile con Node 24; zero vulnerabilità note nell'audit; preflight, Playwright e smoke del pacchetto locale verdi; nessuna modifica a logica finanziaria, schema v15, IPC o capacità di rete. Dopo l'approvazione del commit finale, verificare CI macOS/Windows sulla PR e su `main`, pubblicare e verificare il checkpoint C39, quindi chiudere le tre PR bot sostituite e rimuovere il branch solo dopo le verifiche.

**Test richiesti:** installazione pulita, baseline Node, landing statica, lint, typecheck, 333 test unitari/integrati, build, CSP, controllo documenti, audit, Playwright app IT/EN e chiaro/scuro a 1080 px, Playwright landing, ispezione `app.asar` e smoke locale del pacchetto; CI macOS/Windows della PR e di `main` dopo merge. **Documenti:** README, manuali IT/EN, SECURITY_MODEL e PLAN; MAP e AGENTS non cambiano perché struttura e regole operative restano le stesse.

**Verifica locale:** i tre commit Dependabot sono stati applicati senza conflitti al branch dedicato. `npm ci` con Node.js 24.18.1, preflight (333 test su 52 file, build e CSP), controllo dei 15 documenti, audit con 0 vulnerabilità, 11 test Playwright app e 7 landing sono verdi. Un controllo visuale Playwright CLI della panoramica con dati sintetici non mostra anomalie nelle icone. Il pacchetto macOS ARM64 locale non firmato supera l'ispezione `app.asar` e lo smoke unpacked.

**Verifica remota:** la [CI del push](https://github.com/gloutchov/ContaMi/actions/runs/39070254606) e la [CI della PR #130](https://github.com/gloutchov/ContaMi/actions/runs/39070270222) sono verdi su macOS e Windows al commit approvato `9cf821b`. Il [workflow Release senza tag](https://github.com/gloutchov/ContaMi/actions/runs/39070281183) ha superato audit, preflight, packaging macOS ARM64/x64 e Windows x64, ispezione `app.asar`, smoke unpacked/installato e `upload-artifact` su entrambi i runner. I due artifact sono presenti e non scaduti (macOS 578.522.103 byte; Windows 286.476.044 byte); il job Publish è stato saltato e nessuna release è stata creata.

**Chiusura 2026-10-17:** C39 è stata integrata in `main`; il tag annotato remoto `milestone/C39` e `main` puntano al commit `4ea502c4ef527494eb309f1bbaf3503110477248`. La versione resta `1.24.0` e non è stata creata una release. `download-artifact` nel job Publish resta da collaudare al prossimo rilascio con tag versione.

## C40 — Report stampabile degli investimenti

**Obiettivo:** produrre dalla vista Investimenti un resoconto bilingue per una singola posizione o per l'insieme degli investimenti, stampabile o salvabile in PDF, che renda riconciliabili capitale investito, risultato complessivo, rendimento e andamento del controvalore.

**Branch:** `milestone/40-investment-reports`, creato da `main` dopo la verifica del checkpoint C39. **Tag di checkpoint:** `milestone/C40`. **Versione sorgente:** incremento minore da `1.24.0` a `1.25.0`. Nessun tag `v1.25.0`: il push di un tag `v*` avvia il workflow che pubblica automaticamente una GitHub Release, differita per decisione del proprietario fino a M41.

**Attività principali**

- Offrire **Anno corrente** e **Intera storia**, come nel report immobili. Nel primo caso mostrare periodi mensili osservati; nel secondo anni disponibili, usando i consuntivi `Investment History` per gli anni archiviati. Distinguere in ogni sezione dati puntuali e aggregati storici, senza inventare movimenti o valorizzazioni nei periodi scoperti.
- Riutilizzare i calcoli di dominio esistenti per capitale iniziale, versamenti successivi, liquidazioni, capitale netto investito, ultimo controvalore e risultato complessivo (`controvalore − capitale netto`). Mostrare la percentuale del risultato soltanto con capitale netto positivo. Presentare separatamente il rendimento del periodo calcolato con Modified Dietz, o la stima storica già prevista, con metodo, copertura e date delle osservazioni: nuovi versamenti e liquidazioni non sono guadagni o perdite.
- Inserire almeno due grafici vettoriali leggibili anche in stampa: andamento del controvalore rispetto al capitale netto investito e rendimento per periodo. Accompagnare i grafici con tabelle di valori e indicare lacune, stime, periodi parziali e ultimo dato disponibile; nessuna interpolazione o previsione non supportata dai dati.
- Nel report complessivo aggregare soltanto le posizioni finali non pensionistiche, senza duplicare gruppi e figli. Tenere separate le valute diverse in assenza di cambi registrati; non mostrare un totale monetario o una percentuale globale fuorviante. Elencare posizioni e movimenti disponibili con un limite esplicito alle righe di dettaglio, senza troncare i totali.
- Riutilizzare dove possibile il servizio di stampa/PDF M25: generazione locale e in sola lettura, dialogo nativo per la destinazione, documento isolato senza JavaScript o risorse remote, escaping di tutti i testi del workbook, IPC ristretto e validato, nessun percorso completo o buffer PDF nel renderer. Aggiornare i contratti solo per le nuove richieste strettamente necessarie.

**Criteri di accettazione:** i valori del report coincidono con quelli delle viste e con i dati origine, comprese correzioni contabili, liquidazioni e rollover, senza doppio conteggio; il risultato complessivo resta distinto dal rendimento del periodo. Valutazioni assenti, base non positiva, valute miste e anni con soli consuntivi sono segnalati. Stampa e PDF funzionano su macOS e Windows, con grafici, tabelle, intestazioni e pagine leggibili. Dialogo e feedback funzionano in IT/EN, tema chiaro/scuro, a 1080 px; nessun dato privato entra in log, Git o artifact.

**Test richiesti:** unit test sintetici per formule, gerarchie, valute, periodi, lacune e limite del dettaglio; test HTML per escaping e parità IT/EN; test IPC e servizio PDF per validazione, annullamento, stampa e salvataggio; PDF sintetici con estrazione testo e ispezione visuale dei grafici e delle pagine; Playwright CLI IT/EN, chiaro/scuro e 1080 px; lint, typecheck, suite completa, build, controllo documentale, audit e gate macOS/Windows necessari alla release.

**Documentazione da aggiornare:** README, `ISTRUZIONI.md`, `INSTRUCTIONS.md`, quick start desktop, `MAP.md`, `SECURITY_MODEL.md` per PDF/IPC e `PLAN.md`.

**Implementazione locale 2026-10-24:** report per posizione, gruppo o tutte le posizioni non pensionistiche, con selezione anno corrente/intera storia, aggregazione per valuta, capitale e risultato riconciliati, rendimento periodico separato, due grafici SVG, date di valutazione, copertura e limite di 2.000 righe di dettaglio per valuta. La pipeline PDF/stampa di M25 è condivisa; il nuovo IPC accetta solo opzioni validate. Versione sorgente `1.25.0`; schema workbook invariato. Il lockfile include gli aggiornamenti correttivi di Electron, Vite, Zod e dipendenze transitive rilevati dall'audit.

**Verifiche locali:** `npm ci`, preflight (345 test in 55 file, lint, typecheck, build e CSP), 11 test end-to-end, controllo dei 15 documenti e audit npm con 0 vulnerabilità. Playwright CLI ha verificato la selezione e il feedback del report con dati sintetici in IT/EN, tema chiaro/scuro e larghezza 1080 px senza errori console o overflow. PDF sintetici IT/EN A4 di due pagine sono stati estratti e ispezionati visivamente: grafici, tabelle e date restano leggibili, senza JavaScript incorporato. Il pacchetto macOS ARM64 locale è stato costruito, ispezionato e supera lo smoke unpacked.

**Chiusura del codice:** versione sorgente `1.25.0` e checkpoint `milestone/C40`. Il controllo personale del commit finale e la sua approvazione precedono merge, tag, push e rimozione del branch; i gate remoti macOS/Windows vanno verificati prima della chiusura operativa. Il tag versione, la GitHub Release e gli artifact con checksum sono differiti fino a M41 per decisione del proprietario, perché `release.yml` pubblica automaticamente una release quando riceve un tag `v*`. Non sono previsti cambi allo schema workbook. **Stato:** sorgente completata; release differita a M41.

## C41 — Report stampabile della pensione integrativa

**Obiettivo:** produrre dalla vista Pensione Integrativa un resoconto bilingue stampabile o salvabile in PDF, analogo a M40, per un fondo/raccoglitore con i suoi comparti e per l'insieme delle posizioni pensionistiche.

**Branch:** `milestone/41-pension-reports`, creato da `main` dopo la verifica del checkpoint C40. **Tag di checkpoint previsto:** `milestone/C41`. **Versione sorgente:** incremento minore da `1.25.0` a `1.26.0`; tag versione `v1.26.0` dopo approvazione e gate necessari.

**Attività principali**

- Riutilizzare selezione **Anno corrente**/**Intera storia**, impaginazione, grafici, stampa/PDF e confini di sicurezza di M40. Esporre per ciascun comparto capitale iniziale, versamenti, liquidazioni, capitale netto, controvalore, risultato complessivo e rendimento periodico, con le stesse definizioni e indicazioni di copertura.
- Per il fondo e per l'insieme delle pensioni sommare solo i comparti o le posizioni finali, senza contare due volte il raccoglitore. Calcolare le percentuali dai valori e dai flussi aggregati, non dalla media delle percentuali dei comparti; separare le valute non convertibili.
- Mostrare un grafico del capitale netto rispetto al controvalore consolidato e un grafico dei rendimenti per periodo, più una tabella per comparto che permetta di riconciliare i totali. Conservare evidenti le lacune e i soli consuntivi storici. Non presentare proiezioni della pensione futura, rendite, vantaggi fiscali o costi non registrati come valori calcolati.
- Mantenere la generazione locale e in sola lettura; evitare un secondo motore PDF e condividere le trasformazioni comuni con M40 senza mescolare dominio, renderer e servizio main.

**Criteri di accettazione:** ogni comparto coincide con la propria vista; i totali del fondo e della pagina coincidono con la somma delle sole posizioni finali nella stessa valuta. Il PDF e la stampa conservano gerarchia, grafici e leggibilità su macOS e Windows. Stati vuoto, errore e dati incompleti, IT/EN, temi chiaro/scuro, focus e larghezza 1080 px sono verificati; dati privati e percorsi restano fuori da Git, log e artifact.

**Test richiesti:** unit test sintetici per comparti, raccoglitori, versamenti/liquidazioni, rendimenti, rollover, valute e assenza di doppio conteggio; regressione dei report investimenti M40; test HTML, IPC e servizio PDF per validazione/escaping e annullamento; PDF sintetici con estrazione testo e ispezione visuale; Playwright CLI IT/EN, chiaro/scuro e 1080 px; lint, typecheck, suite completa, build, controllo documentale, audit e gate macOS/Windows necessari alla release.

**Documentazione aggiornata:** README, `ISTRUZIONI.md`, `INSTRUCTIONS.md`, quick start desktop, landing in `docs/`, `MAP.md`, `SECURITY_MODEL.md` e `PLAN.md`. **Stato:** sorgente locale completata; controllo del commit finale e pubblicazione ancora da eseguire. Schema workbook invariato.

**Implementazione locale 2026-10-24:** report per singolo comparto, fondo/raccoglitore o tutte le pensioni, con anno corrente/intera storia, comparti finali attivi aggregati per valuta, tabella dei flussi per comparto e due grafici. Calcoli, impaginazione e pipeline PDF condivisi con M40; nuovo contratto IPC ristretto agli UUID pensionistici. La landing presenta ora i report di investimenti e pensione accanto a quello immobili già disponibile, in una sezione Novità bilingue prima della panoramica del prodotto e raggiungibile dall'header. Lo specchietto con i principi del prodotto segue il testo della panoramica. Versione sorgente `1.26.0`; schema workbook v15 invariato. La chiusura operativa, il tag `milestone/C41`, il tag `v1.26.0`, la CI macOS/Windows e la GitHub Release seguono il controllo personale del commit finale e l'approvazione esplicita del proprietario.

**Verifiche locali:** 354 test automatici superati nella suite completa, più 5 test mirati dopo l'ultima estensione dei casi vuoto e identificatore non pensionistico; lint, typecheck, build, controllo documenti, CSP, baseline Node e `npm audit` superati (0 vulnerabilità). Playwright CLI: report totale e di un fondo, salvataggio simulato, IT/EN, chiaro/scuro, focus e nessun overflow a 1080 px. PDF sintetico estratto e ispezionato visivamente su due pagine con grafici e tabella comparti leggibili. Pacchetto macOS arm64 creato e ispezionato senza file privati; smoke dell'eseguibile superato fuori dal sandbox dopo un `SIGABRT` causato dall'ambiente ristretto. **Limiti residui:** gate CI e artifact Windows/macOS della release da verificare dopo approvazione; app non firmata secondo la policy esistente.

**Verifica landing 2026-10-24:** sezione Novità con report investimenti, pensione integrativa e immobili controllata in italiano/tema chiaro a desktop e inglese/tema scuro a 390 px. Dopo il riordino, link Novità IT/EN e principi sotto il testo della panoramica verificati visivamente anche su mobile in tema scuro; nessun overflow a 761 o 390 px, nessun errore console. Validazione statica e 7 test browser della landing superati. `npm run preflight` ha superato 355 test, lint, typecheck, build e CSP; controllo documenti e `npm audit` superati (0 vulnerabilità).

## C42 — Manutenzione Dependabot #131–#135 e release correttiva 1.26.1 — 2026-10-27

**Obiettivo:** mantenere riproducibili l'interfaccia React, i test browser, i controlli statici e i pacchetti desktop integrando le cinque PR Dependabot in un solo manifest/lockfile verificato e preparare la release correttiva richiesta dal proprietario, senza aggiungere funzioni o modificare i dati utente.

**Branch:** `milestone/42-dependabot-maintenance`, creato da `main` al commit `526b9fbd9dcc8ff574750698a446d7eafa293d73` in un worktree isolato. Il checkpoint remoto `milestone/C41` e il tag `v1.26.0` sono stati verificati sullo stesso commit prima dell'avvio. **Checkpoint previsto:** tag annotato `milestone/C42` sul commit finale di `main` dopo revisione, merge e verifiche. **Incremento versione:** patch, da `1.26.0` a `1.26.1`; tag `v1.26.1` e GitHub Release macOS/Windows richiesti esplicitamente dal proprietario il 2026-10-27 dopo la verifica locale iniziale. Il tag `v1.26.0` già pubblicato resta invariato.

**Attività principali:** integrare gli aggiornamenti esatti delle seguenti PR, allineare anche il requisito diretto `playwright` a `@playwright/test` e verificare l'intero grafo risolto senza aggiornamenti estranei:

| PR | Aggiornamento | Commit sorgente |
|---|---|---|
| [#131](https://github.com/gloutchov/ContaMi/pull/131) | React e React DOM `19.3.0` → `19.3.1` | `57b95ddce7bccdd222908dac5f830849a9064b9a` |
| [#132](https://github.com/gloutchov/ContaMi/pull/132) | Playwright e `@playwright/test` `1.63.0` → `1.64.1` | `60cad6748b0824c1ca0aa1640b4301e8a3690bcf` |
| [#133](https://github.com/gloutchov/ContaMi/pull/133) | ESLint `10.12.0` → `10.13.0` | `cd15ca004d9bae409f76541a789ab8b9dba0c69a` |
| [#134](https://github.com/gloutchov/ContaMi/pull/134) | electron-builder `26.15.3` → `26.18.0` | `9e886e946f41c62223aabb95e025923515719b1a` |
| [#135](https://github.com/gloutchov/ContaMi/pull/135) | typescript-eslint `8.71.2` → `8.72.0` | `3e5c0c393d5f8d613d0581cb561170efb7efecff` |

**Criteri di accettazione:** installazione pulita riproducibile su Node.js 24, dipendenze dirette e lockfile coerenti, audit senza vulnerabilità note, controlli statici e test automatici verdi; flussi React IT/EN e chiaro/scuro a 1080 px e landing verificati con il nuovo Playwright; pacchetto macOS ARM64 ispezionato e avviato, ciclo DMG di installazione/avvio/rimozione verificato. Schema workbook v15, IPC, rete dell'app, persistenza, allowlist degli script npm e workflow restano quelli esistenti. I pacchetti restano non firmati.

**Test richiesti:** `npm ci`, `npm run preflight` (baseline Node, landing, lint, typecheck, unit/integration test, build e CSP), controllo documenti, `npm audit`, `npm ls --all`, suite Playwright app e landing, build macOS ARM64, ispezione `app.asar`, smoke unpacked e installato con dati sintetici. La CI macOS/Windows del changeset combinato e di `main` e il packaging sono necessari perché le modifiche al runtime React e a electron-builder richiedono anche un collaudo Windows nativo non sostituibile in locale su macOS. I gate sul commit `24c1bf3` sono stati autorizzati dal proprietario; il commit di versione e chiusura richiede un nuovo controllo prima della pubblicazione. La release è pubblicata soltanto dal tag `v1.26.1` dopo il merge approvato.

**Documentazione da aggiornare:** README, manuali IT/EN, modello di sicurezza e piano; MAP e AGENTS solo se cambiano struttura o regole operative.

**Checklist di chiusura:** branch dedicato; integrazione e verifiche locali; documenti aggiornati; commit finale locale congelato e presentato con diff/esiti/limiti; controllo personale e approvazione esplicita del proprietario; pubblicazione e CI necessaria; merge; CI di `main`; checkpoint `milestone/C42` e tag versione `v1.26.1` verificati sul remoto; packaging, release macOS/Windows e checksum verificati; chiusura delle PR bot sostituite e rimozione del branch soltanto dopo i gate. Una modifica successiva al commit controllato richiede nuova approvazione.

**Verifiche locali 2026-10-27:** installazione pulita con Node.js `24.18.1` e npm `11.16.0`; i 31 record di pacchetto modificati nel lockfile corrispondono esattamente all'unione delle cinque PR. È stato allineato anche il requisito diretto `playwright` a `1.64.1`, già risolto dal lockfile della PR #132. `npm ls --all`, audit npm (0 vulnerabilità), preflight, lint, typecheck, 355 test su 58 file, build, CSP e controllo dei 15 documenti richiesti superati. Le suite Playwright hanno superato 11 test dell'app e 7 della landing con Chromium aggiornato, incluse lingue, temi, tastiera, report, ricorrenze e flussi collegati. La verifica visuale Playwright CLI a 1080 px ha controllato italiano/chiaro, italiano/scuro e inglese/chiaro, senza overflow orizzontale o errori console.

**Packaging locale:** electron-builder `26.18.0` ha prodotto DMG e ZIP macOS ARM64 non firmati. Ispezione `app.asar` (versione, CSP, risorse richieste e assenza di dati privati), avvio unpacked e installazione/avvio/rimozione dal DMG in una cartella temporanea superati. L'ASAR nello ZIP coincide byte per byte con quello ispezionato; checksum SHA-256 dei due pacchetti generati. Il checkout principale, i file privati e gli artifact precedenti non sono stati modificati. README, manuali IT/EN e modello di sicurezza aggiornati; MAP e AGENTS invariati perché struttura e regole operative non cambiano.

**Verifiche remote sul commit approvato:** `24c1bf3fa30fd8f6e45db238f61ddb7e98e65642` è stato pubblicato dopo l'approvazione del proprietario. La [CI combinata su push](https://github.com/gloutchov/ContaMi/actions/runs/40571043871) è verde su macOS e Windows. Il [workflow Release senza tag](https://github.com/gloutchov/ContaMi/actions/runs/40571084650) ha superato audit, preflight, packaging macOS ARM64/x64 e Windows x64, ispezione ASAR, smoke unpacked e installato e upload su entrambe le piattaforme; il job di pubblicazione è stato saltato. Gli artifact `contami-macOS` (575.813.375 byte) e `contami-Windows` (296.252.917 byte) sono presenti, non scaduti e associati allo stesso commit. Questi artifact hanno ancora versione `1.26.0` e non costituiscono la release `1.26.1`.

**Preparazione release 1.26.1:** versione sincronizzata in manifest, lockfile, README, manuali IT/EN e modello di sicurezza; il lockfile differisce da quello approvato soltanto nei due numeri di versione dell'app. Dopo l'incremento sono stati ripetuti installazione pulita Node 24, preflight con 355 test, build/CSP, controllo documenti e audit senza vulnerabilità. DMG e ZIP macOS ARM64 `1.26.1` hanno superato ispezione, avvio unpacked e ciclo di installazione/avvio/rimozione. Versione `1.26.1` e minimo macOS `13.0` sono verificati nel plist principale; ASAR nello ZIP e nell'app unpacked coincidono e sono disponibili i checksum SHA-256 locali. Le note bilingui della release sono preparate.

**Limiti residui e gate finali:** CI del nuovo commit di versione e di `main`, artifact finali `1.26.1` macOS/Windows, pubblicazione, download e verifica dei checksum/contenuti restano da eseguire dopo il nuovo controllo del commit. L'avvio macOS Intel non è stato eseguito su hardware Intel: il workflow costruisce e ispeziona entrambe le architetture, ma lo smoke macOS avvia l'architettura del runner. Le dipendenze transitive deprecate preesistenti e le build non firmate restano i limiti dichiarati della distribuzione. Nessun merge, tag o chiusura delle PR bot è stato eseguito prima della revisione del commit di versione.

**Chiusura del codice:** sorgente `1.26.1` completata per C42; checkpoint `milestone/C42` e tag versione `v1.26.1` previsti sul commit finale di `main`. Il controllo personale e la nuova approvazione del commit di versione/chiusura precedono la sua pubblicazione; CI del commit finale e di `main`, release, checksum, contenuti degli artifact e presenza dei tag sul remoto sono gate della chiusura operativa. I branch si rimuovono soltanto dopo tali gate. Qualsiasi modifica successiva al controllo richiede una nuova approvazione. **Stato:** sorgente completata; pubblicazione ancora da eseguire.


## C43 — Spese ricorrenti e condivise da ogni modulo

**Obiettivo:** scegliere ricorrenza e condivisione nelle finestre di creazione/modifica di Ricorrenze, Spese condivise e Transazioni, mantenendo una sola registrazione finanziaria per scadenza.

**Branch:** `milestone/43-shared-recurring-expenses`, creato da `main` `79c5d39347b8deddcda0cc0e603cbd933ab2763a` dopo verifica di main e del checkpoint remoto C42. **Checkpoint previsto:** `milestone/C43`. **Incremento versione:** minore, `1.26.1` → `1.27.0`; release e tag versione dopo revisione e approvazione del commit e gate di distribuzione.

**Attività principali:** aggiungere condivisione, pagante e proporzione delle quote alle ricorrenze di spesa; creare un piano ricorrente da una Transazione o Spesa condivisa nuova/esistente con frequenza, prima scadenza e termine facoltativo; riusare collegamenti espliciti e salvataggio atomico, evitando la duplicazione della registrazione iniziale. Nei moduli delle singole registrazioni consentire anche il collegamento a un piano esistente e lo scollegamento della sola registrazione. Gestire migrazione conservativa e round-trip workbook, scadenze pianificate, variazioni tariffarie e rollover, preservando lo storico confermato.

**Criteri di accettazione:** le sei finestre espongono opzioni coerenti e persistenti; condivisione disponibile per le spese, esclusi trasferimenti e piani investimento; ogni occorrenza condivisa ha quote riconciliate al centesimo e un solo collegamento Transazione↔Spesa condivisa. Una spesa già registrata diventa la prima occorrenza senza duplicati. Modificare il piano aggiorna le sole occorrenze pianificate; modificare o scollegare una singola registrazione non riscrive il piano né lo storico. La chiusura dell'intera serie resta esplicita nella vista Ricorrenze. UI IT/EN, chiaro/scuro, focus e layout a 1080 px verificati. Nessun dato privato usato.

**Test richiesti:** test sintetici di dominio per creazione/modifica da ciascun ingresso, quote dispari/personalizzate, cambi tariffa, conferma e cancellazione, idempotenza, input invalidi e atomicità; migrazione, round-trip e rollover; test dei moduli e verifica Playwright CLI IT/EN e chiaro/scuro; lint, typecheck, suite completa, build/CSP, controllo documenti e audit. CI e pacchetti macOS/Windows solo dopo approvazione per la distribuzione.

**Documentazione:** README, manuali IT/EN, MAP, SECURITY_MODEL, AGENTS per la versione schema e PLAN.

**Checklist:** branch dedicato, implementazione, test, smoke, versione e documentazione completati; commit finale controllato e approvato; CI branch/main/tag e packaging macOS/Windows verdi; merge, tag annotati, release, artifact/checksum e pulizia verificati. **Stato:** completata e pubblicata; il registro seguente conserva le fasi di preparazione e la chiusura definitiva in coda.


**Riepilogo locale M43 — 2026-10-31:** sorgente `1.27.0`, schema workbook v16. Nuova/Modifica ricorrenza include condivisione, pagante e percentuale personale; Nuova/Modifica Transazione e Spesa condivisa includono creazione di un piano o collegamento a uno esistente. La prima registrazione viene riutilizzata, con data effettiva distinta dalla scadenza e quote personalizzate conservate. I collegamenti sono espliciti, i duplicati confermati sono rifiutati e una pianificazione sostituita da un pagamento aggiorna correttamente le rate residue una sola volta. Le modifiche al piano agiscono sulle sole pianificazioni; lo scollegamento non chiude la serie. Saldi, lista, stampa e saldo mensile delle Spese condivise escludono le pianificazioni. Rollover e migrazione conservano storico e pendenze effettive; i template v1/v2/v3 preservano la condivisione esistente senza nuove colonne di importazione.

**Verifiche finali:** Node.js `24.18.1`; `npm run preflight` verde con lint senza avvisi, typecheck, 383 test in 61 file (28 nuovi casi), build renderer/Electron, baseline Node, landing e CSP. `node scripts/check-required-docs.mjs` verifica i 15 documenti richiesti; `git diff --check` pulito. Test XLSX con dati sintetici per round-trip v16, migrazione v15 con backup identico all'originale e seconda apertura senza riscrittura; regressioni delle migrazioni precedenti e dei template verdi. `npm run test:e2e`: 11 test browser verdi sul codice finale. Playwright CLI ha verificato creazione, salvataggio e modifica delle sei finestre: Ricorrenze IT/chiaro e IT/scuro, Transazioni EN/scuro e Spese condivise EN/chiaro, larghezza 1080 px (altezza 800/900 px). Quote personalizzate, opzioni ripristinate, assenza di duplicati e di overflow orizzontale verificati; zero errori console. Screenshot e report sintetici sono solo locali in `output/`, esclusi da Git. Nessun workbook, screenshot o backup privato è stato aperto o modificato.

**Audit e limiti residui:** `npm audit` del 2026-10-31 rileva 33 avvisi (31 moderati, 2 alti: `follow-redirects` e `joi`). Il confronto strutturale del lockfile con `main` verifica che il grafo dipendenze è identico e cambiano soltanto i due numeri di versione dell'app. Gli avvisi preesistenti sono documentati in SECURITY_MODEL e richiedono manutenzione dedicata prima della distribuzione; nessun `audit fix` o aggiornamento di dipendenze applicato. Non sono stati eseguiti packaging, smoke nativi dei pacchetti o CI remota M43: restano gate successivi all'approvazione del commit e alla risoluzione dell'audit. Lo schema v16 richiede questa versione dell'app o una successiva; per tornare a versioni precedenti usare il backup v15.

**Checklist locale:** branch dedicato, implementazione, test automatici, smoke browser, versione, README, manuali IT/EN, quick start, modello di sicurezza, mappa, regole schema in AGENTS e specifica template aggiornati. Il branch viene congelato in un commit locale e presentato con hash, diff ed esiti. M43 resta aperta: controllo e approvazione esplicita del preciso commit precedono merge, tag, push, release e rimozione branch. Checkpoint `milestone/C43`, tag `v1.27.0`, verifiche macOS/Windows, artifact e checksum sono ancora da eseguire; nessuna pubblicazione è stata avviata.


**Revisione M43 dopo il collaudo del proprietario — 2026-10-31:** il precedente commit locale `572b611` è superato dalle correzioni richieste. La lista Spese condivise include ora le pianificazioni e si apre su tutti i mesi, rendendo subito visibile una ricorrenza condivisa con prima scadenza 15/12/2026. Le righe previste hanno stato e conferma del pagamento dedicati; conferma e rimborso restano separati. I tre riepiloghi usano un unico selettore di dominio e gli stessi filtri: Saldo condiviso per quote effettive non saldate, Totale filtrato per tutte le righe visibili con parte pianificata esplicita, Spese saldate come conteggio delle sole righe confermate saldate. Stampa e saldo mensile escludono le pianificazioni; il saldo mensile continua ad agire sull'intero mese selezionato. Azzera filtri in Ricorrenze ripristina nome vuoto, tutti i tipi e tutti i mesi e aggiorna i KPI. Le precedenti indicazioni di esclusione delle pianificazioni dall'intera lista sono sostituite da questo comportamento; schema v16 e sorgente non pubblicata `1.27.0` restano invariati. Nessun dato privato viene usato. Le nuove verifiche e il nuovo commit finale richiedono controllo personale e approvazione prima della pubblicazione.


**Verifiche della revisione:** `npm run preflight` verde con 391 test in 62 file (8 nuove regressioni), lint senza avvisi, typecheck, build, baseline Node, landing e CSP; 11 test browser di regressione e controllo dei 15 documenti superati. Playwright CLI a 1080×800: creazione di una ricorrenza mensile condivisa sintetica dal 15/12/2026, presenza immediata in lista su Tutti i mesi, filtro dicembre con saldo 0 / totale 15,99 / saldate 0, conferma in loco con saldo 7,99 / totale 15,99 / saldate 0, rimborso separato con saldo 0 / totale 15,99 / saldate 1 e nessun duplicato. Reset di ricerca/tipo/mese e reset da tastiera, IT/chiaro ed EN/scuro verificati, senza overflow orizzontale o errori console. Screenshot sintetici solo in `output/playwright/`. Audit ripetuto: restano 33 avvisi preesistenti (31 moderati, 2 alti); grafo dipendenze invariato. Nessun packaging, smoke nativo o CI remota rieseguiti perché restano gate di distribuzione successivi alla revisione e alla manutenzione delle dipendenze. Nessun workbook privato aperto o modificato; i dati esistenti non devono essere reinseriti per ottenere la nuova visibilità se la condivisione è già attiva. Il nuovo commit locale correttivo sostituisce `572b611` come oggetto del controllo personale; nessun merge, tag, push o rilascio eseguito.


**Seconda revisione M43 — riepiloghi e piani Automobile, 2026-10-31:** il commit locale `a0468fe` è superato da questa correzione, che sostituisce l'indicazione storica delle Spese saldate come solo conteggio. **Spese saldate** mostra ora l'importo completo in euro delle righe confermate e saldate nei filtri correnti, con il numero di spese in dettaglio; le previsioni sono escluse da entrambi i valori. **Rate residue** conta tutte le scadenze ancora dovute dei piani rateali attivi filtrati, anche Automobile e anche oltre l'anno del workbook. Usa il residuo esplicito oppure lo ricava da prossima scadenza, frequenza e termine, rispettando entrambe le limitazioni quando presenti, i giorni di fine mese e le scadenze già confermate senza doppie sottrazioni. Se residuo e termine mancano indica un valore non disponibile, anziché inventare zero. Il calcolo è in sola lettura: non genera nuove Transazioni, non modifica piani né workbook. Il comando Chiudi resta assente e la cancellazione disabilitata per i piani gestiti da Automobile, secondo la protezione di dominio già esistente; il testo “gestita da Automobile” espone ora la spiegazione. Stato e finanziamento si controllano dalla relativa scheda Automobile. Aggiornati manuali IT/EN, README, MAP, modello di sicurezza e indicazioni AGENTS; versione sorgente `1.27.0` e schema v16 invariati.

**Verifiche della seconda revisione:** Node.js `24.18.1`, `npm run preflight` verde: 407 test in 63 file, lint senza avvisi, typecheck, build renderer/Electron, baseline Node, landing e CSP. Aggiunti 16 casi sulle rate: durata oltre anno, confini di termine inclusivi, frequenze, fine mese/bisestili, conferme duplicate, residuo esplicito, piani chiusi e residuo sconosciuto, calcolo senza generazione di movimenti e UI IT/EN. Aggiornate le regressioni delle Spese condivise per importi saldati, numero, filtri e saldo separato dal pagamento. Gli 11 test browser esistenti e il controllo dei 15 documenti sono superati. Audit ripetuto: invariati 33 avvisi preesistenti (31 moderati, 2 alti), nessuna dipendenza modificata. Packaging, smoke nativi e CI remota restano non eseguiti, come gate successivi alla revisione e alla manutenzione delle dipendenze; nessun workbook privato aperto o modificato. Il nuovo commit locale sarà presentato con hash, diff ed esiti per controllo personale: nessun merge, tag, push, rilascio o eliminazione branch autorizzato da questa verifica.


**Collaudo UI della seconda revisione:** Playwright CLI a 1080×800 in IT/chiaro ed EN/scuro. Un nuovo finanziamento sintetico mensile dal 02/12/2026 al 30/11/2028, con residuo esplicito vuoto, mostra 24 rate e il dettaglio della derivazione dal termine; il reset da tastiera ripristina 26 includendo le 2 rate di un altro piano demo. Confermati l'assenza di Chiudi e il blocco Elimina per il piano Automobile. Spese saldate passa da 120 € / 1 spesa su tutti i mesi a 0 € nel mese non saldato, poi a 86 € / 1 spesa dopo il saldo sintetico e 206 € / 2 spese con filtri azzerati; saldo condiviso separato e coerente. Verificati tooltip da tastiera, traduzioni, contrasto e assenza di overflow orizzontale; zero errori e avvisi console. Screenshot solo sintetici in `output/playwright/`, report tecnici in `output/qa/`, entrambi esclusi da Git. Questa verifica non certifica i campi del workbook privato del proprietario, che non è stato letto o modificato.


**Preparazione pubblicazione M43 — proposta da controllare, 2026-10-31:** il proprietario ha approvato `e8c544afd5b8649594fa83fe6cfe7a6dd3193e74` per merge, tag, push, release e pulizia. Riferimenti, identità privata e worktree verificati: main locale/remoto è ancora `79c5d39347b8deddcda0cc0e603cbd933ab2763a`; nessuna PR Dependabot aperta e nessun tag C43/v1.27.0 presente. L'audit del commit approvato fallisce con 33 avvisi e blocca CI e Release esistenti. Per evitare run remoti già destinati al fallimento non sono stati pubblicati commit o avviati workflow.

La proposta sul branch separato `patch/1.27.0-release-audit`, nel worktree `/private/tmp/contami-1270-release-audit`, conserva tutte le funzionalità M43 e aggiorna soltanto `follow-redirects` a 1.16.2 e `joi` a 18.3.1 nel lockfile, eliminando i due avvisi alti. Restano 31 moderati, propagati da due advisory di glob/minimatch, senza backport compatibili disponibili per tutti i consumatori legacy. Sono stati preparati un gate `audit:release` e una policy limitata a queste due advisory moderate fino al 14 novembre 2026 incluso (UTC): ogni finding diverso, gravità maggiore, errore o eccezione scaduta resta bloccante e il report completo rimane visibile. Il gate non applica una soglia globale alta e non dichiara risolte le vulnerabilità moderate. README, manuali IT/EN, MAP, AGENTS e SECURITY_MODEL descrivono i limiti e la necessità di manutenzione upstream. Nuova policy e sua accettazione temporanea richiedono controllo personale e approvazione esplicita del nuovo commit; l'approvazione di `e8c544a` non viene estesa automaticamente. M43 resta aperta, versione 1.27.0 e schema v16 invariati. Nessun merge, tag, push, release, modifica ai dati privati o rimozione del branch è stato eseguito.


**Verifiche della proposta di pubblicazione:** Node 24.18.1/npm 11.16.0, installazione pulita e `npm ls --all` verdi. `npm run preflight` verde con 420 test su 64 file, inclusi 13 casi sintetici del gate per advisory note/nuove, gravità, catene, cicli, report invalidi, conteggi incoerenti, policy duplicata/data invalida e scadenza; lint, typecheck, build renderer/Electron, baseline Node, landing e CSP superati. Gli 11 test browser dell'app e i 7 della landing sono verdi; nessuna UI modificata rispetto al commit applicativo già verificato in IT/EN e chiaro/scuro. Il controllo completo `npm audit` resta non verde con 31 moderati e zero alte/critiche; `npm run audit:release` passa solo applicando la policy proposta e mostra integralmente le stesse segnalazioni. I 15 documenti richiesti e `git diff --check` sono verificati. DMG e ZIP macOS ARM64 costruiti localmente, ispezione ASAR senza file privati e verifica integrità DMG superate. Smoke nativi locali non eseguiti per evitare l'accesso alle preferenze/workbook reali da parte dell'app installata; smoke e packaging macOS/Windows in CI, artifact finali/checksum, merge, tag e pulizia restano gate successivi al nuovo controllo e all'approvazione della proposta. Le build locali restano non firmate e non pubblicate; nessun dato privato è stato aperto o modificato.


**Chiusura definitiva C43 — 2026-10-31:** il proprietario ha approvato il commit `1890b7ef5b1477798cd3ebe7de8d9feb4b56d0ef`, comprese le due eccezioni moderate temporanee. Merge fast-forward e push di `main` completati; tag annotati `milestone/C43` e `v1.27.0` pubblicati sullo stesso commit, senza modifiche successive al contenuto controllato. [Release 1.27.0](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.0), [CI main](https://github.com/gloutchov/ContaMi/actions/runs/41216708156) e [workflow Release](https://github.com/gloutchov/ContaMi/actions/runs/41217179414) verificati. Gate locali e CI: 420 test in 64 file, 11 test browser app e 7 landing; pacchetti macOS ARM64/x64 e Windows x64, ispezione ASAR e smoke unpacked/installato verdi. Sei pacchetti e manifesto scaricati coincidono con SHA-256, dimensioni e digest GitHub; i due archivi sorgente contengono 315 file identici al commit approvato. SHA-256 di `SHA256SUMS.txt`: `2d6c992c9aaa467b55bce76e8435423c07d49a9cb2d9c8166112fd86c09d4825`. Branch milestone remoto e branch locali milestone/patch rimossi dopo le verifiche, worktree temporaneo rimosso, `main` pulito. Restano build non firmate e 31 segnalazioni moderate da due advisory, con eccezione fino al 14/11/2026 incluso UTC. Gli smoke nativi usano l'architettura del runner; entrambe le architetture macOS sono state anche ispezionate staticamente. Nessun workbook privato aperto o modificato. Questo successivo aggiornamento documentale riallinea lo stato del piano senza spostare i tag o alterare il commit rilasciato.

## Piano esecutivo vulnerabilità — decisione 2026-10-31

La richiesta del proprietario aggiunge **due milestone M**, da eseguire in sequenza; la preparazione del piano non avvia la loro implementazione. Base: C43 / `v1.27.0`, Node.js 24 LTS ≥24.15.0, schema workbook v16. L'audit completo del lockfile corrente rileva 31 segnalazioni moderate, zero alte/critiche. Si tratta di due advisory propagate fra dipendenze dirette/transitive, non di 31 difetti indipendenti dell'app:

- [GHSA-3g3m-2fjr-6pw4 — glob](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4): versione corretta minima attualmente indicata `14.0.2`; l'interruzione deve arrestare il traversal anziché proseguirlo dopo l'annullamento.
- [GHSA-g3hv-75wg-m249 — minimatch](https://github.com/advisories/GHSA-g3hv-75wg-m249): versione corretta minima attualmente indicata `11.0.1`; i pattern possono causare un'espansione costosa nelle versioni vulnerabili. Rivalutare versioni e advisory all'avvio di ciascuna milestone.

Le correzioni sono accoppiate: aggiornare soltanto il pacchetto radice non rimuove le copie annidate e i consumatori legacy possono usare API differenti. M44 tratta insieme glob e i consumatori moderni di minimatch; M45 elimina le catene legacy residue e chiude l'intero audit. Obiettivi indicativi: C44 entro **6 novembre**, C45 pronta per revisione/rilascio entro **12 novembre 2026**, lasciando margine rispetto al 14 novembre. Le date non autorizzano proroghe o riduzioni dei controlli: un impedimento va documentato e segnalato prima della scadenza, senza dichiarare chiusa una milestone incompleta.

**Vincoli comuni:** usare un worktree dedicato e dati sintetici; conservare comportamento, formule, collegamenti, workbook v16, backup/rollback, IPC, sandbox, CSP e blocco rete dell'app. Preferire aggiornamenti upstream compatibili; eventuali adattamenti o sostituzioni di un consumatore devono essere minimi, motivati e verificati. Nessun `npm audit fix --force`, downgrade verso pacchetti obsoleti, override major globale non verificato, modifica manuale di `node_modules` o falsificazione delle versioni. Le eccezioni attuali non vengono ampliate o prorogate automaticamente. Ogni chiusura richiede commit locale congelato, hash/diff/test/limiti e controllo personale del proprietario prima di pubblicazione, merge, tag o pulizia.

## C44 — Glob corretto e consumatori moderni di minimatch

**Obiettivo:** eliminare l'advisory di glob e le istanze vulnerabili dei matcher nelle catene moderne, costruendo la base compatibile necessaria per M45 e mantenendo l'app installabile. Il risultato verificabile è un grafo più sicuro con packaging e flussi applicativi equivalenti; non è ancora la chiusura dell'intero audit.

**Branch:** `milestone/44-glob-modern-minimatch`, da `main` dopo verifica del checkpoint remoto C43. **Tag di checkpoint previsto:** `milestone/C44`. **Versione:** nessun incremento applicativo; `1.27.0` e workbook v16 invariati. **GitHub Release:** non prevista in questa fase intermedia; la patch distribuibile è pianificata in M45. **Priorità:** alta; obiettivo di chiusura 06/11/2026. **Stato:** completata il 31/10/2026 sul commit approvato `914d8fd178af4bd5c1f25daa7ac58f429bb3b90a`, checkpoint `milestone/C44`; il riepilogo locale precedente resta storico.

**Attività principali:**

- Ricostruire l'inventario con installazione pulita, `npm audit --include=dev --json`, `npm ls --all` e catene `npm explain`, distinguendo produzione, sviluppo e copie annidate; registrare versioni, advisory e consumatori prima/dopo.
- Aggiornare il gruppo moderno in modo coerente: `glob` 13.x e i requisiti minimatch 9/10 di `@electron/asar` 4.x, `@electron/universal`, `app-builder-lib`, ESLint/config-array e typescript-eslint. Verificare le versioni effettive all'avvio; il lockfile C43 è la baseline, non un elenco immutabile di target.
- Adottare glob corretto (attualmente ≥14.0.2) e minimatch corretto (attualmente ≥11.0.1) tramite versioni upstream compatibili o un adattamento localizzato dimostrato. Verificare import nominati, matcher, esclusioni, dotfile e percorsi Windows prima di cambiare requisiti transitivi.
- Se manca supporto upstream compatibile, documentare il consumatore responsabile e validare la minima migrazione/sostituzione necessaria; non chiudere la milestone limitandosi a nascondere la segnalazione.
- Confermare con audit completo che l'advisory glob sia scomparsa da tutto il grafo; solo allora eliminare la relativa eccezione. L'eventuale eccezione minimatch residua deve riguardare esclusivamente le catene legacy inventariate per M45, mantenendo la scadenza originale.

**Criteri di accettazione:**

- Nessuna segnalazione `GHSA-3g3m-2fjr-6pw4` nell'audit completo e nessuna copia vulnerabile di glob nel relativo intervallo; assenza di minimatch vulnerabile nei consumatori moderni identificati, comprese le copie annidate.
- Riduzione delle segnalazioni riconciliata per advisory e percorso di dipendenza; quelle rimaste sono soltanto le catene legacy assegnate a M45. Zero nuovi avvisi, zero alte/critiche, peer dependency coerenti e installazione riproducibile.
- Risultati di inclusione/esclusione e archivi corretti anche con nomi Unicode, spazi, dotfile e percorsi Windows; annullamento dei traversal verificato con fixture sintetiche e processo di test limitato.
- Lint, typecheck, test, build, CSP, documenti, flussi principali IT/EN e chiaro/scuro e pacchetti macOS/Windows verificati; nessuna modifica ai dati finanziari o al formato workbook.

**Test richiesti:** test mirati sulle API realmente usate e sulle regressioni degli advisory, con timeout e input sintetici; `npm ci`, `npm ls --all`, `npm run preflight`, test browser app/landing e Playwright CLI IT/EN chiaro/scuro a 1080 px. Audit completo e gate temporaneo eseguiti entrambi: il primo può ancora fallire soltanto per le catene legacy dichiarate, il secondo non sostituisce la riconciliazione. Round-trip e regressioni workbook/import/rollover esistenti. Prima del merge, un controllo CI e un packaging senza pubblicazione macOS/Windows, necessari per le API di selezione file e archiviazione cambiate: ispezione ASAR, smoke unpacked/installato e verifica locale degli artifact scaricati. Evitare run remoti intermedi duplicati.

**Documentazione da aggiornare:** PLAN con inventario/esiti/limiti e passaggio M44→C44; SECURITY_MODEL con advisory rimossa e residui; README e manuali IT/EN per lo stato di manutenzione; MAP e AGENTS se cambiano struttura, comandi o regole; policy audit solo per eliminare un'eccezione ormai inutile.

**Esito locale — 2026-10-31:** verificati account GitHub `gloutchov`, autore
`48152702+gloutchov@users.noreply.github.com` (indirizzo aggiornato il 30/11/2026), main remoto e checkpoint C43 su `1890b7e`. Il piano locale
`f5bbc90` è integrato con fast-forward; il branch M44 è creato da questa main nel
worktree isolato `/private/tmp/contami-m44`, senza pubblicazioni intermedie.
Gli override per consumatore/major figlia risolvono glob **13.0.6→14.0.3**,
minimatch moderno **9.0.9/10.2.6→11.0.3**, path-scurry **2.0.2→3.0.0** e il
motore transitivo ufficiale nonrecursive-glob-match 1.0.3. Nessun pacchetto legacy
è forzato alla nuova API; nessuna dipendenza diretta, versione applicativa o
schema workbook cambia. [Inventario prima/dopo, fonti, catene e riconciliazione](documents/dependency-maintenance.md).

L'audit completo scende da **31 a 20 moderati**, zero alti/critici e nessun nuovo
finding: l'advisory glob è assente e tutti i sei consumatori moderni risolvono
minimatch 11. Restano 11 copie legacy di minimatch 3.1.5/5.1.9 per M45, propagate
nei 20 gruppi npm; glob 7 conserva solo il finding transitivo minimatch, non quello
di cancellazione. Rimosso dalla policy soltanto glob; l'eccezione minimatch mantiene
il 14/11/2026 incluso UTC. Audit completo exit 1 per questi residui, gate ristretto
exit 0. `npm ci` riproducibile e `npm ls --all` validi su Node 24.18.1/npm 11.16.0.

Passano preflight (baseline Node, landing statica, lint, typecheck, **433 test in
65 file**, build e CSP), 15 documenti obbligatori, 11 test browser app e 7 landing.
I 12 nuovi test di compatibilità verificano le API reali, filtri ed esclusioni,
Unicode/spazi/dotfile, Windows/UNC, archivio ASAR/unpack, ESLint e project service;
il nuovo test della policy reale blocca il ritorno dell'advisory glob e la scadenza.
I probe limitati di entrambe le advisory falliscono sulla baseline C43 e passano
sul grafo corretto. Il primo avvio parallelo delle due suite browser ha causato
una collisione nelle directory dei report; la landing rieseguita in sequenza è verde,
senza modifiche ai test. Playwright CLI verifica Ricorrenze/modale condivisa IT-chiaro
e Spese condivise/modale ricorrente EN-scuro a 1080 px, focus, stati disabilitati,
nessun errore/warning console e nessun overflow orizzontale rilevato.

Pacchetto locale macOS ARM64 creato e ispezionato: versione, risorse, CSP e assenza
di file privati verificate, senza avviare Electron con le impostazioni reali. Restano
**CI macOS/Windows, packaging senza pubblicazione per entrambe le architetture Mac
e Windows x64, smoke unpacked/installato sui runner effimeri e verifica degli
artifact scaricati**, oltre a controllo/approvazione del commit, merge e checkpoint.
Nessun workbook privato aperto o modificato; build non firmate. M44 non è chiusa,
non produce tag versione/release e M45 non è avviata.

**Chiusura definitiva C44 — 2026-10-31:** il proprietario ha controllato e approvato
`914d8fd178af4bd5c1f25daa7ac58f429bb3b90a` per merge, tag, push e pulizia. Il commit
è stato pubblicato senza modifiche; `main` aggiornato con fast-forward e tag annotato
`milestone/C44` (oggetto `c11971f2d6e9aecd75de86468d21423d08a05819`) verificati sul remoto.
[CI branch](https://github.com/gloutchov/ContaMi/actions/runs/41225894016),
[CI main](https://github.com/gloutchov/ContaMi/actions/runs/41226620990) e
[packaging senza pubblicazione](https://github.com/gloutchov/ContaMi/actions/runs/41225896922)
sono verdi su macOS/Windows: 433 test in 65 file, 11 browser app e 7 landing,
installazioni, audit ristretto, build/CSP, pacchetti e smoke unpacked/installato.
La CI automatica duplicata del solo tag è stata annullata dopo il verde sul medesimo
commit di branch e main, senza ripetere verifiche già equivalenti.

Scaricati e verificati i sei pacchetti: due archivi artifact con SHA-256 e dimensioni
corrispondenti ai metadati GitHub, tre ASAR con versione/risorse/CSP e assenza di
file privati, architetture macOS ARM64/x64 e Windows x64. I due DMG sono validi e
contengono ASAR uguali ai rispettivi ZIP; manifesto locale `SHA256SUMS.txt` verificato,
SHA-256 `327c69127cc29a18c4c71e6434fb7bc9fb2c515c94b674ebf449c55707f7b6ec`.
Gli smoke nativi girano sui runner macOS ARM64 e Windows x64; macOS Intel è verificato
staticamente, senza prova nativa Intel. Le evidenze sintetiche del worktree sono
conservate localmente con manifesto checksum, prima della sua rimozione. Branch M44
remoto/locale e vecchio branch locale del piano rimossi dopo le verifiche; sul remoto
resta solo `main`. Installazione del checkout principale riallineata al lockfile.

Versione 1.27.0, schema v16, tag C43/versione e release precedente invariati; nessuna
nuova release C44. Restano build non firmate e 20 finding moderati, tutti dalla sola
advisory minimatch legacy inventariata per M45; nessuna proroga al 14 novembre incluso
UTC. Nessun dato finanziario privato aperto o modificato. M45 non avviata. Questo
successivo commit di sola rendicontazione non sposta il checkpoint già pubblicato;
richiede controllo e approvazione del nuovo hash prima della propria pubblicazione.

**Checklist di chiusura:**

- [x] Branch dedicato creato; implementazione e inventario prima/dopo completati.
- [x] Test locali, smoke browser, audit completo/gate e pacchetto macOS ARM64 statico verificati; residui M45 espliciti.
- [x] CI e packaging/smoke macOS/Windows verificati con artifact scaricati.
- [x] Documentazione pertinente aggiornata; versione/schema invariati verificati.
- [x] Commit locale congelato, hash/diff/test/limiti presentati e controllo/approvazione esplicita ottenuti.
- [x] Merge e CI necessaria verificati; M44 rinominata C44 con riepilogo e tag di checkpoint.
- [x] Tag annotato `milestone/C44` su `main`, push e presenza remota verificati; niente tag versione/release.
- [x] Branch rimosso soltanto dopo i gate; M45 avviabile dal checkpoint C44 pubblicato, non ancora avviata.

## C45 — Minimatch legacy e audit completo senza eccezioni

**Obiettivo:** eliminare le copie legacy vulnerabili rimaste dopo C44 e consegnare un'app con **`npm audit` completo a zero vulnerabilità note**, senza l'accettazione temporanea del rischio introdotta in C43.

**Prerequisito:** C44 integrata e checkpoint remoto verificato. **Branch usato:** `milestone/45-legacy-minimatch-audit`. **Tag di checkpoint:** `milestone/C45`. **Incremento:** patch `+0.0.1`, `1.27.0`→`1.27.1`; schema workbook v16 invariato. **GitHub Release:** approvata dal proprietario e pubblicata come `v1.27.1`. **Priorità:** alta; obiettivo originario 12/11/2026. **Stato:** completata il 31/10/2026 sul commit approvato `18584fda0e3788ae5e7c0b11a106cc312d2c96ea`; riepiloghi locali e primo tentativo remoto seguenti sono storici.

**Attività principali:**

- Risolvere i consumatori rimasti su minimatch 3/5 e le relative copie annidate: `dir-compare`, `filelist`, `readdir-glob`, `rimraf`, archiver/archiver-utils/zip-stream ed eventuali `@electron/asar` 3.x sotto universal, app-builder-lib o electron-winstaller. I vecchi glob 7 non sono inclusi nell'intervallo dell'advisory di cancellazione citata, ma possono conservare minimatch vulnerabile: verificare le due condizioni separatamente.
- Migrare i consumatori legacy attraverso aggiornamenti upstream o sostituzioni/adattamenti minimi, preservando chiamate callable/named export e semantica di globstar, matcher e filtri. Ogni nuova dipendenza o adattamento richiede motivazione, provenienza verificabile e test; nessun refactor generale del motore spreadsheet.
- Verificare tutte le catene distribuite con ExcelJS e tutte quelle della toolchain Electron, comprese dipendenze opzionali e installate su Windows/macOS; una catena non usata da un singolo test non è motivo sufficiente per sopprimerla dall'audit.
- Eliminare le eccezioni e la scadenza temporanea di C43. Ripristinare `npm audit` completo e bloccante nei workflow CI/Release; rimuovere o semplificare coerentemente comando, configurazione, helper e test dedicati alle eccezioni rimasti senza uso, aggiornando MAP e istruzioni operative.
- Preparare la patch con versione sincronizzata, note IT/EN, pacchetti e checksum secondo la decisione di pubblicazione del proprietario. Se non viene pubblicata una release, restano comunque obbligatori il checkpoint C45, i controlli dei pacchetti e la loro evidenza locale/remota.

**Criteri di accettazione:**

- `npm ci` riproducibile; `npm ls --all` senza dipendenze invalide; **`npm audit --include=dev --json` e `npm audit` con exit code 0 e totale 0**, sull'intero grafo incluso nel lockfile. Nessuna advisory approvata come eccezione, dipendenza rinominata o versione falsificata per ottenere il risultato.
- Nessuna occorrenza vulnerabile di minimatch o glob nell'intero grafo secondo gli advisory correnti. Eventuali nuove segnalazioni emerse durante l'esecuzione vanno risolte e registrate prima di dichiarare chiusa M45.
- CI e Release non dipendono da `expiresOn` o da esenzioni per i due advisory; un audit non pulito o un errore del servizio torna a impedire la pubblicazione.
- Apertura/salvataggio, migrazione, backup, rollback, importazione e rollover verificati con workbook sintetici, inclusi Unicode, celle come testo e collegamenti finanziari; struttura e dati v16 conservati.
- Pacchetti macOS ARM64/x64 e Windows x64 costruiti e ispezionati; smoke unpacked/installato sulle architetture native dei runner disponibili e controllo statico di entrambe le architetture macOS. Le architetture non avviate su hardware nativo sono dichiarate fra i limiti. Versione, risorse, CSP, esclusione file privati e checksum riconciliati sui file scaricati.

**Test richiesti:** regressioni degli advisory e dei consumatori legacy, confronto dei risultati sui percorsi sintetici prima/dopo la migrazione, suite unit/integration/workbook/import/rollover, test del gate su audit non pulito/errore, `npm run preflight`, browser app/landing e Playwright CLI IT/EN chiaro/scuro a 1080 px. Installazione pulita e audit su macOS/Windows; packaging senza pubblicazione, ispezione ASAR e smoke unpacked/installato su entrambe le piattaforme prima del merge. Se la release è approvata: CI di main/tag quando attivate, build finali, download e verifica dei sei pacchetti, del manifesto SHA-256 e degli archivi sorgente prima della pulizia. Non basta il verde del gate con una allowlist.

**Documentazione da aggiornare:** PLAN con passaggio M45→C45, esiti e versione/checkpoint; SECURITY_MODEL con risoluzione effettiva degli advisory e rimozione delle eccezioni; README, ISTRUZIONI, INSTRUCTIONS e quick start per la patch e i limiti; MAP, AGENTS e note release per comandi/workflow/configurazione rimossi o cambiati. Conservare come storico gli esiti di audit delle release precedenti.

**Esito locale — 2026-10-31:** account privato `gloutchov` e autore
`48152702+gloutchov@users.noreply.github.com` (indirizzo aggiornato il 30/11/2026) verificati; main remoto `c665e2c` e checkpoint C44 `914d8fd`
confermati prima di creare `milestone/45-legacy-minimatch-audit` nel worktree isolato
`/private/tmp/contami-m45`. Versione candidata 1.27.1, nessuna modifica al formato v16
o al codice finanziario/UI/IPC. [Inventario e motivazioni](documents/dependency-maintenance.md).

ASAR è unificato a 4.3.1, Universal a 3.0.6 elimina dir-compare, FileList passa a
2.0.2 e readdir-glob a 3.0.0, unzipper di ExcelJS a 0.12.5 elimina fstream/rimraf.
Gli override di glob sono limitati alle major 7–13, quelli minimatch a 9/10; i soli
consumatori glob 7 rimasti dopo le altre migrazioni erano archiver-utils 2/3, che
usano `glob.sync`, API conservata e verificata. Non si forza minimatch 11 nelle API
callable 3/5. Archiver resta a 5.3.2: le candidate 6/7 rompono StreamBuf di ExcelJS
usando il valore di ritorno di pipe. Le utility/traversal sono aggiornate senza
cambiare la factory, senza secondo fork e senza downgrade rispetto a C44.

La sola copia locale, build-only, è temp 0.9.4, fonte MIT npm con SRI/SHA-256
verificati e registrati: rimuove rimraf usando fs.rm/fs.rmSync su percorsi letterali
tracciati, con retry e callback/sync/exit preservati. Nome/versione originali restano
visibili all'audit perché install-links impacchetta la dipendenza locale, invece del
symlink che npm audit escluderebbe. Test sull'installazione reale confrontano il
codice, vietano rimraf e verificano cleanup, vicini non tracciati e symlink/junction.
Il confronto sintetico C44/M45 dà inclusioni/esclusioni identiche per readdir-glob,
FileList e glob.sync; il vecchio cleanup cancella un vicino corrispondente al glob
quando il nome tracciato scompare, quello letterale M45 lo preserva.

Audit completo **20→0**, zero di ogni gravità, incluse dev e opzionali del lockfile;
restano solo glob 14.0.3 e minimatch 11.0.3. `npm ci` riproducibile, `npm ls --all`
valido, `npm audit` e `npm audit --include=dev --json` con exit 0. Rimossi policy,
scadenza, comando audit:release, helper/validatore e test delle esenzioni. CI/Release
usano npm audit ordinario con soglia info, timeout fetch 120 secondi, zero retry e
step 3 minuti. Il comando effettivo dei workflow passa su report pulito e blocca
info/moderato/errore 503 su registry sintetico locale senza credenziali o rete esterna.

Passano preflight con 436 test in 66 file, baseline Node 24, lint/typecheck, build,
CSP e controllo dei 15 documenti, 11 test browser app e 7 landing in sequenza. Le nuove
regressioni verificano writer ExcelJS con/senza shared strings letto dal reader
ordinario, reader streaming inline, matcher/ZIP, ASAR del builder e import CJS
winstaller, merge ASAR/allowlist e comparazione directory Universal. È riprodotto su
C44 e M45 il limite upstream del reader streaming opzionale ExcelJS con shared
strings dipendenti dall'ordine ZIP; l'app usa il reader ordinario e non perde valori.
Il difetto preesistente non è dichiarato risolto. Tutti i dati di prova sono sintetici.

Pacchetto locale macOS ARM64 1.27.1 costruito senza accesso alla firma e ispezionato:
versione, risorse, CSP, assenza di file privati, glob 14/minimatch 11 realmente
nell'ASAR; temp build-only non è distribuito. Nessun avvio nativo locale con settings
utente. Verifica visuale Playwright IT/EN e chiaro/scuro a 1080 px registrata nelle
evidenze locali. Prima di C45 restano CI e packaging/smoke macOS/Windows, Mac Intel
statico, artifact scaricati/checksum, controllo del commit e decisione sulla release.
Al momento di quel riepilogo non erano avviati push, merge, tag o release M45.
Le build restano non firmate.

**Primo controllo remoto dopo l'approvazione di `072a77f`:** branch pubblicato,
CI `41234940600` e packaging senza pubblicazione `41234954407` avviati. Windows
blocca entrambi nel solo test del merge ASAR Universal: l'operazione macOS usa
prefissi Unix e il test era stato erroneamente abilitato anche su Windows
(435 test superati, uno fallito). Correzione limitata al test: il merge Universal
completo gira soltanto su macOS; test ASAR del builder/installer, matcher, workbook
e audit restano multipiattaforma. Non cambiano codice applicativo o dipendenze.
Il nuovo commit va congelato e nuovamente approvato prima di push/merge/tag/release
o pulizia. Nessun merge, tag o release eseguito; i gate Windows restano obbligatori.
La CI macOS di `072a77f` è passata. Dopo la correzione passano nuovamente in locale
preflight (436 test in 66 file, lint, typecheck, build/CSP), controllo dei 15 documenti,
diff --check e audit completo incluse dev con zero vulnerabilità. La correzione
modifica soltanto il test e la documentazione; versione e grafo restano 1.27.1 invariati.

**Chiusura remota verificata — 2026-10-31:** il proprietario ha controllato e
approvato il nuovo commit `18584fda0e3788ae5e7c0b11a106cc312d2c96ea`, compresa la
pubblicazione della patch. L'hash è rimasto invariato durante merge fast-forward,
push, tag e release. Account `gloutchov` e autore `48152702+gloutchov@users.noreply.github.com` (indirizzo aggiornato il 30/11/2026) verificati.

- [CI branch 41240051046](https://github.com/gloutchov/ContaMi/actions/runs/41240051046),
  [CI main 41240638412](https://github.com/gloutchov/ContaMi/actions/runs/41240638412) e
  [CI versione 41240974249](https://github.com/gloutchov/ContaMi/actions/runs/41240974249)
  verdi su macOS e Windows: 66 file, 436 test macOS; 435 Windows e il solo merge
  Universal macOS escluso su Windows. Su entrambe passano anche 11 test browser app,
  7 landing, lint, typecheck, build/CSP, documenti e audit completo zero.
- [Packaging preliminare 41240064308](https://github.com/gloutchov/ContaMi/actions/runs/41240064308)
  verde prima del merge, senza pubblicazione: sei pacchetti scaricati, digest GitHub,
  ASAR e DMG verificati. Il precedente errore Windows è risolto dal nuovo commit.
- Main e tag annotati `milestone/C45` / `v1.27.1` pubblicati e verificati sullo stesso
  SHA approvato. La CI duplicata del solo checkpoint `41240974209` è stata annullata
  per evitare controlli identici già superati su branch/main; CI versione e Release
  sono state completate. Pages di main `41240638706` è verde.
- [Release finale 41240974153](https://github.com/gloutchov/ContaMi/actions/runs/41240974153)
  verde: audit, preflight, packaging, ispezione e smoke unpacked/installato con
  installazione, avvio e rimozione su runner macOS ARM64 e Windows x64.
  [v1.27.1](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.1) pubblicata con
  note IT/EN, quattro pacchetti macOS e due Windows più `SHA256SUMS.txt`.
- Tutti i sette asset pubblicati scaricati: dimensioni/digest GitHub e manifesto
  SHA-256 corrispondenti; tre ZIP/ASAR verificati per versione 1.27.1, architetture,
  risorse, React, CSP, dipendenze corrette e assenza di file privati. Entrambi i DMG
  sono `VALID` e contengono l'ASAR dello ZIP della stessa architettura. ZIP e TAR
  sorgenti corrispondono byte per byte a tutti i 322 file del commit approvato.
- Checkout principale allineato con `npm ci`, grafo `npm ls --all` valido e audit
  completo zero. Un residuo Finder `.DS_Store` che impediva il primo npm ci è stato
  conservato prima del retry riuscito. Nessun dato privato o processo utente toccato.
- Branch M45 locale/remoto e worktree rimossi dopo assenza di PR del branch,
  verifica dell'integrazione e di tutti i gate. Conservati 38 file di evidenza
  sintetica con checksum verificati; main pulito sullo SHA approvato dopo la pulizia.

**Limiti residui:** pacchetti non firmati; macOS Intel verificato staticamente senza
avvio su hardware Intel. Il reader streaming opzionale ExcelJS conserva il limite
upstream già riprodotto su C44; il reader ordinario usato dall'app è verificato.
Nessuna eccezione audit o scadenza residua; lo zero descrive gli advisory disponibili
alla verifica. Schema v16, rete, IPC, permessi e logica finanziaria invariati.
Questa rendicontazione è separata dal commit applicativo e dai tag già pubblicati.

**Checklist di chiusura:**

- [x] Branch dedicato da C44, migrazione dei consumatori e pulizia della policy completati.
- [x] Audit completo zero e regressioni automatiche/manuali/cross-platform superati; nessuna eccezione rimasta.
- [x] Versione patch sincronizzata; documentazione e note aggiornate; workbook v16 verificato.
- [x] Commit locale finale congelato e presentato con hash/diff/test/limiti; controllo e approvazione esplicita, inclusa la decisione sulla release.
- [x] Merge e CI necessaria verificati; M45 rinominata C45 con riepilogo, limiti e checkpoint.
- [x] Tag annotato `milestone/C45` su main, push e presenza remota verificati; tag versione/release solo secondo la decisione approvata.
- [x] Se pubblicata, release e sei pacchetti/checksum/sorgenti scaricati e verificati.
- [x] Branch eliminato soltanto dopo tutti i gate previsti; nessuna proroga automatica al 14 novembre.


## C46 — Manutenzione Dependabot #136–#140

**Obiettivo:** risolvere insieme le cinque PR aperte mantenendo riproducibili test,
coverage e pacchetti desktop, con audit completo zero e compatibilità Electron 45.
È manutenzione della base applicativa; logica finanziaria e schema workbook v16 restano invariati.

**Branch:** `milestone/46-dependabot-maintenance`, worktree isolato da main `bb731ae`
dopo verifica del checkpoint remoto C45 `18584fd`. **Checkpoint:**
`milestone/C46`. **Incremento:** patch `+0.0.1`, `1.27.1`→`1.27.2`.
**Release:** approvata esplicitamente dal proprietario e pubblicata come `v1.27.2`.
**Stato:** completata il 31/10/2026 sul commit approvato
`a1f13ba0cff33281ca70f516dba834a91d8d687d`; l'esito locale seguente è storico.

**Attività:** integrare #136 (@types/node 26.6.6), #137 (concurrently 10.0.6),
#138 (@vitest/coverage-v8 5.0.5, allineando Vitest 5.0.5 per il peer esatto),
#139 (@testing-library/user-event 14.6.8), #140 (Electron 45.1.0).
Ricostruire il lockfile sulla base C45 senza importare i vecchi lockfile C44 delle
PR; preservare override, temp auditabile e rimozione delle eccezioni. Verificare le
breaking changes Electron 45, in particolare il preload sandboxed senza shim Node.
Dopo revisione/approvazione, integrare il gruppo e chiudere le cinque PR come
sostituite dall'aggiornamento congiunto; non chiuderle prima dell'integrazione verificata.

**Criteri di accettazione:** versioni richieste nel lockfile, Vitest/coverage coerenti,
Node 24 di sviluppo invariato, npm ci riproducibile, npm ls --all valido, audit
completo zero, nessun downgrade delle correzioni C45. Suite e coverage passano;
il preload compilato funziona senza gli shim rimossi da Electron 45. Prima del merge,
CI e packaging/smoke macOS ARM64 e Windows x64 verdi, macOS Intel statico dichiarato.
Se prevista release: versione/tag, sei pacchetti e checksum/sorgenti scaricati e verificati.

**Test richiesti:** preflight, test:coverage, documenti, audit completo e grafo;
11 test browser app e 7 landing in sequenza, regressione del preload compilato,
packaging macOS ARM64 locale e ispezione statica senza settings/dati utente;
CI/packaging multipiattaforma sul commit approvato. Nessun test con workbook privati.
**Documenti:** PLAN, README, manuali IT/EN, quick start, SECURITY_MODEL,
MAP per la nuova regressione e inventario dipendenze. Regole AGENTS invariate.

**Esito locale verificato — 2026-10-31:** installazione pulita con Node 24.18.1 /
npm 11.16.0, grafo npm ls --all valido e audit completo incluse dev/opzionali zero.
Tutte le cinque versioni proposte sono integrate; Vitest/coverage/mocker/spy sono
allineati a 5.0.5. Le sole altre versioni transitive cambiate sono magic-string,
obug, tinybench e tinyrainbow, richieste da Vitest. Dipendenze di produzione,
override C45, temp auditabile e build config invariati. Il vecchio errore Windows
di #139 era AUDIT_COMMAND_FAILED dopo i test, non una regressione dell'aggiornamento.

Preflight verde: 439 test in 67 file, lint, typecheck, build e CSP. Il provider
coverage reale passa sulla stessa suite (statement 80,89%, linee 87,2%); 11 test
browser app e 7 landing superati in sequenza, incluse lingue e temi. La nuova
regressione compila il preload con lo script di produzione, lo esegue senza gli
shim Node rimossi in Electron 45 e verifica bridge congelato e canali dedicati.

Una prova nativa Electron 45.1.0 / Chromium 156.0.8078.49 / Node 24.22.1 ha caricato
il preload di produzione in una finestra sandboxed isolata, invocando getSettings e
getSnapshot su handler sintetici: bridge congelato, Node assente nel renderer.
UserData/sessionData e cache sono temporanei, rete bloccata; non vengono caricati
il main ContaMì, servizi finanziari, impostazioni o workbook reali. Profilo di prova
rimosso; sorgente e risultato dell'harness conservati nelle evidenze locali.

Pacchetto macOS ARM64 1.27.2 costruito con Electron 45.1.0, senza firma, e ispezionato:
ASAR, versione, CSP, risorse e assenza di file privati verificati. Metadati upstream
confermano macOS minimo 13.0. Nessuno smoke locale della normale app con settings
utente. Restano obbligatori CI e packaging/smoke macOS ARM64/Windows x64, Intel
statico, artifact/checksum del gruppo dopo approvazione. Nessun push/PR sostitutiva,
merge, tag, chiusura bot o release M46 eseguito. Le cinque PR restano aperte fino
all'integrazione approvata e verificata; la release patch richiede decisione esplicita.

**Chiusura remota verificata — 2026-10-31:** il proprietario ha controllato e
approvato il commit `a1f13ba0cff33281ca70f516dba834a91d8d687d`, richiedendo anche la
release 1.27.2. Account privato e autore 48152702+gloutchov@users.noreply.github.com (indirizzo aggiornato il 30/11/2026) verificati; hash invariato
durante push, merge fast-forward, tag e release.

- [CI branch 41245930664](https://github.com/gloutchov/ContaMi/actions/runs/41245930664),
  [CI main 41246787435](https://github.com/gloutchov/ContaMi/actions/runs/41246787435) e
  [CI versione 41247107458](https://github.com/gloutchov/ContaMi/actions/runs/41247107458)
  verdi su macOS e Windows: 67 file, 439 test macOS e 438 Windows con il solo merge
  Universal macOS escluso; 11 test browser app e 7 landing su entrambe, audit zero,
  lint, typecheck, build/CSP e documenti. Pages main 41246787275 è verde.
- [Packaging preliminare 41245960868](https://github.com/gloutchov/ContaMi/actions/runs/41245960868)
  verde prima del merge: sei pacchetti scaricati, digest GitHub, ASAR, DMG e runtime
  Electron 45.1.0 verificati; smoke unpacked/installato su macOS ARM64 e Windows x64.
- Main e tag annotati C46/v1.27.2 pubblicati e verificati sul commit approvato.
  La CI duplicata del solo checkpoint 41247107798 è annullata per evitare controlli
  identici già passati su branch/main; CI versione e Release sono completate.
- [Release finale 41247107544](https://github.com/gloutchov/ContaMi/actions/runs/41247107544)
  verde: audit, preflight, packaging, ispezione, avvio unpacked e ciclo di installazione,
  avvio e rimozione su entrambe le piattaforme native.
  [v1.27.2](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.2) pubblicata con
  note IT/EN, quattro pacchetti macOS e due Windows più SHA256SUMS.txt.
- Tutti i sette asset pubblicati scaricati e confrontati con dimensioni/digest GitHub
  e manifesto SHA-256: corrispondono. Tre ASAR verificati per versione, dipendenze,
  React, CSP, risorse e assenza di file privati; entrambi i DMG sono VALID, contengono
  Electron 45.1.0 e l'ASAR dello ZIP della stessa architettura. I due archivi sorgente
  corrispondono byte per byte ai 323 file del commit approvato.
- #136–#140 si sono chiuse automaticamente dopo la pubblicazione su main: versioni
  richieste riconciliate e SHA originali invariati; nessuna PR aperta. Anche i cinque
  branch bot sono rimossi dal remoto. Conservati diff, metadati e bundle recuperabile
  dei cinque commit originali, con storia completa e SHA-256 verificato.
- Checkout principale allineato con npm ci, grafo valido, audit completo zero e
  binario Electron 45.1.0 disponibile per lo sviluppo. Branch M46 locale/remoto e
  worktree rimossi dopo verifica di integrazione, assenza di processi/dati privati
  e gate di release; evidenze sintetiche e harness conservati con checksum.

**Limiti residui:** pacchetti non firmati; macOS Intel verificato staticamente senza
hardware Intel nativo. Il limite upstream del reader streaming opzionale ExcelJS
resta quello già documentato in C45; il reader ordinario usato dall'app è verificato.
Nessuna eccezione audit, nessun dato finanziario privato usato nei test. Schema v16,
logica finanziaria, IPC e capacità di rete restano invariati. Questa rendicontazione
è separata dal commit applicativo e dai tag pubblicati.

**Checklist di chiusura:**

- [x] Identità, worktree pulito e checkpoint C45 verificati; branch dedicato creato.
- [x] Cinque aggiornamenti e peer Vitest integrati; correzioni C45 preservate.
- [x] Test, coverage, browser, audit e ispezione locale superati; limiti documentati.
- [x] Versione e documentazione aggiornate; commit congelato con hash/diff/esiti.
- [x] Controllo personale e approvazione esplicita, con decisione release.
- [x] CI e packaging/smoke multipiattaforma, artifact e checksum verificati.
- [x] Merge/main/checkpoint C46 pubblicati e verificati; M46 rinominata C46.
- [x] Cinque PR bot risolte dopo integrazione; branch eliminati solo dopo i gate.


## Patch 1.27.3 — dipendenze dopo v1.27.2

**Obiettivo:** fissare la versione sorgente 1.27.3 per gli aggiornamenti già uniti su main dopo il tag `v1.27.2`, senza nuove funzioni.
**Branch:** `patch/1.27.3`, da main `e53a6dde9bb4daea51780572e31c132354c54599`.
**Incremento:** patch `+0.0.1`, `1.27.2`→`1.27.3`.
**Release:** non pubblicata. Nessun tag in questa preparazione.
**Stato:** sorgente preparata; in attesa di revisione della PR.

Il diff `v1.27.2..e53a6dd` contiene solo dipendenze e la rendicontazione già pubblicata di C46:

- #141: ESLint 10.13.0→10.14.0 e globals 17.13.0→17.14.0.
- #144: Lucide 1.57.0→1.68.0.
- #145: Vitest 5.0.5→5.1.0; nel lockfile anche `@vitest/coverage-v8`, `@vitest/mocker` e `@vitest/spy` 5.1.0, più `@vitest/istanbul-lib-coverage` e `@vitest/istanbul-lib-report` 2.1.0.
- #142: Electron 45.1.0→45.2.3.
- #146: il range dichiarato di `@vitest/coverage-v8` passa da `^5.0.5` a `^5.1.0`; il tarball risolto resta `coverage-v8-5.1.0`.
- `37d87f4` registra la chiusura già verificata di C46/`v1.27.2` e non cambia l'app.

Schema v16, logica finanziaria, IPC e rete restano invariati.

**Patch 1.27.3 — dependencies after v1.27.2.** Prepared source only; no tag or GitHub release. The range `v1.27.2..e53a6dd` is the Dependabot updates #141, #144, #145, and #142, the Vitest coverage range alignment #146, and the existing C46 closure note. Schema v16 and application capabilities are unchanged.

**Chiusura 2026-11-12:** il tag annotato `v1.27.3` e la release sono stati pubblicati sul merge `892f614841d481f663a49f08de99c61fd04b3a35`. I paragrafi di preparazione qui sopra restano la nota storica, non lo stato attuale.

**Closure 2026-11-12:** annotated tag `v1.27.3` and the GitHub release were published on merge `892f614841d481f663a49f08de99c61fd04b3a35`. The preparation paragraphs above stay historical and are not the current status.

## C — Patch 1.27.4 — dipendenze #150, #151, #152, #154 e #155

**Obiettivo:** assorbire gli aggiornamenti Dependabot ancora aperti, alle versioni upstream attuali, senza unire i branch del bot e senza toccare Electron.
**Branch:** `patch/1.27.4-deps`, da main `2178fbfcda6809bf316fca4068f3e9c1cb419bb7`.
**Incremento:** patch `+0.0.1`, `1.27.3`→`1.27.4`. La release è dovuta perché Lucide è una dipendenza di runtime.
**Release:** pubblicata in seguito come `v1.27.4` sul commit `270254f16cf32cf0dedc1ba1ba4f760ca4271e30`. I paragrafi di preparazione restano la nota storica.
**Stato:** C. Il proprietario ha approvato la chiusura. Merge, tag `v1.27.4` e release sono stati pubblicati su quel commit.

- #150: `softprops/action-gh-release` 3.0.3→3.0.4, pin `8a0cd651e5b2365bd640854a3fa5dfc70e4875f3`, commit del tag `v3.0.4`.
- #151: `@playwright/test` e `playwright` 1.64.1→1.65.1, con `playwright-core` 1.65.1.
- #152: `lucide-react` 1.68.0→1.77.0.
- #154: `@testing-library/user-event` 14.6.8→14.6.13.
- #155: `concurrently` 10.0.6→10.0.7.
- #153 Electron non entra in questa patch.

Schema v16, logica finanziaria, IPC e rete restano invariati. L’audit resta senza eccezioni, `schemaVersion` 1.

**C — Patch 1.27.4 — dependencies #150, #151, #152, #154 and #155.** Absorb the open Dependabot updates at current upstream versions without merging the bot branches and without touching Electron. Branch `patch/1.27.4-deps` from main `2178fbfc`. Source `1.27.3`→`1.27.4`. A release is due because Lucide is a runtime dependency. Status **C**: the owner approved closure. Tag `v1.27.4` and the GitHub release were later published on commit `270254f1`. #153 stays out of that patch. Schema v16, finance logic, IPC and network stay unchanged. The audit keeps no exception, schemaVersion 1.

## C47 — Electron 45.4.1, PR #153

**Obiettivo:** aggiornare il runtime Electron alla `45.4.1` scelta dal proprietario, fissata senza `^`, al posto della `45.3.0` proposta dalla PR #153. Non si unisce il branch del bot. Logica finanziaria e schema workbook v16 restano invariati.

**Branch:** `milestone/47-electron-45-4-1`, da main `270254f16cf32cf0dedc1ba1ba4f760ca4271e30`.
**Checkpoint:** `milestone/C47`, non ancora creato.
**Incremento:** patch `+0.0.1`, `1.27.4`→`1.27.5`. C46 ha usato lo stesso incremento per un aggiornamento Electron senza funzioni nuove. Lo standard HOME classifica un aggiornamento di dipendenza di runtime senza comportamento nuovo come patch, non come `+0.1.0`.
**Release:** dovuta, perché Electron è il runtime dell’app, ma non pubblicata. I tag `milestone/C47` e `v1.27.5` non esistono ancora.
**Stato:** C. Il branch è pubblicato nella [PR #160](https://github.com/gloutchov/ContaMi/pull/160). La CI di push e di pull request e il packaging `workflow_dispatch` sono verdi su macOS e Windows. Il proprietario ha approvato la chiusura. Merge, tag e release seguono.

**Attività:** sostituire `electron` `^45.2.3` con `45.4.1` esatto e rigenerare il lockfile con npm. Non allineare altri pacchetti: `electron-builder` `26.18.0` non dichiara un peer che rifiuti questa versione e legge Electron installato al momento del pacchetto; l’override `@electron/get` `^5.1.0` copre già il requisito `^5.0.0` di Electron 45.4.1; `@electron/asar` e `@electron/universal` restano override di builder e audit, non l’ABI del runtime. L’app non ha moduli nativi propri; `@electron/rebuild` resta transitivo del builder e non richiede un bump. Verificare le note 45.3.0–45.4.1 e lasciare invariati CSP, IPC, `contextIsolation`, `sandbox`, `nodeIntegration` e la configurazione electron-builder (`asar`, macOS minimo 13.0).

**Note Electron:** da 45.2.3 a 45.4.1 non compaiono breaking change di API. Restano valide le rimozioni degli shim Node nel preload sandboxed di Electron 45, già coperte dalla regressione esistente. Il runtime passa da Node 24.22.2 / Chromium 156.0.8078.80 a Node 24.22.3 / Chromium 156.0.8078.100. La 45.3.1 smette di fidarsi degli intermedi RSA revocati di eMudhra. La 45.4.1 riporta: «Backported fixes from upstream ANGLE, Chromium, Dawn, FFmpeg, PDFium and V8» ([electron/electron#55907](https://github.com/electron/electron/pull/55907)). L’app non usa estensioni, webview, File System Access né DevTools nel pacchetto, e continua a bloccare la rete http(s)/ws(s).

**Criteri di accettazione:** lockfile con Electron 45.4.1 esatto e versione 1.27.5; nessun altro pacchetto spostato; `npm ci` riproducibile; audit completo zero; suite, build e documenti verdi. CSP, IPC e flag di sicurezza invariati. CI macOS/Windows della [PR #160](https://github.com/gloutchov/ContaMi/pull/160) e il packaging `workflow_dispatch` di `release.yml` sul branch sono verdi. La PR #153 resta aperta finché il proprietario non la chiude.

**Test richiesti:** `npm ci`, lint, typecheck, test, build, documenti, `audit:ci`, e2e Playwright se eseguibile in locale, e uno smoke di pacchetto sulla piattaforma disponibile. Nessun workbook privato.
**Documenti:** PLAN, README, manuali IT/EN, quick start, SECURITY_MODEL e manutenzione dipendenze. MAP invariata: nessun file aggiunto, rimosso o spostato. Regole AGENTS invariate.

**Esito locale — 2026-11-22, Node 24.15.0 / npm 11.12.1:** `npm ci` exit 0; lint, typecheck, 459 test passati e 1 saltato, build, 15 documenti e `audit:ci` exit 0 con zero finding e `no temporary exception`. Playwright `test:e2e` 11 passati. `electron-builder` 26.18.0 ha prodotto `linux-unpacked` con Electron 45.4.1; ispezione `app.asar` e smoke `--contami-smoke-test` sotto xvfb exit 0. Lo script di smoke pacchettizzato del repository resta limitato a macOS e Windows. Il branch è poi stato pubblicato nella [PR #160](https://github.com/gloutchov/ContaMi/pull/160): CI e packaging sono verdi. Non ci sono ancora merge, tag o release. La PR #153 e il suo branch non sono stati toccati.

**C47 — Electron 45.4.1, PR #153.** Pin Electron exactly at `45.4.1` instead of the bot’s `45.3.0`, without merging the Dependabot branch. Branch `milestone/47-electron-45-4-1` from main `270254f1`. Source `1.27.4`→`1.27.5` (`+0.0.1`), the same increment C46 used for an Electron runtime update with no new feature, and the HOME rule for a runtime dependency update. A GitHub release is due because Electron is the app runtime. Status **C**: the owner approved closure. The branch is published as [PR #160](https://github.com/gloutchov/ContaMi/pull/160); push and pull-request CI and the packaging dispatch are green on macOS and Windows. Tags `milestone/C47` and `v1.27.5` and the release do not exist yet. `electron-builder` 26.18.0, `@electron/get` `^5.1.0`, `@electron/asar` and `@electron/universal` stay: none must move for this pin, and the app has no native addon of its own. Electron 45.3.0–45.4.1 notes add no API break. The runtime moves from Node 24.22.2 / Chromium 156.0.8078.80 to Node 24.22.3 / Chromium 156.0.8078.100. 45.3.1 distrusts eMudhra’s revoked RSA intermediates. 45.4.1 reports: “Backported fixes from upstream ANGLE, Chromium, Dawn, FFmpeg, PDFium and V8” ([electron/electron#55907](https://github.com/electron/electron/pull/55907)). CSP, IPC, `contextIsolation`, `sandbox`, `nodeIntegration` and electron-builder settings stay as they are. Schema v16 is unchanged. #153 stays open. Local checks on 2026-11-22 passed: npm ci, lint, typecheck, 459 tests and 1 skipped, build, required docs, a clean audit, 11 Playwright e2e tests, and a Linux unpacked package inspection plus xvfb smoke. The repository packaged-smoke script remains macOS and Windows only. There is no merge, tag, or release yet.

**Chiusura 2026-11-22:** i tag annotati `milestone/C47` e `v1.27.5` e la release sono stati pubblicati sul commit `e3955ce0`. I paragrafi sopra restano la nota di chiusura prima della pubblicazione.

**Closure 2026-11-22:** annotated tags `milestone/C47` and `v1.27.5` and the GitHub release were published on commit `e3955ce0`. The paragraphs above stay the pre-publication closure note.

## Patch — configurazione Dependabot standard

**Obiettivo:** ripristinare `.github/dependabot.yml` con il modello unico npm e GitHub Actions, dopo la rimozione del 18/11/2026 (`7516bdb5`). Solo configurazione: versione `1.27.5` invariata, nessun tag e nessuna release.
**Branch:** `patch/dependabot-standard`, da main `e3955ce0673da33080d1087919166b906974f6a0`.
**Incremento:** nessuno. La regola sulle release non copre CI e configurazione.
**Release:** non dovuta.
**Stato:** completata. La [PR #161](https://github.com/gloutchov/ContaMi/pull/161) è unita in `main`. Nessun tag e nessuna release. Non è una milestone `M`: lo standard delle patch non richiede una voce `M` né il passaggio a `C`.

Il file usa `version: 2`, cadenza mensile alle 08:00 Europe/Rome, cooldown, gruppi `electron`, `runtime-minor-patch`, `dev-minor-patch` e `security`, e ignora le major di Electron. `directory: "/"` copre `package.json` e i workflow in `.github/workflows`. `vendor/temp` resta fuori da una voce propria.

**Patch — standard Dependabot configuration.** Restore `.github/dependabot.yml` with the shared npm and GitHub Actions model after the 18 November 2026 removal (`7516bdb5`). Configuration only: version `1.27.5` unchanged, no tag and no release. Branch `patch/dependabot-standard` from main `e3955ce0`. Status: completed. [PR #161](https://github.com/gloutchov/ContaMi/pull/161) is integrated into `main`. This is not an `M` milestone. The file uses version 2, a monthly 08:00 Europe/Rome schedule, cooldown, the `electron`, `runtime-minor-patch`, `dev-minor-patch` and `security` groups, and ignores Electron major updates. `directory: "/"` covers `package.json` and the workflows under `.github/workflows`. `vendor/temp` has no entry of its own.

## Patch — dipendenze #162, con minimatch nel pacchetto

**Obiettivo:** assorbire gli aggiornamenti del gruppo `dev-minor-patch` della [PR #162](https://github.com/gloutchov/ContaMi/pull/162) senza unire il branch del bot, e correggere il fallimento CI `Quality` su macOS e Windows.
**Branch:** `patch/1.27.5-dev-deps`, da main `8b8701632784792f5034286f36f0670ea92c6daa`.
**Non è solo sviluppo.** Le dieci dipendenze dirette sono di sviluppo. minimatch 11.0.8 e `@isaacs/nonrecursive-glob-match` 1.1.0 sono anche nell’albero di produzione `exceljs` → `archiver` → `readdir-glob` (e, sulla stessa copia, `archiver-utils` → `glob`) e finiscono nel pacchetto: electron-builder copia il grafo di produzione. Non sono su percorsi chiamati. `src/` non usa minimatch, glob né archiver; non esiste una cartella `electron/`, e il processo Electron in `src/main` nemmeno. ExcelJS usa archiver solo in `workbook-writer`, con `Archiver('zip')` e senza `.glob`. `archiver.glob()` non è invocato. Il codice incluso cambia; il comportamento dell’app no.
**Versione:** `1.27.5` invariata. Pubblicata come [PR #163](https://github.com/gloutchov/ContaMi/pull/163), approvata da Glauco il 23/11, in attesa della chiusura; nessuna release per scelta di Glauco (modifica senza effetti a runtime). Non è una milestone `M`.

`@electron/asar` 4.3.2 è l’ultima versione pubblicata su npm. La [nota di release](https://github.com/electron/asar/releases/tag/v4.3.2) elenca due bugfix: «release updated glob and minimatch dependencies» e «re-trigger release of updated glob and minimatch dependencies». Il [`package.json` del tag](https://github.com/electron/asar/blob/v4.3.2/package.json) dichiara `minimatch` `^11.0.1` e `glob` `^14.0.2`. La 4.3.1 dichiarava `minimatch` `^10.0.1`, riscritto dall’override `minimatch@9 || 10` e bloccato a 11.0.3. Il lockfile di #162 risolve l’unica copia a minimatch 11.0.8 e `@isaacs/nonrecursive-glob-match` 1.1.0. glob resta 14.0.3.

In locale, minimatch 11.0.3 con `optimizationLevel: 2` e `braceExpandMax: 64` tronca otto gruppi `**/..` a 64 pattern. 11.0.8 rifiuta lo stesso pattern con `RangeError: optimizationLevel 2: too many patterns from '**/..'`. Il [changelog 11.0.8](https://github.com/isaacs/minimatch/blob/v11.0.8/changelog.md) scrive: «At optimization level 2, throw a RangeError if splitting `**/..` portions would make more than `braceExpandMax` patterns, or add more than 1,000,000 path portions. Before, a short pattern could take minutes to compile.» Il [test upstream](https://github.com/isaacs/minimatch/blob/v11.0.8/test/preprocess-limits.ts) usa sei gruppi: con budget 64 il set ha lunghezza 64, con budget 63 lancia `RangeError`. Il probe del repository usava otto gruppi e asseriva `set.length === 64`, il risultato osservato su 11.0.3. Il controllo legittimo è il budget. Il probe ora segue quel test: sei gruppi, 64 pattern, `RangeError` a budget 63, e conserva i match del pattern piccolo (`set.length === 4`). Non si fissa minimatch a 11.0.3. La creazione ASAR del test, con ignore e unpack, non è il punto che falliva.

Le altre nove dipendenze dirette seguono #162: `@vitejs/plugin-react` 6.3.0, `@vitest/coverage-v8` 5.1.1, ESLint 10.15.0, `eslint-plugin-react-refresh` 0.5.8, jsdom 30.1.3, semver 7.8.6, typescript-eslint 8.72.2, Vite 8.3.8, Vitest 5.1.1. Electron resta `45.4.1` esatto. Schema v16, logica finanziaria, IPC e rete restano invariati. L’audit resta senza eccezioni, `schemaVersion` 1.

**Patch — dependencies #162, with minimatch in the package.** Absorb the `dev-minor-patch` updates from [PR #162](https://github.com/gloutchov/ContaMi/pull/162) without merging the bot branch, and fix the macOS and Windows `Quality` CI failure. Branch `patch/1.27.5-dev-deps` from main `8b87016`. **Not development-only.** The ten direct dependencies are development dependencies. minimatch 11.0.8 and `@isaacs/nonrecursive-glob-match` 1.1.0 are also in the production tree `exceljs` → `archiver` → `readdir-glob` (and, on the same copy, `archiver-utils` → `glob`) and end up in the package: electron-builder copies the production graph. They are not on called paths. `src/` does not use minimatch, glob, or archiver; there is no `electron/` directory, and the Electron process in `src/main` does not use them either. ExcelJS uses archiver only in `workbook-writer`, as `Archiver('zip')` and without `.glob`. `archiver.glob()` is never invoked. The included code changes; application behavior does not. **Version:** `1.27.5` unchanged. Published as [PR #163](https://github.com/gloutchov/ContaMi/pull/163), approved by Glauco on 23 November, waiting for closure; no release by Glauco's choice (a change with no runtime effect). This is not an `M` milestone.

`@electron/asar` 4.3.2 is the latest version published on npm. Its [release note](https://github.com/electron/asar/releases/tag/v4.3.2) lists two bug fixes: “release updated glob and minimatch dependencies” and “re-trigger release of updated glob and minimatch dependencies”. The [tag’s `package.json`](https://github.com/electron/asar/blob/v4.3.2/package.json) declares `minimatch` `^11.0.1` and `glob` `^14.0.2`. 4.3.1 declared `minimatch` `^10.0.1`, rewritten by the `minimatch@9 || 10` override and locked at 11.0.3. PR #162’s lockfile resolves the single copy to minimatch 11.0.8 and `@isaacs/nonrecursive-glob-match` 1.1.0. glob stays 14.0.3.

Locally, minimatch 11.0.3 with `optimizationLevel: 2` and `braceExpandMax: 64` truncates eight `**/..` groups to 64 patterns. 11.0.8 refuses the same pattern with `RangeError: optimizationLevel 2: too many patterns from '**/..'`. The [11.0.8 changelog](https://github.com/isaacs/minimatch/blob/v11.0.8/changelog.md) says: “At optimization level 2, throw a RangeError if splitting `**/..` portions would make more than `braceExpandMax` patterns, or add more than 1,000,000 path portions. Before, a short pattern could take minutes to compile.” The [upstream test](https://github.com/isaacs/minimatch/blob/v11.0.8/test/preprocess-limits.ts) uses six groups: with a budget of 64 the set length is 64, and with a budget of 63 it throws `RangeError`. This repository’s probe used eight groups and asserted `set.length === 64`, the result observed on 11.0.3. The legitimate check is the budget. The probe now follows that test: six groups, 64 patterns, a `RangeError` at budget 63, and it keeps the small-pattern matches (`set.length === 4`). minimatch is not pinned at 11.0.3. The ASAR create test, with ignore and unpack, was not the failing point.

The other nine direct dependencies follow #162: `@vitejs/plugin-react` 6.3.0, `@vitest/coverage-v8` 5.1.1, ESLint 10.15.0, `eslint-plugin-react-refresh` 0.5.8, jsdom 30.1.3, semver 7.8.6, typescript-eslint 8.72.2, Vite 8.3.8, and Vitest 5.1.1. Electron stays exactly `45.4.1`. Schema v16, finance logic, IPC, and network stay unchanged. The audit keeps no exception, `schemaVersion` 1.

**Esito locale — 2026-11-23, Node 24.15.0 / npm 11.12.1:** `npm ci` exit 0. lint, typecheck, 459 test passati e 1 saltato in 68 file, build, 15 documenti e `audit:ci` exit 0, con zero finding e `no temporary exception`. Il probe del budget è fra i test passati. Pubblicata come [PR #163](https://github.com/gloutchov/ContaMi/pull/163), approvata da Glauco il 23/11, in attesa della chiusura; nessuna release per scelta di Glauco (modifica senza effetti a runtime).

**Local result — 23 November 2026, Node 24.15.0 / npm 11.12.1:** `npm ci` exited 0. lint, typecheck, 459 passing tests and 1 skipped across 68 files, build, 15 required documents, and `audit:ci` exited 0, with zero findings and `no temporary exception`. The budget probe is among the passing tests. Published as [PR #163](https://github.com/gloutchov/ContaMi/pull/163), approved by Glauco on 23 November, waiting for closure; no release by Glauco's choice (a change with no runtime effect).

**Chiusura verificata / Verified closure — 2026-11-23:** la PR #163 è integrata in main `846cd86`; #162 è chiusa senza merge. Le note di preparazione sopra restano storiche. / PR #163 is integrated into main `846cd86`; #162 is closed without merging. The preparation notes above remain historical.

## Patch — typescript-eslint 8.73.0, PR #164

**Obiettivo:** assorbire la [PR #164](https://github.com/gloutchov/ContaMi/pull/164) su `patch/1.27.5-typescript-eslint-164`, da main `846cd86cd50c1deab3d3fae2ccdcaa412a02a643`, mantenendo la patch limitata al lint. `typescript-eslint` e i dieci pacchetti `@typescript-eslint/*` passano da 8.72.2 a 8.73.0. Il lockfile è rigenerato con npm: `ignore` resta 7.0.16, evitando il downgrade a 7.0.14 presente nel branch del bot. Il confronto completo delle voci del lockfile conferma che cambia soltanto il grafo di sviluppo.

**Versione e release:** `1.27.5` invariata; nessun tag né release per questa manutenzione di sviluppo. Electron resta 45.4.1 esatto, schema v16 e dipendenze di produzione invariati. Le [note upstream](https://github.com/typescript-eslint/typescript-eslint/releases/tag/v8.73.0) aggiungono regole e un backend sperimentale TypeScript nativo: il progetto conserva la configurazione ESLint esistente, senza abilitare `projectService.EXPERIMENTAL_backend` né installare il peer opzionale `@typescript/native`.

**Verifiche locali — 2026-11-24:** Windows, Node 24.18.1 / npm 12.2.1. Passati `npm ci`, baseline Node, lint, typecheck, suite completa (459 test superati e uno saltato in 68 file), build renderer/Electron, controllo dei 15 documenti e CSP. `npm run audit:ci` riporta zero finding in ogni severità e `no temporary exception`. L'unico test saltato è il merge Universal ASAR, riservato a macOS. La suite esistente verifica API ESLint, allowlist del parser TypeScript e limiti dei matcher con fixture sintetiche. Nessuna modifica a dominio, UI o persistenza, quindi nessun nuovo test applicativo. README, manuali e MAP restano invariati perché non cambiano funzioni, istruzioni utente o struttura dei file. Modello di sicurezza e inventario dipendenze aggiornati.

**Limiti e stato:** Playwright, avvio dell'app reale, packaging e prove native macOS non eseguiti per questa patch di solo lint. Nessun workbook o preferenza personale aperto. La CI macOS/Windows verde della PR originale riguarda `799ad4b`, non questo nuovo branch; servirà nuova CI dopo il push approvato. Pubblicazione, merge e rimozione del branch restano subordinati al controllo e all'approvazione del commit finale locale; la PR #164 resta aperta.

**English.** Absorb [PR #164](https://github.com/gloutchov/ContaMi/pull/164) on `patch/1.27.5-typescript-eslint-164`, based on main `846cd86`. Update typescript-eslint and its ten `@typescript-eslint/*` packages from 8.72.2 to 8.73.0. npm regenerates the lockfile while preserving ignore 7.0.16 instead of the bot's downgrade to 7.0.14. A complete lock-entry comparison confirms that only development dependencies change. Version 1.27.5, Electron 45.4.1, production dependencies and schema v16 stay unchanged; no tag or release. The experimental native parser backend is not enabled and its optional peer is not installed. Existing synthetic ESLint/parser/matcher regressions cover compatibility. On 24 November, Windows checks passed on Node 24.18.1 / npm 12.2.1: npm ci, Node baseline, lint, typecheck, 459 tests with one macOS-only Universal ASAR test skipped across 68 passing files, renderer/Electron build, 15 required documents, CSP and full audit with zero findings and no exception. Playwright, real-app startup, packaging and native macOS tests were not run for this lint-only patch. No personal workbook or settings were opened. User manuals, README and MAP need no change. The original PR's green cross-platform CI applies to `799ad4b`, not this branch; a new CI run is required after approved publication. Publication, merge and branch removal require personal review and approval of the final local commit; PR #164 stays open.

**Chiusura verificata / Verified closure — 2026-11-24:** la [PR #165](https://github.com/gloutchov/ContaMi/pull/165) ha integrato il commit approvato `dc3b219` nel merge `9c952d9`, con albero identico. [CI main](https://github.com/gloutchov/ContaMi/actions/runs/45375146652) verde su macOS/Windows; #164 chiusa come sostituita. Le note di preparazione sopra restano storiche. / PR #165 merged approved commit `dc3b219` as `9c952d9` with an identical tree. Main CI passed on macOS/Windows; #164 was closed as superseded. The preparation notes above remain historical.

## Patch 1.27.6 — Release cumulativa di manutenzione

**Richiesta e base — 2026-11-24:** Glauco ha richiesto la preparazione della release dopo gli aggiornamenti Dependabot. Branch `patch/1.27.6-dependency-release`, da main `9c952d9f03b766a0365583a58533fa03a550d34f`; ultima release `v1.27.5` su `e3955ce0`. È una patch, senza nuova milestone o tag di checkpoint.

**Perimetro:** promuovere a `1.27.6` manifest, lockfile e documentazione, raccogliendo gli aggiornamenti delle PR #163 e #165 e la configurazione Dependabot #161. Nessun nuovo aggiornamento delle dipendenze: il grafo bloccato deve restare identico al main di base. minimatch 11.0.8 e `@isaacs/nonrecursive-glob-match` 1.1.0 sono inclusi nel pacchetto attraverso ExcelJS/Archiver; i percorsi glob non sono chiamati dall'app. Vite 8.3.8, plugin React 6.3.0, ASAR 4.3.2, Vitest/coverage 5.1.1, ESLint 10.15.0 e typescript-eslint 8.73.0 sono già integrati. Electron resta 45.4.1; schema workbook v16, dominio, IPC e UI non cambiano. Nessun dato personale utilizzato.

**Verifiche locali riprese dopo il riavvio — 2026-11-24:** Windows, Node 24.18.1 / npm 12.2.1. `npm run preflight` passa: baseline Node, landing bilingue, lint, typecheck, 459 test superati e uno saltato in 68 file, build renderer/Electron e CSP di produzione. Il test saltato riguarda il merge Universal ASAR, eseguibile soltanto su macOS. Passano gli 11 test Playwright esistenti, inclusi IT/EN, chiaro/scuro, tastiera e larghezza 1080 px. Controllo dei 15 documenti e igiene Git superati. `npm run audit:ci` esegue l'audit completo con zero finding a ogni severità e nessuna eccezione. Il confronto strutturale completo di manifest e lockfile con `9c952d9` conferma che cambia solo la versione radice. Nessun nuovo test applicativo: dominio, UI e persistenza non cambiano.

**Pacchetti Windows locali:** installer e ZIP `1.27.6` già generati prima del riavvio sono recuperati e verificati, senza riutilizzare la 1.27.5. Ispezione ASAR, versione dei due eseguibili, assenza di dati sensibili, dipendenze effettivamente incluse (minimatch 11.0.8 e matcher 1.1.0), confronto di main/preload/HTML con la build corrente e CRC di tutti i 75 file dello ZIP superati; l'ASAR nello ZIP coincide con quello unpacked. Smoke con profilo temporaneo e collaudo nativo dell'app unpacked superati: percorso userData confermato, IPC di impostazioni/capacità/snapshot e renderer inizializzato in inglese/scuro senza errore. Lo smoke rapido termina con codice 0 ma registra tre `OPERATION_FAILED`; il successivo collaudo nativo senza uscita anticipata completa le stesse chiamate e la schermata principale senza errori. L'origine dei messaggi dello smoke rapido non è isolata; non vengono modificati IPC o controlli del mittente. Tutti i profili sono temporanei e sintetici; nessun workbook o preferenza personale aperto.

| Artifact locale, non pubblicato | SHA-256 |
|---|---|
| `Contami-1.27.6-win-x64.exe` | `a32fdf93d6d8a055076161f8ce0c7f90ded21227215db68bc9ef8cb9a1eb7440` |
| `Contami-1.27.6-win-x64.zip` | `efde75a725e37e7f3ddd832eaa666a4c4ec7d83e2c33d3b338dd84a197f37c46` |

**Preparazione locale — stato e limiti prima dell'approvazione:** preparazione verificata; il controllo del proprietario e i gate descritti qui sono stati poi completati nella chiusura verificata seguente. Il primo lint della ripresa rilevava quattro globali browser non dichiarati nel solo helper temporaneo del precedente collaudo: corretta la dichiarazione nell'helper ignorato da Git, senza cambiare la configurazione ESLint o i file applicativi. Il probe preliminare separato non era eseguibile perché il binario Electron di sviluppo non è installato; il controllo nativo usa e verifica direttamente l'eseguibile pacchettizzato. Installazione/disinstallazione reale, macOS nativo e nuova CI remota non eseguiti in questa preparazione; i relativi gate restano da svolgere sui runner effimeri dopo il push approvato. Build non firmate. Prima di push, merge, tag `v1.27.6` o release occorrono controllo personale e approvazione esplicita del commit congelato. CI macOS/Windows, packaging nativo, smoke installato e checksum dei pacchetti effettivamente destinati alla release devono essere verificati prima della pubblicazione. Nessuna pubblicazione in questa preparazione.

**English — local preparation before approval.** On 24 November, Glauco requested cumulative maintenance release 1.27.6, based on main `9c952d9f03b766a0365583a58533fa03a550d34f`, on `patch/1.27.6-dependency-release`. The distributed release remains v1.27.5 on `e3955ce0`; no new milestone or checkpoint tag. Only version and documentation change, collecting PRs #163/#165 and Dependabot configuration #161. Complete structural comparison confirms that manifest and lockfile differ from main only in their root versions. Electron 45.4.1, schema v16, domain, IPC and UI stay unchanged. After the reboot, Windows checks pass on Node 24.18.1/npm 12.2.1: full preflight, 459 tests with one macOS-only Universal ASAR test skipped across 68 passing files, all 11 existing Playwright tests (IT/EN, light/dark, keyboard, 1080 px), production CSP, 15 required documents and full audit with zero findings and no exception. No new application tests are needed. The recovered 1.27.6 Windows installer/ZIP pass version, ASAR/privacy/dependency inspection, build comparison and all 75 ZIP file CRC checks; ZIP and unpacked ASAR match. The table records their local SHA-256 checksums. Isolated-profile smoke exits successfully; native unpacked-app integration confirms userData isolation, settings/capabilities/snapshot IPC and an initialized English/dark renderer without errors. Rapid smoke logs three OPERATION_FAILED messages despite exit 0; the subsequent native run without early exit completes the same calls and UI without errors. The rapid-smoke messages' cause is not isolated; sender validation and IPC are unchanged. A temporary helper's missing browser-global declaration was fixed before successful preflight, without changing tracked application files or ESLint configuration. A preliminary standalone probe could not run because the development Electron binary is absent; native verification uses the packaged executable directly. No personal workbook/settings are opened. Real installation/removal, native macOS and new remote CI remain pending on ephemeral runners after approved push; builds are unsigned. Preparation is locally verified and awaits owner review of the final frozen commit. Personal review and explicit approval of that commit precede push, merge, tagging or publication; cross-platform CI, actual release packages, installed smoke and checksums must pass before release. Nothing is published here.

### Chiusura verificata / Verified closure — 2026-11-24

Glauco ha approvato il commit `2bbf16affc6499e2dc164312ec5d1f9d8553a74e` per push, merge, tag e release. La [PR #166](https://github.com/gloutchov/ContaMi/pull/166) è integrata nel merge `5f621d463b52bfc50305430578c1094829f02bd4`; l'albero `a1e7ab3f08d957172328615a56cc68ae005e40f0` coincide con quello approvato. Il tag annotato `v1.27.6`, oggetto `5487569578d9700d6189a6f5c50e96de4c7dc1c0`, punta al commit approvato. Release pubblicata il 24/11/2026 alle 15:06:19 UTC. Le note di preparazione sopra sono storiche. / Glauco approved the exact source commit for push, merge, tagging and release. PR #166 merged it with an identical tree; the annotated v1.27.6 tag points at that approved commit. Publication completed at 15:06:19 UTC on 24 November. Preparation notes above are historical.

Gate verdi su macOS e Windows / Successful macOS and Windows gates:

- [CI branch](https://github.com/gloutchov/ContaMi/actions/runs/45416677251), [CI PR](https://github.com/gloutchov/ContaMi/actions/runs/45416755303), [CI main](https://github.com/gloutchov/ContaMi/actions/runs/45419139230) e / and [CI tag](https://github.com/gloutchov/ContaMi/actions/runs/45419299126): suite completa, browser applicativi e landing, documenti, CSP e audit completo zero senza eccezioni / full suite, application and landing browser tests, documents, CSP and clean full audit without exceptions. Windows: 459 test e uno saltato riservato a macOS; macOS: 460 test superati / Windows: 459 passed, one macOS-only skip; macOS: 460 passed.
- [Packaging preliminare](https://github.com/gloutchov/ContaMi/actions/runs/45416759954) e / and [Release finale](https://github.com/gloutchov/ContaMi/actions/runs/45419299149): build e ispezione ASAR, installazione, avvio e rimozione su macOS ARM64 e Windows x64 / build, ASAR inspection, installation, startup and removal on macOS ARM64 and Windows x64. Il primo tentativo finale Windows è uscito da npm ci con codice 1 senza diagnostica; retry dei soli job falliti superato, senza modifiche al commit o ai gate / the first final Windows attempt exited npm ci with code 1 without diagnostics; failed-job retry passed on unchanged source and gates.

Scaricati i sei pacchetti preliminari e i sei effettivamente pubblicati. I checksum finali coincidono con [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.27.6/SHA256SUMS.txt) e i digest GitHub, incluso il manifesto. Passano CRC dei 627 file dei tre ZIP, controllo dei tre ASAR, assenza di dati sensibili, versione 1.27.6, dipendenze incluse, CSP e confronto main/preload/HTML con la build approvata normalizzando i soli terminatori di riga. Metadati macOS: versione 1.27.6, minimo 13.0. / Both preliminary and published packages were downloaded. Final SHA-256 values match the official manifest and GitHub digests, including the manifest itself. All 627 ZIP files pass CRC; all three ASAR archives pass privacy, version, dependency, CSP and approved-code comparison checks after line-ending normalization. macOS metadata declares version 1.27.6 and minimum 13.0.

| Artifact pubblicato / Published artifact | SHA-256 |
|---|---|
| `Contami-1.27.6-mac-arm64.dmg` | `ad5692d1f40e5d8fbd71e719874115a281d16aa5280848cabbf580cba0a0e116` |
| `Contami-1.27.6-mac-arm64.zip` | `4a23e49783bc76cda71dc2d8c8b385a3e59f7870f0b01b46b531d1417e22fe7d` |
| `Contami-1.27.6-mac-x64.dmg` | `83b7aa3d1556f68d7ea475bd2a9a6c411c5d58796606876c3aeef797aeae9cdf` |
| `Contami-1.27.6-mac-x64.zip` | `16e7df880e6418bfe5e37cc78d16abfafb3009f28c72c75d74ea256b995025f5` |
| `Contami-1.27.6-win-x64.exe` | `53ed08a1c880263a23aa4c7589bb11c52501dcd0a9276b481d0419b3482ff15e` |
| `Contami-1.27.6-win-x64.zip` | `3fe18fda6ed97c341c18640af5f7710e9bf12163a44d2de6311f1d1381895de5` |
| `SHA256SUMS.txt` | `a7b1aad7c7e3d05edb1b65a38e904d175469c8676716517687933fd39f49d862` |

Limiti confermati: build non firmate, avvio nativo Intel Mac non eseguito (controllo statico dei pacchetti). L'osservazione dello smoke rapido locale resta descritta nella preparazione; il collaudo nativo completo passa senza allentare IPC, CSP o sandbox. Nessun dato personale aperto. Versione 1.27.6 e schema v16 invariati; nessun nuovo checkpoint. / Remaining limits: unsigned builds and static Intel Mac verification without native launch. The local rapid-smoke observation remains documented in the preparation; full native integration passed with unchanged IPC, CSP and sandbox. No personal data opened. Version 1.27.6 and schema v16 are unchanged; no new checkpoint.

## Patch 1.27.7 — Dependabot #169–#171 e audit npm

Il branch `patch/1.27.7-dependabot-169-171` parte da `59353b2` e integra le tre PR in un solo lockfile. L'audit completo ha richiesto anche l'aggiornamento di `cross-spawn` e `tar`. Dopo il controllo del commit e la CI della PR, la PR #172 è stata integrata e le PR #169–#171 sono state chiuse. Prima del tag sono passate la CI di `main` e la verifica dei pacchetti preliminari. La versione **1.27.7** usa lo schema workbook v16. [Inventario ed esiti](documents/dependency-maintenance.md#patch-1277--dependabot-e-audit-npm).

The `patch/1.27.7-dependabot-169-171` branch starts from `59353b2` and combines the three PRs in one lockfile. The full audit also required updates to `cross-spawn` and `tar`. Commit review and macOS/Windows CI passed. PR #172 was merged and PRs #169–#171 were closed. Preliminary packages were verified before tagging. Version **1.27.7** uses workbook schema v16. [Inventory and results](documents/dependency-maintenance.md#patch-1277--dependabot-e-audit-npm).

## M48 — Visibilità degli investimenti e comparti chiusi / Closed investment and compartment visibility

- **Obiettivo.** Due caselle indipendenti permettono di nascondere e mostrare gli investimenti chiusi e i comparti chiusi. I chiusi sono visibili all’avvio e la scelta vale durante la sessione. Nella pensione il filtro vale anche per le righe nel dettaglio del fondo. Le schede degli investimenti chiusi sono scure, mentre schede e righe dei comparti chiusi hanno uno sfondo più scuro delle posizioni attive. I riepiloghi e i report continuano a usare i propri criteri.
- **Branch e checkpoint.** `milestone/48-closed-positions` da `main` al commit `9231fe9` e checkpoint previsto `milestone/C48`. Incremento `+0.1.0` per la release richiesta `v1.28.0`. La versione sorgente è `1.28.0`.
- **Accettazione e verifiche.** Due filtri indipendenti, riapertura di una posizione, rendimenti e riepiloghi coerenti, stati vuoti quando sono tutti chiusi. Manuali IT/EN, README, MAP e modello di sicurezza aggiornati. Superati installazione da lockfile, controllo delle dipendenze e della documentazione, preflight con 460 test unitari e di integrazione, audit completo a zero, 13 scenari browser dell’app e 7 della landing. I due nuovi scenari usano dati sintetici e coprono IT/EN, temi chiaro/scuro, tastiera e larghezza 1080 px.
- **Pacchetto locale Apple Silicon.** Verificati ispezione ASAR, installazione, avvio e rimozione in una directory temporanea, integrità di DMG e ZIP e calcolo SHA-256 dei pacchetti di collaudo.
- **Stato.** Il candidato di rilascio risolve le cinque voci di audit ricondotte a `semver` sul candidato iniziale `9220f01`. Il nuovo commit richiede la revisione del proprietario. Restano da verificare CI e packaging su GitHub per macOS e Windows. [Correzione delle dipendenze](documents/dependency-maintenance.md#m48--aggiornamento-semver--semver-update).

- **Goal.** Separate checkboxes control the visibility of closed investments and closed pension compartments. Closed positions are visible at launch, and the choice lasts for the session. The pension filter also applies to rows in fund details. Closed investment cards have a dark background, and closed compartment cards and rows have a darker background than active positions. Summaries and reports retain their existing criteria.
- **Branch and checkpoint.** Branch `milestone/48-closed-positions` from `main` at commit `9231fe9`, with planned checkpoint `milestone/C48`. The requested `v1.28.0` release increments the source version by `+0.1.0`.
- **Acceptance and verification.** Independent filters, reopening, consistent returns and summaries, and empty states when every position is closed. Updated both manuals, README, MAP, and the security model. Installation from the lockfile, dependency and documentation checks, preflight with 460 unit and integration tests, the full zero-finding audit, 13 app browser scenarios, and 7 landing scenarios passed. The two new scenarios use synthetic data and cover Italian and English, light and dark themes, keyboard use, and 1080 px width.
- **Local Apple Silicon package.** ASAR inspection, installation, launch, and removal in a temporary directory, DMG and ZIP integrity, and SHA-256 calculation all passed for the test packages.
- **Status.** The release candidate resolves the five audit entries linked to `semver` on initial candidate `9220f01`. The new commit requires owner review. GitHub CI and packaging checks for macOS and Windows are pending. [Dependency remediation](documents/dependency-maintenance.md#m48--aggiornamento-semver--semver-update).

## C49 — Chiusura annuale e rotazione backup sicure

**Base e perimetro.** Revisione del 25/12/2026, commit `3dbdadd36cdceff0d16058ad56588f69f4d88aeb`, coincidente con `main` remoto. Branch `milestone/49-secure-year-rollover`, checkpoint `milestone/C49`. Incremento patch da 1.28.0 a 1.28.1. Schema workbook v16.

- **CM-01.** `FinanceFileService.rollover` usa il salvataggio ordinario, che può prendere un file preesistente come revisione iniziale e sostituirlo. Verificare che entrambe le destinazioni siano libere e pubblicare i file verificati con un'operazione esclusiva, anche in caso di gara.
- **CM-02.** Lo stesso servizio aggiorna impostazioni e memoria prima di eseguire il mirror. Preparare e verificare workbook e mirror prima dell'attivazione. Conservare l'anno corrente se preparazione o attivazione falliscono; conservare eventuali nuove copie già pubblicate per il recupero.
- **CM-03.** `ExcelWorkbookRepository.createBackup` ruota per prefisso del nome. Dare a ogni workbook un proprio spazio di rotazione verificabile, con limite di 10 copie, preservando tutti i backup legacy.

**Accettazione e verifiche.** Usare directory temporanee e dati sintetici per il passaggio 2026→2027, con verifica SHA-256 degli originali e riconciliazione di saldi, totali e consuntivi M5. Coprire file esistenti, alias, sidecar, collisioni tardive, errori del mirror, delle impostazioni e del cleanup, nuovi tentativi e nomi di backup sovrapposti. Eseguire lint, typecheck, suite, build, controllo documenti e audit. Verificare il formato Excel e l'adapter macOS Numbers ove disponibili, registrando separatamente simulazioni e limiti Windows. Aggiornare README, manuali IT/EN, SECURITY_MODEL e MAP. Il checkpoint resta subordinato alla revisione e all'approvazione del proprietario.

**Esito locale.** Lint sul checkout isolato dei file di revisione, typecheck, 480 test Vitest, build renderer/Electron, CSP, controllo dei 15 documenti, baseline Node e validazione landing superati. Playwright ha superato 13 scenari app e 8 landing. A 1080 px sono stati verificati con IPC simulato collisione, errore di attivazione e nuovo tentativo in IT/scuro ed EN/chiaro. Le prove usano solo dati sintetici in directory temporanee.

- **File reali.** Rilettura `.xlsx` con ExcelJS e riapertura/conversione delle copie sintetiche in LibreOffice Calc su macOS. Verificati anno, transazioni, consuntivo 2026, saldo di chiusura/apertura di 640 € e SHA-256 invariato della sorgente. In Numbers Creator Studio 16.0 su macOS ARM64, il vero adapter ha creato e riaperto il mirror prima dell’attivazione. I saldi e il consuntivo sono stati riletti anche dal `.numbers` finale.
- **Errori simulati.** Collisioni iniziali e tardive, sidecar, alias, errore mirror, impostazioni, pulizia, filesystem senza hard link, origine cambiata esternamente e richieste sovrapposte sono coperti da test di integrazione. Verificata la rotazione per workbook con nomi sovrapposti e la conservazione byte per byte dei backup legacy.
- **Limiti e gate.** Microsoft Excel e Windows non erano disponibili per il collaudo locale. Verificato il requisito di creazione esclusiva su volume compatibile, tra cui NTFS. Una collisione tardiva o un errore prima dell’attivazione può lasciare copie nuove recuperabili o temporanei. Il primo candidato `5f3b285`, provato e approvato dal proprietario, e il commit base avevano lo stesso blocco audit. La preparazione di 1.28.1 aggiorna solo i rami transitivi coinvolti: `axios` 1.20.0→1.23.0 tramite `wait-on` e `parse5` 8.0.1→8.1.1 tramite `jsdom`. Il resolver aggiorna anche `entities` 8.1.0→9.0.0, richiesto da `parse5`, e rimuove `proxy-from-env`, uscito dal ramo di `axios`. L’audit completo dà zero vulnerabilità con la policy esistente. Sul nuovo lockfile passano `npm ci`, preflight, 480 test Vitest, 21 scenari Playwright e l’ispezione del bundle non firmato macOS ARM64. I file compilati del renderer e del main/preload coincidono con quelli del candidato provato.

**Rilascio verificato.** Il proprietario ha provato la chiusura annuale e approvato i commit `5f3b285` e `8c0e118`. I tag annotati `milestone/C49` e `v1.28.1` puntano al merge `368cc326e278079ef6cf09fe408c973b4261347c`. La CI della PR, di `main` e dei tag ha superato i gate macOS e Windows. Il job Windows di `main` è riuscito al secondo tentativo dopo un arresto all’avvio di Playwright. Il packaging preliminare e quello definitivo hanno superato ispezione ASAR e test di avvio e installazione sui runner macOS Apple Silicon e Windows x64. Intel Mac è stato verificato staticamente. I sei pacchetti non firmati corrispondono ai digest GitHub e al manifesto SHA-256. Verificati anche la struttura dei DMG, la CRC e l’architettura degli ZIP e i 335 file in ciascun archivio sorgente. Il branch milestone è stato rimosso dopo le verifiche. [PR #175](https://github.com/gloutchov/ContaMi/pull/175) · [CI main](https://github.com/gloutchov/ContaMi/actions/runs/51791942347) · [Packaging preliminare / Preliminary packaging](https://github.com/gloutchov/ContaMi/actions/runs/51791489053) · [Packaging finale / Final packaging](https://github.com/gloutchov/ContaMi/actions/runs/51792825584) · [Release v1.28.1](https://github.com/gloutchov/ContaMi/releases/tag/v1.28.1) · [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.28.1/SHA256SUMS.txt).

<a name="m49--safe-year-rollover-and-backup-rotation"></a>

### C49 — Safe year rollover and backup rotation

**Scope.** Address the 25 December 2026 review on `3dbdadd`: exclusive publication of new rollover files, Numbers verification before activation, and per-workbook rotation of the latest 10 new backups. Preserve legacy backups. Branch `milestone/49-secure-year-rollover`, checkpoint `milestone/C49`. Patch release from 1.28.0 to 1.28.1. Workbook schema v16.

**Acceptance and verification.** Use synthetic 2026→2027 data to reconcile balances, totals and M5 summaries and verify original file hashes. Cover existing targets, aliases, sidecar and late collisions, mirror, settings and cleanup failures, retries, and overlapping backup names. Run lint, type checking, tests, build, documentation checks and audit. Record spreadsheet and native-platform coverage separately. Update the bilingual user and security documentation and repository map. Await review and owner approval before checkpointing.

**Local results.** Lint on an isolated source checkout, type checking, 480 Vitest tests, the renderer and Electron build, CSP, all 15 required documents, the Node baseline and landing validation passed. Playwright passed 13 app and 8 landing scenarios. Mock IPC exercised collision, activation error and retry at 1080 px in Italian/dark and English/light. Every workbook was synthetic and stored in a temporary directory.

- **Real files.** ExcelJS and LibreOffice Calc on macOS verified the XLSX files, year, transactions and 2026 summary. Opening and closing balances reconciled at €640 and source SHA-256 was unchanged. The native adapter created and reopened the mirror before activation in Numbers Creator Studio 16.0 on macOS ARM64. The final Numbers file also showed the expected balances and annual summary.
- **Simulated failures.** Integration tests cover early and late collisions, sidecars and aliases, mirror, settings and cleanup failures, unsupported hard links, external source changes and concurrent requests. Backup tests verified rotation for overlapping workbook names and byte-for-byte preservation of legacy copies.
- **Limits and gates.** Microsoft Excel and Windows were unavailable for local testing. Exclusive creation depends on a compatible volume, including NTFS. A late collision or failure before activation can leave recoverable new copies or temporary files. The original candidate `5f3b285`, tested and approved by the owner, had the same audit findings as the baseline. The 1.28.1 preparation updates the affected transitive branches: `axios` 1.20.0→1.23.0 via `wait-on` and `parse5` 8.0.1→8.1.1 via `jsdom`. The resolver also updates `entities` 8.1.0→9.0.0 for `parse5` and removes `proxy-from-env` from the `axios` branch. The full audit reports zero vulnerabilities under the existing policy. The new lockfile passes `npm ci`, preflight, 480 Vitest tests, 21 Playwright scenarios, and inspection of the unsigned macOS ARM64 bundle. Compiled renderer, main and preload files match the tested candidate.

**Verified release.** The owner tested year rollover and approved commits `5f3b285` and `8c0e118`. Annotated tags `milestone/C49` and `v1.28.1` point to merge `368cc326e278079ef6cf09fe408c973b4261347c`. PR, main and tag CI passed the macOS and Windows gates. The Windows main job passed on its second attempt after Playwright stopped at startup. Preliminary and final packaging passed ASAR inspection and launch and installation smoke tests on Apple Silicon macOS and Windows x64 runners. Intel Mac coverage consisted of static inspection. All six unsigned packages match the GitHub digests and SHA-256 manifest. DMG structure, ZIP CRC and architecture, and all 335 files in both source archives were verified. The milestone branch was removed after verification. [PR #175](https://github.com/gloutchov/ContaMi/pull/175) · [CI main](https://github.com/gloutchov/ContaMi/actions/runs/51791942347) · [Packaging preliminare / Preliminary packaging](https://github.com/gloutchov/ContaMi/actions/runs/51791489053) · [Packaging finale / Final packaging](https://github.com/gloutchov/ContaMi/actions/runs/51792825584) · [Release v1.28.1](https://github.com/gloutchov/ContaMi/releases/tag/v1.28.1) · [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.28.1/SHA256SUMS.txt).

## Patch 1.28.1 — Permessi minimi Release / Release least privilege

- **Branch e base:** `patch/1.28.1-release-hardening`, da `dade4c0eea7c4bfe205fc1070f3074ead7d121ea`. Rilievo CI-01 della revisione del 25/12/2026. Nessuna modifica applicativa, dipendenza, versione o schema workbook; nessun nuovo tag o release.
- **Accettazione:** nessun permesso predefinito per il token Release; job package macOS/Windows con `contents: read`, checkout senza persistenza delle credenziali, job publish con `contents: write`. Tutti i cinque pin SHA upstream esistenti, i trigger, i gate audit/preflight/packaging/smoke, gli artifact e la generazione SHA-256 restano invariati.
- **Verifiche:** parsing YAML con rifiuto di chiavi duplicate, confronto strutturale con il workflow precedente normalizzando solo i permessi e la persistenza checkout, verifica sintassi Bash e riferimenti ufficiali dei cinque pin: superati. La CI ordinaria di branch/PR non collauda la pubblicazione; nessun rilascio o dispatch avviato. Packaging e pubblicazione reali da verificare al prossimo rilascio autorizzato. In revisione, merge subordinato all'approvazione del proprietario.

- **Branch and base:** `patch/1.28.1-release-hardening`, from `dade4c0eea7c4bfe205fc1070f3074ead7d121ea`. CI-01 finding from the 25 December 2026 review. No application, dependency, version or workbook schema change; no new tag or release.
- **Acceptance:** no default Release token permissions; macOS/Windows package jobs with `contents: read`, checkout without credential persistence, publish job with `contents: write`. All five existing upstream SHA pins, triggers, audit/preflight/packaging/smoke gates, artifacts and SHA-256 generation are unchanged.
- **Checks:** YAML parsing with duplicate-key rejection, structural comparison against the previous workflow normalizing only permissions and checkout persistence, Bash syntax and all five official upstream pin references passed. Ordinary branch/PR CI does not exercise publication; no release or dispatch was triggered. Actual packaging and publishing remain to be verified at the next authorized release. Pending review and owner approval before merge.


## C50 — Addebiti a cavallo d’anno / Year-boundary postings

**Richiesta (29/12/2026).** Spese di dicembre datate 15 gennaio dell’anno successivo. Rendere selezionabile sempre gennaio successivo (e mesi futuri con registrazioni), mostrare le righe con data effettiva senza confondere il saldo del vecchio anno, riportare nel successivo i singoli movimenti senza duplicazioni. Valgono tutte le date di addebito, non solo il metodo Carta; nessuna interpretazione di descrizioni o competenza.

**Perimetro e accettazione.** Branch `milestone/50-year-boundary-transactions`, candidata `1.29.0`, schema v16 invariato. Con Tutti i mesi i KPI restano dell’anno attivo; un riepilogo separato mostra i flussi futuri e il filtro del mese successivo mostra il solo netto senza saldo iniziale. Panoramica, consuntivi e saldi iniziali usano un limite 31/12; i Totali alla data odierna sono limitati anche a oggi. Il saldo dei rimborsi condivisi resta indipendente dal flusso di cassa. Rollover: conserva tutti i movimenti successivi (UUID, importi, date, note e registrazioni collegate), anche oltre gennaio, prima della rigenerazione delle ricorrenze; le pendenze dell’anno chiuso non vengono duplicate. Mantiene oggetti collegati non più attivi solo se necessari; un riferimento incoerente o conto fuori validità blocca senza attivazione o perdita. I consuntivi di immobili, investimenti e Automobile non assorbono movimenti dell’anno successivo. Nessuna riscrittura del vecchio workbook, inclusi eventuali valori Overview statici di una versione precedente; il riepilogo storico riportato nel nuovo workbook viene ricalcolato. Casi sintetici 2026→2027→2028, condivise, Automobile, investimenti, trasferimenti, rate, pianificazioni, conto aperto l’anno seguente, errore e verifica hash; test UI IT/EN, workbook Excel e mirror Numbers simulato. Conservare i gate M49 e le autorizzazioni per il commit esatto. Non leggere dati personali.

**Scope and acceptance.** Show next January (and any stored later posting months); list later-year rows separately from active-year KPIs. Posting dates determine cash accounting, never descriptions or due dates. Year rollover carries closing balances through December 31 and preserves every later-year transaction and original linked record once, before regenerating schedules. Keep shared reimbursements separate from cash balances. Preserve old workbook bytes; a stale cached Overview is not silently rewritten. Synthetic unit, UI and real XLSX integration coverage; Numbers adapter simulated on Linux, native Mac/Windows and browser/package CI still required before release. Obtain explicit owner approval of frozen candidate before any push, merge, or tag.


**Risultati locali, 29/12/2026.** Cloud Linux, Node 24.24.0, npm 11.21.3. Preflight verde (baseline Node, landing, lint, typecheck, 491 test Vitest superati e 1 saltato, build renderer/Electron e CSP), documenti obbligatori e igiene Git verdi. Ricollaudato sul test finale il caso asimmetrico 80/40: una sola posizione condivisa di gennaio, nessuna duplicazione del debito e nessun ritorno al 50/50. Integrazioni XLSX effettive in modalità Excel e Numbers con mirror simulato verificano hash del sorgente, apertura/rilettura del nuovo file, saldo e Overview, incluse celle Overview obsoleta dell’archivio precedente. Fixture autonoma sintetica, saldo iniziale €1.000, spesa 31/12 €100, addebito 15/01 €120: chiusura/apertura €900, saldo al 14/01 €900 e dal 15/01 €780; UUID e quota 80/40 conservati. Il gate audit iniziale sul grafo originale ha rilevato GHSA-9pfw-68pj-348w e sei finding propagati (bassi). Aggiornato esclusivamente il nodo di sviluppo `tar` 8.1.1→8.2.3 con override invariato; `npm ci`, audit completo zero e preflight passano. Nessuna eccezione. Nuovo test Playwright per inserire e filtrare gennaio, controlli IT/EN e chiaro/scuro a 1080px; scoperta dei test disponibile, esecuzione browser locale bloccata dal download Chromium non accessibile. Mac offline; nessuna verifica nativa reale Numbers, macOS, Windows, pacchetti o Excel nativo. Il candidato non è una release: occorre approvazione del commit, CI e artifact verificate.

**Local results.** Linux cloud, Node 24.24.0/npm 11.21.3. Full preflight, 491 Vitest passed/1 skipped, documentation and source hygiene checks, actual XLSX round trip and source hash, simulated Numbers mirror, asymmetric shared split and 2026→2027→2028 coverage passed. Targeted development-only tar lock update (8.1.1→8.2.3) restored the full zero-finding audit without exceptions. January-debit Playwright scenario added; browser binary download blocked locally, native platform/package CI remains mandatory. No personal data accessed, no remote publication.

**Rivalidazione 30/12/2026 / Revalidation.** La prima PR #177 ha superato i gate funzionali macOS/Windows (inclusi E2E e landing), ma non l'audit completo: [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr), pubblicata il 30/12 alle 00:40 UTC, riguarda minimatch 11.0.0–11.0.24. Il nuovo candidato, basato sul commit approvato `efe7c1b`, aggiorna soltanto il lockfile di minimatch 11.0.10→11.0.31 e della sua dipendenza @isaacs/nonrecursive-glob-match 1.1.0→1.1.14, senza modifiche applicative o eccezioni. Installazione, audit completo zero e preflight ripetuti su macOS con Node 24.18.1; CI del nuovo commit ancora da eseguire dopo approvazione. / Previous platform functional checks passed; the new advisory blocked release. This lockfile-only dependency refresh preserves the application and full audit gate. Reapproval required before publication.

**Chiusura approvata / Approved closure (30/12/2026).** Il proprietario ha approvato il candidato `c4ae11dfbdb65821690d4f435983dccdf1415cd3` per sostituzione della PR #177, commit, merge, tag e release 1.29.0. Questa sola modifica del piano registra C50; i risultati del nuovo preflight macOS (492 test su 492, 71 file) e audit zero restano invariati. CI macOS/Windows, E2E, audit, packaging e verifica SHA-256 sono gate obbligatori prima della release. Nessun collaudo finanziario reale. / Owner approved the refreshed frozen candidate; remote checks and packaging remain publication gates.

## C51 — Riscaldamento condominiale della residenza / Residence condominium heating

**Obiettivo.** Registrare nel dettaglio della Residenza il costo informativo del riscaldamento di un intero anno dal consuntivo del condominio, con riparto facoltativo tra quota volontaria e involontaria.

- **Branch e versione.** `milestone/51-residence-heating-readings` da `c6e471b`. Versione `1.30.0` (+0.1.0), schema workbook v18, checkpoint `milestone/C51`. Release pubblicata e verificata.
- **Accettazione.** La modale **Lettura Riscaldamento** segue l’ordine dei campi di Lettura Acqua per immobile, tipo di rilevazione, inizio e fine periodo e data lettura. Segue il costo complessivo, con riparto facoltativo nell’ordine quota involontaria e volontaria. La somma delle quote deve coincidere con il totale al centesimo. Ogni periodo ricade in un anno solare e i periodi dello stesso immobile non si sovrappongono. Lo storico mostra le date, il grafico aggrega per anno e il report mostra gli importi per periodo. La registrazione è informativa. La migrazione della prima anteprima v17 conserva importi e anno di competenza senza inventare data e tipo di rilevazione.
- **Verifiche e documentazione.** Test di dominio, persistenza XLSX e report, Playwright a 1080 px in IT/EN e chiaro/scuro, preflight, documenti obbligatori e audit completo. README, manuali, MAP, AGENTS e modello di sicurezza descrivono flusso e schema. Revisione personale del candidato, CI macOS/Windows, pacchetti e checksum precedono la pubblicazione.

**Goal.** Record annual condominium heating costs on a residence, with the optional voluntary and involuntary shares from the annual statement.

- **Branch and version.** Local `milestone/51-residence-heating-readings` from `c6e471b`. Release `1.30.0` (+0.1.0), workbook schema v18, checkpoint `milestone/C51`. Release published and verified.
- **Acceptance.** **Heating reading** follows Water reading for property, measurement type, period start, period end and reading date. Total cost and the optional involuntary and voluntary shares follow. The shares must add up to the total to the cent. Periods stay within one calendar year and cannot overlap for the same residence. The history shows the dates, the chart groups totals by year and the report shows costs by period. v17 preview migration preserves costs and the reference year and leaves the date and type absent.
- **Checks and documentation.** Domain, XLSX and report tests, Playwright at 1080 px in both languages and themes, preflight, required documents and full audit. README, manuals, MAP, AGENTS and the security model cover the flow and schema. Owner review, macOS/Windows CI, packages and checksums are required before publication.

**Verifiche della prima anteprima v17 del 30/12/2026.** Su macOS ARM64 con Node.js 24.18.1 sono passati la baseline Node, il controllo statico della landing, il lint con la directory degli artifact preesistenti `output/` esclusa, il typecheck, 496 test Vitest in 72 file, la build renderer/Electron, i controlli CSP e documentazione, 14 E2E dell’app e 8 E2E della landing. L’audit completo riporta zero vulnerabilità. La prova mirata Playwright a 1080 px ha verificato inserimento per l’anno precedente, riparto errato di un centesimo, anno duplicato, modifica, eliminazione con conferma, esclusione delle locazioni, IT/scuro ed EN/chiaro. I test sintetici coprono migrazione v16 → v17, backup dell’originale, riapertura XLSX, rollover e totali finanziari. Da verificare per la release CI macOS/Windows, pacchetti e checksum. Nessuna prova interattiva in Numbers o Excel nativi.

**First v17 preview checks on 30 December 2026.** macOS ARM64 and Node.js 24.18.1. Node baseline, static landing checks, lint excluding the existing `output/` artifacts directory, typecheck, 496 Vitest tests across 72 files, renderer/Electron build, CSP and documentation checks, 14 app E2E and 8 landing E2E scenarios passed. The full audit found zero vulnerabilities. The 1080 px Playwright check covered entry for a past year, a one-cent split mismatch, duplicate year, editing, confirmed deletion and rental exclusion in Italian dark and English light. Synthetic tests cover v16 → v17 migration, backup of the original, XLSX reopening, rollover and financial totals. macOS/Windows CI, packages and checksums remain release gates. Native interactive Numbers and Excel were not tested.

**Revisione della modale del 30/12/2026.** Il proprietario ha richiesto la stessa struttura di Lettura Acqua, con selezione dell’immobile, tipo e data della rilevazione, inizio e fine periodo e riparto nell’ordine involontaria, volontaria. La candidata locale 1.30.0 usa lo schema v18. Su macOS ARM64 sono passati il lint con `output/` esclusa, 497 test Vitest, typecheck, build renderer/Electron, controlli CSP e documentazione, 14 E2E dell’app e audit completo con zero vulnerabilità. La prova mirata Playwright a 1080 px in IT/scuro ed EN/chiaro ha verificato ordine dei campi, scelta e cambio residenza, salvataggio e modifica di data e tipo, validazione al centesimo, sovrapposizioni e somma di periodi distinti. Nell’app Electron è stata aperta l’anteprima su una copia del workbook sintetico v17 e sono stati verificati la migrazione v18, gli importi storici e tutti i campi della nuova modale. CI remota, pacchetti e verifiche in Excel e Numbers nativi restano da eseguire.

**Form revision on 30 December 2026.** The owner requested the Water reading layout with property, measurement type, reading date, period boundaries, and the involuntary share before the voluntary share. The local 1.30.0 candidate uses schema v18. macOS ARM64 checks passed for lint excluding `output/`, 497 Vitest tests, typecheck, renderer/Electron build, CSP and documentation, 14 app E2E scenarios and the full zero-finding audit. The 1080 px Playwright check covered both languages and themes, field order, changing the residence, saving and reopening date and measurement type, cent-level validation, overlap and annual aggregation. The native Electron preview opened a copy of the synthetic v17 workbook. The v18 migration, existing amounts and all form fields were verified. Remote CI, packages and native Excel and Numbers checks remain open.

**Chiusura C51, 30/12/2026.** Il proprietario ha approvato `acea3fe0b8652cccd984119cfb6403eda0ccd0c9` e confermato la pubblicazione nel repository pubblico. Il merge `2449cf0497ccdc1bd9754237e334d1b23946f3b3` e i tag annotati `milestone/C51` e `v1.30.0` identificano lo stesso albero approvato. Le CI di branch, PR, main e tag sono passate su macOS e Windows. Il job Windows del checkpoint, fermo a npm ci al primo tentativo, è passato al secondo. Il packaging di prova e quello finale hanno superato le ispezioni e i test di avvio e installazione. I sei pacchetti non firmati riscaricati corrispondono al manifesto SHA-256 e ai digest GitHub. I due archivi sorgenti corrispondono al commit del tag per tutti i 345 file. Il collaudo nelle applicazioni Excel e Numbers native resta fuori da questa verifica.

**C51 closeout, 30 December 2026.** The owner approved `acea3fe0b8652cccd984119cfb6403eda0ccd0c9` and confirmed publication in the public repository. Merge `2449cf0497ccdc1bd9754237e334d1b23946f3b3` and the annotated `milestone/C51` and `v1.30.0` tags identify the approved tree. Branch, PR, main and tag CI passed on macOS and Windows. The checkpoint Windows job passed on its second attempt after npm ci stopped during the first run. Preliminary and final packaging passed inspection, launch and installation tests. All six downloaded unsigned packages match the SHA-256 manifest and GitHub digests. Both source archives match all 345 files on the tagged commit. Interactive Excel and Numbers checks remain outside this verification.

[PR #179](https://github.com/gloutchov/ContaMi/pull/179) · [CI main](https://github.com/gloutchov/ContaMi/actions/runs/52814422425) · [CI v1.30.0](https://github.com/gloutchov/ContaMi/actions/runs/52815778685) · [CI C51](https://github.com/gloutchov/ContaMi/actions/runs/52815778963) · [Packaging di prova / Preliminary packaging](https://github.com/gloutchov/ContaMi/actions/runs/52814458465) · [Packaging e pubblicazione / Packaging and publishing](https://github.com/gloutchov/ContaMi/actions/runs/52815778700) · [Release v1.30.0](https://github.com/gloutchov/ContaMi/releases/tag/v1.30.0) · [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.30.0/SHA256SUMS.txt).


## C52 — Colori coerenti dei grafici compatti / Consistent compact chart colours

Richiesta del 30/12/2026: usare il confronto visivo già presente nel riscaldamento e nel costo/km anche negli altri grafici compatti delle utenze e dei consumi di tutte le residenze e nelle barre delle spese per categoria in Panoramica. Branch `milestone/52-comparative-history-colours`, base `515c1ed`. Versione candidata `1.30.1` (+0.0.1), checkpoint previsto `milestone/C52`, schema workbook v18 invariato. Barre rettangolari, proporzionali, minimo verde, intermedi arancione, massimo rosso, parità rispettate; nessuna altezza inventata per lo zero. Mantieni vuoto lo storico aggregato senza valori positivi, ma mostra gli zeri espliciti del riscaldamento e del confronto dei mezzi. Serie multiple entrate/uscite, rendimenti e patrimonio conservano la propria semantica. Verifica lettura dei consuntivi storici v18 con date/tipo assenti, quote facoltative e passaggio d’anno, esclusivamente con dati sintetici. Nessuna modifica allo schema o ai saldi. Manuali IT/EN e MAP allineati; rilascio soggetto alla revisione e all’approvazione del proprietario.

Apply the existing relative magnitude colours to all compact single-series annual costs and consumption, Overview spending-by-category bars and vehicle cost/km comparisons. Retain the distinct meanings of multi-series cashflow, return and asset charts. Test equal values, zero and empty series, proportional geometry, strict CSP, historical XLSX read and rollover using synthetic data. No financial or schema changes; await review/approval before release.

**Verifica locale 30/12/2026.** macOS Apple Silicon, Node 24.18.1: lint, typecheck, 500 test Vitest in 72 file, build renderer/Electron, CSP, 15 documenti obbligatori e audit completo zero. Due scenari Playwright con Chromium già installato (revisione 1254, quella predefinita 1255 non disponibile), IT/scuro ed EN/chiaro a 1080 px: categorie Panoramica, costi e consumi della residenza, inserimento tre annualità di riscaldamento sintetiche, appartamento in affitto con grafico a più serie invariato, confronto costo/km. Screenshot sintetici verificati. Prova separata: aggiunta di nove record annuali in una copia XLSX dimostrativa tramite celle inline e date Excel a mezzogiorno, nello stesso formato dell'importazione; schema v18 e rilettura ExcelJS, saldi invariati, 10 punti annuali e rollover con rilettura superati. Non è stato collaudato il workbook reale nell'app. I record storici senza data/tipo sono validi in lettura; in modifica la modale attuale richiede entrambi, limite preesistente non modificato da M52. Nessun aggiornamento dello schema, installazione, push o release.

**Local evidence.** All 500 Vitest checks, lint, typecheck, build, strict CSP, documentation and full audit passed. Both isolated browser scenarios passed on the already installed local Chromium revision 1254. The synthetic direct import with inline ID cells and Excel dates also loaded and rolled forward without changes to financial totals. Native real-workbook UI and Windows packaging not tested; no publishing before owner approval.

**Chiusura approvata / Approved closure (30/12/2026).** Il proprietario ha approvato il candidato `d6ab88afa946cf6f0ae264e2123da109264ba9f6` e richiesto commit, merge, tag, push, release e rimozione del branch. Questa sola modifica del piano registra C52: le verifiche di codice e il numero di versione restano quelli del candidato. Prima della release sono obbligatori CI macOS/Windows, packaging e verifica SHA-256. / Owner approved the frozen candidate and requested closure, publication and branch removal. This PLAN-only closure does not alter approved code or version; remote CI, packaging and SHA-256 remain mandatory gates.

## C53 — CI riproducibile e sicurezza dipendenze / Reproducible CI and dependency security

**Stato:** candidato in revisione, branch `milestone/53-ci-calendar-security` da `cbb6a0c` (C52, versione 1.30.1); schema v18 invariato. Avvio autorizzato 01/01/2027. Nessun merge, tag o release prima dell'approvazione del commit finale e dei gate di piattaforma.

**Scopo e accettazione:** CM-04: i log GitHub delle PR #182–187 riportano E2E falliti su macOS/Windows il 01/01, con dati demo dipendenti dal giorno e asserzione 2025 fissa. Il clock di Playwright precede la navigazione (30/12/2026, ore 12 UTC; fuso Europe/Rome) per tutti gli E2E app ordinari; le aspettative relative all'anno derivano dal browser, non dal runner. I timer reali restano attivi. Il test di gennaio successivo è esplicito sia il 31/12/2026 sia l'01/01/2027. Nessuna modifica alla data effettiva usata dal prodotto, ai conti, al workbook o alle asserzioni di saldo/perdita. CM-05/DEP-03: audit completo zero senza eccezioni; aggiornamento mirato glob 14.0.7→15.0.14, js-yaml 4.3.2→4.3.3, path-scurry 3.0.0→4.1.8 e rimozione dipendenze non più utilizzate. La PR #181 è chiusa senza merge, #184 aggiorna solo js-yaml. La 14.0.9 non è più sufficiente per tutti gli advisory. Verificare consumer effettivi ExcelJS/Archiver, ASAR, packaging e build; non aggiornare altre dipendenze o bypassare il gate. [Dettagli](documents/dependency-maintenance.md#1-gennaio-2027--ci-e-sicurezza-dipendenze--ci-and-dependency-security).

**Goal and acceptance:** pin only browser demo clock, use a browser-derived year for assertions, exercise December 31 and January 1 independently; keep production clocks and financial logic unchanged. Target the resolved glob and js-yaml security updates without unrelated dependency changes, verify the existing compatibility suite and full audit, then native macOS/Windows CI and packaging. No user's archive opened. Exact candidate, results and platform limits follow below.

**Risultati locali definitivi 01/01/2027:** Linux isolato, Node 24.24.0, npm 11.21.3; `npm ci --ignore-scripts` sul lock esatto, baseline Node, lint, typecheck, 499 Vitest passati e 1 saltato (72 file), build renderer/Electron, documenti obbligatori, validazione landing e CSP passati. Audit completo 0, nessuna eccezione. Test compatibilità glob/ASAR: adattati alle API documentate di glob 15 (iteratore + stream Node, cwd esplicito); le asserzioni di cancellazione, esclusione file privati e contenuto restano inalterate. Tutti i 17 E2E app e 8 landing passati su Chromium 158 (binario QA separato, non dipendenza dell'app; Playwright Chromium 1255 non scaricabile nell'ambiente cloud), incluso entrambi i giorni di confine e IT/EN, chiaro/scuro. Nessun workbook reale. Non eseguiti packaging/installazione nativi macOS/Windows né Numbers/Excel nativi sul cloud; CI e verifiche artifact restano obbligatorie prima della distribuzione. Candidato congelato per approvazione; versione 1.30.1 invariata, eventuale nuova versione deliberata in chiusura.

**Final local checks:** isolated Linux, 499 Vitest passed/1 skipped, 17 app E2E and 8 landing E2E passed with separate Chromium 158, static checks/build and full audit zero. Revalidated consumer compatibility without weakening the assertions. Native macOS/Windows packaging, installation and physical tests not performed. No archive or real data touched. Candidate frozen for approval, current version unchanged.

**Preparazione della chiusura M53, 01/01/2027.** Il proprietario ha autorizzato la chiusura e la release 1.30.2 dopo la riuscita della [CI della PR #188](https://github.com/gloutchov/ContaMi/actions/runs/53159511704) su macOS e Windows, con 17 E2E app e 8 landing per piattaforma e audit completo zero. Candidato approvato `009eec3097c8f51edb309cc5c942b9daabd90841`. Aggiornati esclusivamente versione e documentazione di chiusura; codice e dipendenze restano quelli verificati. La release resta candidata fino alla verifica della CI del commit finale, del packaging nativo, delle ispezioni, dei test di avvio e installazione e dei checksum. Nessun workbook reale utilizzato. / Closure and patch release authorized after successful Mac and Windows CI. Only release metadata and documentation change relative to the tested candidate; final CI, native package inspection, launch and installation tests, and checksums remain required.

**Chiusura approvata / Approved closure (01/01/2027).** Il proprietario ha confermato il commit finale `dff195c2e1131ac6e7f0b162ab3925d7310efc5a` e autorizzato la pubblicazione. Questa modifica della sola voce del piano registra C53; non cambia codice, versione o dipendenze. CI e packaging nativi e checksum sono ancora gate obbligatori. / Owner approved the frozen candidate and authorized publication. This PLAN-only closure does not alter code, version or dependencies; remote CI, native package checks and checksums remain mandatory.

**Esito C53 / C53 outcome:** merge `5c4f37bb7f54c0bfd71d09868ea8d9d59d57d4c6`, CI main e tag verde su macOS/Windows; [packaging preliminare](https://github.com/gloutchov/ContaMi/actions/runs/53167109660), [release](https://github.com/gloutchov/ContaMi/releases/tag/v1.30.2) e sette allegati con SHA-256 e digest GitHub verificati. Branch rimosso dopo approvazione. / Released and verified, branch removed after approval.

## C54 — Manutenzione PR Dependabot / Dependabot maintenance

Richiesta 01/01/2027: risolvere le sei PR residue dopo C53, senza aggiornamenti indiscriminati. #184 chiusa senza merge perché js-yaml 4.3.3 già presente su main. #182, #183, #185 e #186 applicate sul nuovo main, controllando un unico lock. #187 (major jsdom 31, dev-only) verificata separatamente prima di combinare; conflitto del lock risolto con npm, non ripristinando il vecchio lock. Conservare glob 15.0.14 e js-yaml 4.3.3, SHA e permessi minimi delle Actions, schema 18 e test a data controllata. Versione candidata 1.30.3, nessuna modifica applicativa. Non chiudere le altre PR prima di equivalente integrazione verificata. / Resolve six residual PRs on the C53 base. #184 already superseded; combine minor/patch versions, separately validate jsdom 31 and validate the resulting combined lockfile; preserve security fixes, tests, schema and privileges. No app logic change. Final native CI and packaging gates before publication.

**Verifica locale 01/01/2027:** macOS Apple Silicon, Node 24.18.1, npm 11.16.0. Gruppo minor/patch: installazione pulita, audit zero, 500 Vitest in 72 file, preflight, 17 E2E app e 8 landing. Jsdom 31 isolato: installazione pulita, compatibilità engine, audit zero e 500 Vitest/72 file, preflight. Candidato combinato 1.30.3: nuova installazione pulita, audit completo zero senza eccezioni, lint, typecheck, 500 Vitest/72 file, build Electron/renderer, CSP, 15 documenti, 17 E2E app (incluse entrambe le date di confine e IT/EN chiaro/scuro) e 8 E2E landing su Chromium 161 ufficiale Playwright 1.66.1, tutti superati. SHA upstream di setup-node e action-gh-release verificati; invariati permessi e pin delle altre Actions. npm segnala fsevents 2.3.3 con install script non autorizzato: nessun allargamento allowScripts. Nessun dato reale. CI macOS/Windows, packaging e checksum finali da verificare prima della release. / Separate and combined local suites passed, zero full audit findings; unchanged workbook schema and application code. Real workbooks, native Excel/Numbers and final native packages not exercised; remote gates required.

**Chiusura approvata / Approved closure (01/01/2027).** Il proprietario ha confermato il candidato `f07ead65eb589c4d8650edbc6c79ed757eb79642` e autorizzato PR, merge, tag, release e chiusura delle cinque PR sostituite. Questa è una modifica della sola voce del piano, senza variazioni di codice, versione o dipendenze; CI e packaging rimangono gate obbligatori. / Owner approved the frozen candidate and authorized the replacement PR, merge, tags, release and closure of the five superseded PRs. This PLAN-only closure does not alter code, version or dependencies; remote gates remain mandatory.

**Esito C54 / C54 outcome (01/01/2027):** [PR #189](https://github.com/gloutchov/ContaMi/pull/189) integrata in `32875282a4d14aafd014dfecd7f6f42fbfc5b7d7`, CI macOS/Windows e packaging superati, [release v1.30.3](https://github.com/gloutchov/ContaMi/releases/tag/v1.30.3) pubblicata e sette allegati verificati. / Merged, native CI and packaging passed; release and seven assets verified.

## C55 — Continuità degli storici al cambio d’anno e grafici locazioni / Year rollover history continuity and rental charts

**Stato:** pianificata il 01/01/2027, sviluppo autorizzato il 02/01/2027 a seguito del collaudo del passaggio 2026 → 2027. Implementazione su `milestone/55-rollover-history-continuity` dal main aggiornato. Base pubblicata 1.30.3, schema v18. Eventuali modifiche di schema motivate e retrocompatibili; versione 1.31.0 proposta, release da approvare in chiusura.

**Riscontri nel codice e criteri di accettazione:**

1. **Locazioni — coerenza visiva.** `src/renderer/components/PropertyDetail.tsx` usa `HistoryChart` a due serie per «Andamento entrate e uscite», mentre le residenze usano `TrendBars` (C52). Uniformare geometria, spaziatura, etichette, valori, griglia e scorrimento/leggibilità con lo stile compatto di C52. Applicare una graduazione coerente verde/arancio/rosso dove esprime convenienza, distinguendo inequivocabilmente entrate e uscite con legenda, etichette e segnali non affidati soltanto al colore; un’entrata maggiore non è una spesa peggiore. Conservare granularità temporale, importi, segno, scala comune e semantica dei dati, inclusi anni/periodi con zero e dati mancanti. Nessun cambiamento contabile.
2. **Automobile — confronto storico costo d’uso/km.** `src/domain/rollover.ts` filtra i veicoli inattivi (salvo riferimenti futuri), pur conservando `vehicleAnnualSummaries`; `src/renderer/utils/vehicleHistory.ts` calcola il confronto soltanto da `data.vehicles`. Preservare l’identità e i metadati indispensabili dei veicoli dismessi per mostrare anche le auto precedenti nel confronto, senza riattivarle o rigenerare rate/ricorrenze. Conservare UUID, storia annuale, distanza e regole esistenti di costo d’uso vs acquisto/finanziamento; non inventare valori se metadati o chilometri mancano. Verificare due cambi d’anno consecutivi, omonimi e più veicoli, arrotondamenti e zero km, esclusione dei movimenti pianificati e riconciliazione con i consuntivi. Nessun nuovo movimento finanziario.
3. **Investimenti — continuità delle posizioni aperte.** `rollover.ts` conserva consuntivi annuali, la valutazione/saldo quote iniziali e rettifiche, ma non le date e i movimenti dettagliati precedenti. `src/domain/investments.ts` usa gli aggregati annuali come eventi di fine anno: `tests/unit/rollover.test.ts` documenta oggi 1.000 di primo versamento + 200 di successivi → 1.200 di capitale iniziale e 0 di successivi dopo rollover. Correggere tale aspettativa errata. Per ogni posizione aperta mantenere storia effettiva dei versamenti, liquidazioni parziali, valutazioni e quote disponibili, date e identità originali; distinguere capitale iniziale (primo versamento effettivo), versamenti successivi, liquidazioni, capitale residuo, controvalore e rendimenti. Conservare correzioni, gruppi/comparti e regole pensionistiche senza duplicazioni o mischiare valute. Posizioni chiuse non devono riapparire come attive; mantenere l’attuale esclusione delle posizioni chiuse salvo i riferimenti futuri indispensabili. Preferire dati storici separati dai movimenti contabili correnti, consultabili anche nelle viste di dettaglio e nei report: nessuna transazione passata riaddebitata, nessun consuntivo o quantità sommato due volte, nessuna finta valutazione alla data di apertura del nuovo anno. Adeguare `investmentMovementEvents`, `investmentValueTimeline`, quote e rendimenti (copertura e metodo) distinguendo dettagli verificati, soli aggregati e dati mancanti. Se manca il dettaglio originario, non ricostruire date, primo versamento o quote arbitrariamente; indicare chiaramente storico parziale e il dato non determinabile.
4. **Ripetizione del passaggio d’anno, decisione del 02/01/2027.** Il proprietario ha inserito una sola registrazione nel workbook 2027 e preferisce ripetere il rollover dal file 2026 dopo il collaudo. Non implementare un recupero guidato dei workbook già chiusi in M55. Conservare il 2027 già in uso come copia di sicurezza, ripetere la chiusura dal 2026 su copie con un nuovo nome libero, confrontare saldi e storici, poi reinserire manualmente soltanto la registrazione nuova non già ereditata. Non sovrascrivere nessun archivio; verificare i movimenti futuri C50 e le garanzie C49, comprese le collisioni di nome e la copia Numbers opzionale. Le annualità con solo aggregati restano parziali: non inventare osservazioni mancanti.

**Verifiche richieste:** regressioni dominio e persistenza XLSX (anche vecchi schemi e doppio rollover); test di nuova chiusura su copia sintetica verso un nome libero, con file 2027 preesistente protetto, prova di collisioni e interruzioni, hash delle sorgenti e saldi/UUID invariati, conteggi e totali a centesimi. Fixture: investimento aperto con 1.000 iniziali, 200 successivi, 100 liquidati, 1.250 controvalore conclusivo; atteso 1.000 / 200 / 100 / 1.100, storia verificabile, senza movimenti contabili duplicati. Affiancare investimenti chiusi, gruppo/comparto, quote e rettifiche; auto dismessa e attiva con costi storici; locazione con entrate/uscite e periodi senza valori. Test UI Playwright a 1080 px IT/EN in chiaro/scuro, filtri storico/corrente, leggibilità delle barre e accessibilità. Preflight, lint, typecheck, suite completa, build, documenti obbligatori, audit completo; aggiornare manuali IT/EN, MAP, SECURITY_MODEL e schema quando pertinenti. Prima dell’eventuale release: scheda pratica per il proprietario (3–4 prove su copie), approvazione del candidato, CI/packaging macOS e Windows e checksum verificati. Distinguere le prove native Excel e Numbers effettivamente eseguite da quelle simulate.

**Status and scope.** Planned after the 1 January 2027 rollover review; implementation authorized on 2 January. Work on `milestone/55-rollover-history-continuity` from updated main. Published baseline 1.30.3 and workbook schema v18. Any necessary schema evolution must be justified and backwards-compatible. Version 1.31.0 proposed; release subject to final approval.

- Rental income/expense chart: match C52 compact bar geometry, spacing, labels and scrolling; use meaningful relative colours, retain distinct income/expense legend and non-colour cues, common scale, temporal granularity, zero/missing states and unchanged accounting.
- Vehicle lifetime operating cost/km comparison: rollover currently filters retired vehicles while retaining annual summaries; comparison iterates vehicle records only. Preserve historical identity and relevant acquisition metadata for retired vehicles without reactivating them or rebuilding schedules, distinguish operating from acquisition/financing, and test multiple vehicles, duplicate names, zero distance and consecutive rollovers. No invented amounts or financial postings.
- Open investments: rollover currently retains annual totals, opening valuation/unit snapshot and corrections but drops detailed historical movements. Annual aggregate events currently classify 1,000 + 200 as 1,200 initial capital; update this regression expectation. Preserve actual dates and identity of contributions, partial withdrawals, valuations, units and corrections, separating first contribution, later contributions, withdrawals, net capital, value and returns. Preserve group/compartment rules and currencies; do not reactivate closed positions or post historical transactions again. Adapt events, timelines, units, detail/report filters and returns to avoid double counting summaries, synthetic opening valuations and incomplete data. Never invent missing historical observations: label limitations and unavailable measures.
- **Repeat the rollover (owner decision, 2 January 2027):** the existing 2027 workbook has only one new posting. Keep it as a safety copy; after testing, perform a fresh rollover from a copy of the 2026 workbook to a new unused path, compare balances and histories, then re-enter only the genuinely new posting. No guided repair/recovery feature in M55. Preserve C49 exclusive creation, optional Numbers mirror safety and C50 future postings. Retain missing/aggregate-only limitations without inventing detail.
- Acceptance gates: synthetic 2026→2027→2028 rollover, fresh rollover with an existing 2027 workbook protected, collision/interruption tests; intact source hashes, exact cents and UUIDs. Synthetic open investment initial 1,000, later 200, withdrawal 100, close 1,250; initial/later/withdrawal/net 1,000/200/100/1,100 with no duplicate financial postings. Cover closed assets, groups/pension, corrections and units, retired/active vehicles, rental chart, both languages/themes at 1080 px. Full test, lint, typecheck, build, docs, full audit and appropriate docs/security/schema updates. Owner test sheet, approval, macOS/Windows CI, packages and checksum before any release; specify limits of native spreadsheet checks.


**Verifiche locali 02/01/2027:** fonte candidata iniziale 1.30.3, collaudata dal proprietario; versione finale proposta 1.31.0, schema v19. macOS Apple Silicon, Node 24.18.1, npm 11.16.0. Installazione lockfile, lint, typecheck, 510 test Vitest in 75 file, build Electron/renderer, CSP rigorosa, 15 documenti obbligatori, audit npm completo senza eccezioni: tutti superati. 22 E2E app e 8 landing Chromium 1260 superati, compresi italiano/scuro e inglese/chiaro a 1080 px e il nuovo filtro storico. Consuntivi e dettagli completi/parziali, quote, rettifiche modificabili e comparti, duplicati e conflitti, migrazione v18 (letture riscaldamento intatte), storico veicoli, due chiusure consecutive e hash degli archivi sintetici verificati. Il test combinato riproduceva sulla base 1.30.3 prima la scomparsa dell’auto dismessa, poi il capitale iniziale errato 1.200 anziché 1.000 + 200: ora passa. Il pacchetto Mac Review separato supera l'ispezione ASAR/CSP e la prova di avvio in percorso fisico; tramite il bridge nativo apre una copia sintetica v18, verifica l'upgrade con copia SHA-256 identica all'originale e crea il 2027 con scelta del percorso simulata, cinque dettagli storici, auto dismessa, unico addebito futuro; la sorgente migrata resta identica alla chiusura. Verificata la compilazione dello script Numbers, che controlla anche la presenza dei fogli storici. Non collaudati Excel/Numbers nativi come editor né il mirror Numbers effettivo, Windows, packaging finale o il workbook del proprietario. La struttura di revisione è isolata e non distribuita. Le posizioni di valute diverse non vengono sommate nei nuovi grafici storici di gruppo; il comportamento preesistente dei KPI globali non è oggetto di M55. Restano obbligatori conferma del candidato, CI/packaging e checksum prima della release.

**Local checks (2 January 2027):** initial source candidate 1.30.3, tested by the owner; final proposed version 1.31.0, schema v19. 510 Vitest checks across 75 files, all 22 Chromium application and 8 landing E2E checks, lint/typecheck/build, strict CSP, docs and full audit zero passed. Combined XLSX regression verifies protected prior destination, original hashes, initial/later/withdrawal split, dated observations, retired car and one deferred posting across two rollovers. The isolated native Mac Review package passed ASAR/CSP inspection, launch and native IPC migration of a synthetic v18 file with source backup hash intact, plus fresh rollover with destination dialog simulated. Numbers AppleScript compiled; actual native Numbers mirror/Excel editing, Windows, final release packaging and owner archive not tested. No remote writes or release. New mixed-currency group histories are unavailable rather than incorrectly summed; pre-existing global KPI policy is unchanged.

**Candidato 1.31.0 (02/01/2027) / Release candidate 1.31.0 (2 January 2027).** Il proprietario ha collaudato la Review e dato via libera al candidato funzionale `2d7db87ebf931da51a924bbcb4ddd577782573a7`. Rispetto a quel commit, soltanto metadati di versione e documentazione; nessun cambiamento a codice, test o dipendenze. Ripetuti preflight, 510 Vitest/75 file, 22 E2E app, 8 landing, 15 documenti e audit completo zero. Richiesto controllo finale dell'hash prima della pubblicazione. / The owner tested the review build and approved the functional candidate. Only version metadata and documentation change relative to that commit; source, tests and dependencies remain unchanged. The full local checks passed again. Final exact-commit approval and remote gates remain required.

**Chiusura approvata / Approved closure (02/01/2027).** Il proprietario ha collaudato la Review e autorizzato esplicitamente il commit finale `80b6925d0bfdd54bf03719cad48e6dee5433c001` per push, PR, merge, tag, release e rimozione del branch dopo i controlli. Questa chiusura modifica soltanto la voce della milestone; versione 1.31.0, schema v19, tag previsti `milestone/C55` e `v1.31.0`. CI macOS/Windows, packaging nativo e checksum devono essere verificati prima di pubblicare. / Owner tested the Review and explicitly approved the final candidate for publication and branch removal after the required gates. This closure changes only the milestone record; native CI, packages and checksums remain required.
