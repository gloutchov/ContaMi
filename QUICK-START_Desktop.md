# ContaMì — Avvio rapido desktop / Desktop quick start

## Italiano

**Requisiti:** macOS 13+ (Apple Silicon o Intel) oppure Windows x64. ContaMì non richiede Excel; Numbers serve soltanto per la copia `.numbers` facoltativa. Per macOS 12 è documentata la precedente release `v1.22.2`.

1. Scarica dalla pagina [Releases](https://github.com/gloutchov/Contami/releases) il DMG o l'installer adatto e `SHA256SUMS.txt`. Verifica il checksum; per i possibili avvisi delle build non firmate segui il [manuale](ISTRUZIONI.md#2-requisiti-e-installazione).
2. Apri ContaMì e scegli **Crea nuovo foglio** oppure **Apri foglio esistente**. `.xlsx` è la scelta portabile; su macOS puoi scegliere Numbers se installato. Il file scelto è la fonte autorevole dei dati.
3. In **Impostazioni**, crea almeno un **Conto**. Se usi contanti, crea anche una **Cassa**; il conto di alimentazione predefinito è solo un suggerimento per i trasferimenti.
4. Registra entrate e uscite in **Transazioni**. Un movimento collegato a un immobile, un investimento o un comparto pensione compare anche nella vista pertinente. I filtri non cambiano i dati salvati.
5. Aggiungi, secondo le tue esigenze, **Immobili**, **Automobile**, **Investimenti** e **Pensione integrativa**. La pensione è un fondo raccoglitore con comparti: inserisci versamenti, liquidazioni e valutazioni nei comparti, senza duplicarli nel fondo.
6. Usa **Ricorrenze** per le scadenze e **Spese condivise** per gli importi ripartiti. In una ricorrenza di spesa puoi scegliere **Condividi ogni scadenza**; da una Transazione o Spesa condivisa puoi scegliere **Rendi ricorrente la spesa**, anche in modifica. Le scadenze condivise compaiono subito come **Previste**; usa **Conferma** al pagamento. **Azzera filtri** è disponibile anche in Ricorrenze. **Cambia tariffa** modifica solo le scadenze pianificate dalla data scelta; le operazioni confermate restano nello storico.
7. Controlla valori e rendimenti nelle schede. Il risultato complessivo è distinto dal rendimento del periodo; una valutazione mancante resta una lacuna e le Correzioni non diventano rendimento.

Nella candidata **1.30.0**, apri **Immobili**, seleziona la **Residenza** e scegli **Lettura Riscaldamento** per registrare il periodo, la rilevazione e il costo dal consuntivo del condominio, con riparto facoltativo.

### Stampare o salvare un report

- Da **Immobili**, apri il dettaglio e scegli **Report immobile**.
- Da **Investimenti**, scegli **Report investimenti** per tutte le posizioni non pensionistiche oppure apri il dettaglio di una posizione.
- Da **Pensione integrativa**, scegli **Report pensione integrativa** per tutte le pensioni, da un fondo per i comparti attivi o da un comparto per quella posizione.

Scegli **Anno corrente** o **Intera storia**, poi **Stampa** o **Salva PDF**. La generazione è locale e non modifica il workbook. Nei report finanziari le valute restano separate; i PDF contengono dati personali e vanno custoditi come il foglio.

Usa **Chiudi anno** e scegli un nome libero per il nuovo file e per l’eventuale coppia Numbers/Excel. L’anno successivo si attiva dopo la verifica delle copie. Controlla prima i movimenti di gennaio successivo in Transazioni: vengono riportati nel nuovo workbook senza incidere sul saldo al 31 dicembre. I salvataggi mantengono fino a 10 nuovi backup per workbook in `.contami-backups` e bloccano modifiche esterne concorrenti. Per dettagli e recupero consulta [ISTRUZIONI.md](ISTRUZIONI.md).

La versione **1.27.6** è [pubblicata](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.6) e raccoglie gli aggiornamenti delle dipendenze già integrati, senza nuove funzioni o migrazioni del workbook v16. I pacchetti macOS/Windows e [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.27.6/SHA256SUMS.txt) sono disponibili nella release; verifica il checksum prima dell'installazione.

Dalla versione **1.28.0**, usa **Mostra investimenti chiusi** o **Mostra comparti chiusi** sotto i riepiloghi delle rispettive pagine. Scarica i pacchetti macOS e Windows e il relativo `SHA256SUMS.txt` dalla [pagina delle release](https://github.com/gloutchov/ContaMi/releases/latest).

## English

**Requirements:** macOS 13+ (Apple Silicon or Intel) or Windows x64. Excel is not required; Numbers is needed only for the optional `.numbers` copy. The earlier `v1.22.2` release is documented for macOS 12.

1. Download the matching DMG or installer and `SHA256SUMS.txt` from [Releases](https://github.com/gloutchov/Contami/releases). Verify the checksum; follow the [manual](INSTRUCTIONS.md#2-requirements-and-installation) for possible unsigned-build warnings.
2. Open ContaMì and choose **Create new workbook** or **Open existing workbook**. `.xlsx` is portable; on macOS you can choose Numbers if installed. The selected file is the authoritative data source.
3. Under **Settings**, add at least one **Account**. If you use cash, add a **Cash register**; its default funding account is only a transfer suggestion.
4. Record income and expenses under **Transactions**. A movement linked to a property, investment, or pension compartment also appears in the relevant view. Filters do not change saved data.
5. Add **Properties**, **Vehicles**, **Investments**, and **Private Pension** as needed. A pension collector contains compartments: enter contributions, withdrawals, and valuations in the compartments without duplicating them in the collector.
6. Use **Recurring items** for schedules and **Shared expenses** for split amounts. Choose **Share every occurrence** on an expense plan, or **Make this expense recurring** on a Transaction or Shared expense, including when editing. Shared occurrences appear immediately as **Planned**; use **Confirm** when paid. **Reset filters** is also available in Recurring. **Change rate** affects only planned occurrences from the selected date; confirmed records remain in history.
7. Review values and returns on the cards. Overall result differs from period return; a missing valuation remains a gap, and Corrections do not become return.

In candidate version **1.30.0**, open **Properties**, select the **Residence**, and choose **Heating reading** to record the period, meter reading details, and cost from the condominium statement, with an optional cost split.

### Print or save a report

- Under **Properties**, open details and choose **Property report**.
- Under **Investments**, choose **Investment report** for all non-pension positions or open one position's details.
- Under **Private Pension**, choose **Private pension report** for all pensions, from a collector for its active compartments, or from a compartment for that position.

Choose **Current year** or **Full history**, then **Print** or **Save PDF**. Generation is local and does not change the workbook. Financial reports keep currencies separate; PDFs contain personal data and deserve the same protection as the workbook.

Use **Close year** and choose vacant names for the new file and any Numbers/Excel pair. The next year is activated after the copies are verified. Check next January in Transactions first: those postings are carried forward without affecting the December 31 balance. Saves retain up to 10 new backups per workbook in `.contami-backups` and block conflicting external edits. See [INSTRUCTIONS.md](INSTRUCTIONS.md) for details and recovery.

Version **1.27.6** is [published](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.6) and collects the dependency updates already integrated, without new features or workbook v16 migrations. The release provides macOS/Windows packages and [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.27.6/SHA256SUMS.txt); verify the checksum before installation.

Starting in version **1.28.0**, use **Show closed investments** or **Show closed compartments** below the summaries on each page. Download the matching macOS or Windows package and `SHA256SUMS.txt` from the [release page](https://github.com/gloutchov/ContaMi/releases/latest).

Versione / Version **1.27.4**: Lucide 1.77.0, Playwright 1.65.1, `@testing-library/user-event` 14.6.13 e concurrently 10.0.7; Electron resta 45.2.3. Dati e schema v16 invariati. Pubblicata come `v1.27.4`. / Lucide 1.77.0, Playwright 1.65.1, `@testing-library/user-event` 14.6.13, and concurrently 10.0.7; Electron stays 45.2.3. Data and schema v16 are unchanged. Published as `v1.27.4`.

Versione / Version **1.27.5**: Electron 45.4.1 fissato senza intervallo, al posto della 45.3.0 della PR #153. Il branch del bot non è unito. Dati e schema v16 invariati. Pubblicata come `v1.27.5`. / Electron 45.4.1 pinned with no range, instead of the 45.3.0 from PR #153. The bot branch is not merged. Data and schema v16 are unchanged. Published as `v1.27.5`.
