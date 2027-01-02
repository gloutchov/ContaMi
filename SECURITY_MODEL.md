# ContaMì — Modello di sicurezza / Security model

Versione del documento / Document version: 2027-01-02 · Applicazione / Application: 1.31.0

**Policy audit corrente — 22/11/2026:** l’eccezione temporanea per `GHSA-fc5q-39xc-vjpf` è rimossa. GitHub ha ritirato l’advisory il 18/11/2026 alle 15:38 UTC come «not a security issue». `npm run audit:ci` esegue e mostra l’audit completo, con soglia info; termina con successo solo se il report non contiene finding. `scripts/dependency-audit-policy.json` conserva soltanto `schemaVersion` 1. Qualsiasi advisory, una chiave `temporaryException` residua, un report incoerente o un errore del registry bloccano il gate. Le dichiarazioni di audit zero e di eccezioni nelle sezioni storiche descrivono le verifiche di quelle date. [Policy corrente e resoconto della rimozione](documents/dependency-maintenance.md).

**Current audit policy — 22 November 2026:** the temporary exception for `GHSA-fc5q-39xc-vjpf` is removed. GitHub withdrew the advisory on 18 November 2026 at 15:38 UTC as “not a security issue”. `npm run audit:ci` runs and displays the complete audit at the info threshold; it succeeds only when the report contains no findings. `scripts/dependency-audit-policy.json` keeps only schemaVersion 1. Any advisory, a leftover `temporaryException`, an inconsistent report or a registry error blocks the gate. Historical zero-audit and exception statements describe the checks made on those dates. [Current policy and removal record](documents/dependency-maintenance.md).

**M48, 21/12/2026.** Il lockfile della versione 1.28.0 aggiorna le copie di `semver` della toolchain per `GHSA-rfgr-cjwv-66j6`. L’audit completo include queste dipendenze e continua ad applicare la policy senza eccezioni. [Dettagli della correzione](documents/dependency-maintenance.md#m48--aggiornamento-semver--semver-update).

**M48, 21 December 2026.** The 1.28.0 lockfile updates the toolchain copies of `semver` for `GHSA-rfgr-cjwv-66j6`. The full audit includes these dependencies and continues to enforce the exception-free policy. [Remediation details](documents/dependency-maintenance.md#m48--aggiornamento-semver--semver-update).

**M49, 25/12/2026.** Il lockfile di 1.28.1 porta `axios` a 1.23.0 e `parse5` a 8.1.1 risolvendo i rilievi rilevati dal gate completo nelle dipendenze di sviluppo di `wait-on` e `jsdom`. [GHSA-6746-99mh-37fc](https://github.com/advisories/GHSA-6746-99mh-37fc) · [GHSA-26pv-57r2-4g6r](https://github.com/advisories/GHSA-26pv-57r2-4g6r) · [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84).

**M49, 25 December 2026.** The 1.28.1 lockfile updates development dependencies `axios` to 1.23.0 via `wait-on` and `parse5` to 8.1.1 via `jsdom`. The full audit continues to enforce the exception-free policy. [M49 checks](PLAN.md#m49--safe-year-rollover-and-backup-rotation).

**M50, 29/12/2026.** Il gate audit ha rilevato `GHSA-9pfw-68pj-348w` in `tar` 8.1.1, dipendenza di sviluppo della toolchain di packaging, con sei segnalazioni derivate. L’advisory indica 8.1.3 come prima versione corretta; il lockfile aggiorna esclusivamente `tar` a 8.2.3 entro l’override esistente, senza eccezioni né modifiche alle dipendenze runtime. Audit completo finale senza finding. / On 29 December 2026 the full audit flagged the development packaging dependency `tar` 8.1.1 and six propagated findings. Only its lockfile entry is updated to 8.2.3 within the existing override; the full audit passes without exceptions. [Advisory](https://github.com/advisories/GHSA-9pfw-68pj-348w).

## Italiano

### 1. Obiettivo e modello operativo

ContaMì è un’app desktop local-first per dati finanziari personali. Il confine di fiducia principale è il computer dell’utente: l’app legge e scrive soltanto il workbook scelto tramite dialoghi nativi e un piccolo file di preferenze. Non esistono backend, account, telemetria, pubblicità, analytics o sincronizzazione cloud integrata.

Il workbook è la fonte dati autorevole. I dati in memoria sono una copia validata usata per calcoli e UI; ogni comando valido genera un nuovo workbook verificato prima della sostituzione.

### 2. Asset da proteggere

- transazioni, patrimonio, investimenti, pensioni integrative/comparti, immobili, consumi domestici, automobili, spese condivise, catalogo tasse, copie dei cataloghi inserite nei template di importazione e report immobili/investimenti PDF generati dall’utente;
- percorsi locali del workbook e dei backup;
- integrità dello schema e dei consuntivi annuali;
- preferenze di lingua, tema e formato;
- codice di release e pipeline di distribuzione.

ContaMì non raccoglie credenziali, password, PIN, token o chiavi API.

### 3. Avversari e rischi considerati

- contenuto malformato o intenzionalmente ostile in un `.xlsx` aperto dall’utente;
- renderer compromesso che prova ad accedere a Node.js, filesystem, rete o IPC non autorizzato;
- sovrascrittura accidentale o modifica contemporanea da Excel/Numbers;
- interruzione durante il salvataggio;
- formula injection o contenuti che tentano di diventare codice nel foglio;
- path non valido, file enorme, popup, navigazione o download inattesi;
- dipendenze o artifact di build compromessi;
- accesso locale da parte di un altro utente/processo già autorizzato sul computer.

Non sono risolvibili dall’app, da soli, un sistema operativo compromesso, malware con i privilegi dell’utente o l’accesso fisico a una sessione sbloccata.

### 4. Architettura e separazione dei privilegi

- Electron usa `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true` e `allowRunningInsecureContent: false`.
- Il preload espone un oggetto congelato con soli metodi ContaMì; non espone `ipcRenderer`, Node.js o primitive filesystem generiche.
- I canali IPC sono una allowlist centralizzata. Ogni richiesta deve provenire dal frame principale e dall’URL già caricato nella finestra autorizzata; tuple, arità e payload sono validati con Zod e gli errori sono redatti. Il recupero M10 non accetta argomenti o percorsi e può rimuovere soltanto il lock già scaduto del workbook configurato.
- Il renderer non sceglie né invia percorsi file: creazione, apertura e destinazione dei template passano dai dialoghi nativi nel main process. Per i template il renderer invia soltanto tipo e lingua validati e riceve soltanto annullamento e nome del file, mai il percorso completo.
- Per un report immobile il renderer invia soltanto UUID dell’immobile, periodo, lingua, azione stampa/PDF e due nomi limitati a 120 caratteri. Il main sceglie l’eventuale percorso con dialogo nativo e restituisce soltanto annullamento o nome base; HTML, buffer PDF e percorso completo non attraversano il bridge.
- Per un report investimenti il renderer invia soltanto l’UUID facoltativo di una posizione, periodo, lingua e azione stampa/PDF. Il main rifiuta UUID sconosciuti o pensionistici, sceglie la destinazione con dialogo nativo e restituisce soltanto annullamento o nome base. Il renderer non invia HTML, dati finanziari grezzi, opzioni di stampa o percorsi.
- Per un report pensione il renderer invia soltanto l’UUID facoltativo del fondo/comparto, periodo, lingua e azione stampa/PDF. Il main rifiuta UUID sconosciuti o non pensionistici; usa la stessa finestra isolata e lo stesso dialogo nativo dei report investimenti. HTML, dati finanziari, buffer PDF e percorso restano nel main; al renderer torna solo annullamento o nome base.
- Main, preload, dominio, persistenza, configurazione e renderer sono moduli separati.
- È ammessa una sola istanza dell’app. Durante il commit, un lock cooperativo per workbook impedisce inoltre a processi o copie ContaMì distinti di salvare contemporaneamente la stessa revisione.

### 5. Rete, navigazione e contenuti attivi

- In produzione la sessione Electron annulla richieste `http`, `https`, `ws` e `wss`.
- La Content Security Policy di produzione consente script, fogli di stile, immagini e font soltanto locali; `style-src-attr 'none'` rifiuta ogni attributo di stile, `connect-src 'none'` rifiuta le connessioni e `object-src`, `base-uri`, `form-action` e `frame-src` sono disabilitati. In sviluppo la sola eccezione aggiuntiva è `style-src-elem 'unsafe-inline'`, necessaria ai fogli iniettati da Vite, insieme alla connessione al server locale; gli attributi `style` restano negati.
- La patch 1.22.1 rende esplicita l'estensione TypeScript dell'import CSP usato soltanto dalla configurazione Vite e abilita il relativo controllo `noEmit`. Il loader standard e quello nativo caricano la stessa funzione; policy, renderer di produzione, privilegi e capacità di rete non cambiano.
- Popup, nuove finestre e tentativi di collegare `webview` sono negati; navigazioni fuori dalla pagina corrente, drag-and-drop navigabile e download avviati dal renderer sono bloccati.
- Tutte le richieste e le verifiche di permesso Electron sono negate.
- Non vengono caricati font, immagini, script o analytics remoti.

Tema, barre e grafici dinamici non richiedono stili inline: il tema usa un attributo `data-theme` con classi locali e i grafici SVG usano attributi geometrici/presentazionali validati, curve monotone, sfumature e colori comparativi locali, dimensioni responsive e animazioni definite nei fogli locali con rispetto di `prefers-reduced-motion`. La dipendenza Recharts, che generava stili runtime, è stata rimossa. Un controllo sorgenti, la verifica dell’HTML di produzione e l’ispezione di `app.asar` impediscono la reintroduzione di attributi `style` o l’allargamento della policy.

I report immobili M25, investimenti M40 e pensione M41 sono renderizzati in una finestra Electron separata, nascosta, sandboxata, priva di preload, Node.js, JavaScript, DevTools, popup, webview e navigazione esterna. Il documento usa una `data:` URL locale con CSP dedicata che nega rete, oggetti, frame, form e font remoti; l’unica eccezione è il foglio CSS incorporato e generato dall’app. Tutte le stringhe provenienti dal workbook o dal modulo sono sottoposte a escaping prima dell’HTML. Stampa e PDF condividono la stessa finestra e il salvataggio verificato; il report non modifica il workbook.

### 6. Validazione dati e workbook

Lo schema v18 conserva in `Property Heating Readings` UUID, immobile di tipo Residenza, periodi ordinati entro un anno solare, data, tipo di rilevazione e importi finiti da € 0 a 10¹² al centesimo. Il canale dei comandi finanziari richiede data e tipo per ogni nuova lettura o modifica. I periodi di una residenza vengono verificati per impedire sovrapposizioni. Le quote facoltative si inseriscono insieme e devono sommare il totale. La migrazione da v16 crea la tabella vuota. La migrazione dalla prima anteprima v17 conserva gli importi e traduce l’anno nel periodo completo, lasciando assenti data e tipo della lettura. Il salvataggio usa i controlli di rilettura, versione del file e backup esistenti. Il rollover copia le letture degli immobili riportati nel nuovo workbook. Il PDF locale dell’immobile può includere questi costi informativi.

- Entità, UUID, date ISO, timestamp, enum, testo, importi, quote e cardinalità massime sono validati con schemi Zod.
- Testo descrittivo: massimo 240 caratteri; note: massimo 2.000; importi e quantità hanno limiti finiti; le quote condivise devono riconciliare al centesimo.
- Sono accettati soltanto percorsi assoluti `.xlsx`, senza byte nulli e lunghi al massimo 4.096 caratteri.
- Il file compresso in ingresso non può superare 250 MiB e deve contenere `_Meta`, una versione schema supportata e tutti i fogli richiesti.
- Prima di ExcelJS, un preflight ZIP isolato apre il file in sola lettura e legge soltanto la coda, la directory centrale, le intestazioni locali e gli eventuali data descriptor: non legge né decomprime i payload delle entry. Per il workbook autorevole ammette al massimo 4.096 entry, 4 MiB di directory centrale, nomi da 1.024 byte, extra field da 16 KiB, commenti da 4 KiB, 256 MiB non compressi complessivi, 128 MiB per entry e rapporto 200:1. I template importati riusano lo stesso motore con un profilo più restrittivo; addizioni e rapporti vengono controllati prima del parser.
- Il preflight rifiuta troncamenti, archivi multidisco o ZIP64, cifratura, flag o metodi di compressione non supportati, nomi vuoti/assoluti/traversali/con caratteri di controllo, duplicati anche dopo normalizzazione Unicode e confronto senza distinzione tra maiuscole e minuscole, offset sovrapposti, metadati centrali/locali o data descriptor incoerenti, parti OOXML obbligatorie mancanti, archivi annidati e parti macro, ActiveX, oggetti incorporati o link esterni. Gli errori IPC distinguono struttura non sicura e limite di risorse senza includere percorso o contenuto.
- Lo schema v14 mantiene UUID espliciti tra transazioni e registrazioni collegate, incluse spese di immobili, automobile e spese condivise, e conserva `accountId` anche sui movimenti e sulle ricorrenze di investimenti/comparti. `dueDate` separa la scadenza/competenza dalla data effettiva delle Transazioni e delle registrazioni immobiliari collegate. `Recurring Rate Changes` conserva soltanto UUID, UUID della ricorrenza, importo positivo finito e decorrenza normalizzata al primo giorno del mese; riferimenti orfani e due variazioni nello stesso mese sono rifiutati. La tabella `Accounts` comprende conti e Casse; soltanto una Cassa può avere un `defaultFundingAccountId`, che deve riferirsi a un conto non-Cassa nella stessa valuta. Le tasse immobiliari restano un catalogo validato nel workbook. I comandi dedicati salvano atomicamente i record collegati e la propagazione del dominio impedisce riferimenti orfani.
- Il finanziamento Automobile riusa senza nuovi campi persistenti `Vehicles`, `Recurring Items`, `Recurring Rate Changes`, `Transactions` e `Vehicle Entries`. Un comando validato salva insieme mezzo e piano, richiede una rata di uscita con categoria, metodo, Conto/Cassa e almeno rate residue o data di fine, normalizza il nome su quello del mezzo e impedisce due piani attivi per lo stesso `vehicleId`. Ogni scadenza mantiene una sola coppia UUID Transazione↔registrazione classificata `installment`; importazione e rollover scartano un piano se il mezzo collegato non esiste o non viene conservato.
- I costi Automobile nei riepiloghi correnti e nel rollover includono solo registrazioni confermate, riconosciute tramite il collegamento UUID con la Transazione. Le rate pianificate restano nel workbook come pianificazioni e non entrano nei consuntivi finché non sono confermate. Il costo/km è una proiezione locale dei costi confermati divisi per la distanza registrata; la vista espone la differenza tra il totale storico e le categorie conservate senza riscrivere i consuntivi. Schema, IPC, preload e accesso alla rete non cambiano.
- I suggerimenti M28 per le registrazioni Automobile sono trasformazioni pure della `FinanceData` già validata. La percorrenza usa soltanto una lettura precedente univoca della stessa automobile o l’ultimo `closingOdometer` storico univoco; i litri derivano soltanto da importo e prezzo unitario positivi e finiti. Limiti e arrotondamento impediscono valori negativi, infiniti o fuori schema. Override e stato automatico restano effimeri nel renderer: il workbook conserva esclusivamente i campi v11 già esistenti. Il dropdown dell’alimentazione salva codici locali o il campo vuoto, senza formule, nuove capacità IPC o rete.
- M29 conserva l’ISIN soltanto sulla posizione `Investment`, come valore opzionale normalizzato in maiuscolo e limitato a 12 caratteri ISO 6166 con prefisso alfabetico e cifra di controllo locale. Il valore non identifica univocamente una posizione e i duplicati sono ammessi; non viene interrogato alcun servizio esterno. La modale Correzione usa un singolo comando tipizzato che valida insieme correzione e ISIN e aggiorna entrambi nella stessa trasformazione in memoria; un errore lascia invariati movimento e posizione. Non vengono aggiunti canali IPC, percorsi, log o privilegi renderer.
- M30 registra quantità di quote facoltative in `Investment Entries`: Versamenti/Liquidazioni ammettono soltanto quantità positive finite entro 1.000 miliardi e otto decimali; `unit_snapshot` richiede importo zero, quantità non negativa e nessun campo di Transazione. Lo schema v14 rifiuta rilevazioni duplicate nella stessa data e quantità detenute negative dopo una base nota. Il primo Versamento confermato con quantità stabilisce una base zero solo senza uno storico precedente di movimenti senza quantità, valutazioni/correzioni o riepiloghi annuali; la validazione respinge saldi negativi anche da questa base. Una riga monetaria senza quantità interrompe il saldo quote calcolabile finché non arriva una nuova rilevazione, senza inventare lo storico. Il comando che salva investimento, eventuale versamento iniziale e rilevazione è atomico sulla copia validata; la rilevazione non crea Transazioni né cambia capitale, liquidità, controvalore o rendimenti. Il rollover conserva solo il saldo quote noto come nuova rilevazione iniziale. La migrazione v12→v13 usa salvataggio temporaneo, rilettura, backup e rollback esistenti. Il risultato complessivo è una proiezione pura separata dai rendimenti Modified Dietz del periodo. IPC, preload, CSP e blocco rete non cambiano.
- M32 aggiunge `Property Water Readings` allo schema v14 per sole Residenze. UUID, periodo nello stesso anno, data, modalità, quantità finite non negative entro un miliardo di m³ e costi entro due decimali sono validati; i periodi sovrapposti e le letture progressive decrescenti senza nuovo ciclo sono rifiutati. Il consumo progressivo viene derivato soltanto da una lettura precedente compatibile o dal contatore di chiusura annuale; prime letture, sostituzioni e lacune restano con copertura parziale. Questi record non hanno categoria, metodo, Conto/Cassa o `transactionId`, e i comandi modificano soltanto la collezione dedicata. Costi e quantità confluiscono in campi distinti di `Property History`, nei grafici e nella sezione statistica del report senza entrare in entrate, uscite, liquidità, patrimonio o rata condominiale. La migrazione v13→v14 lascia vuote le letture, conserva `waterCubicMeters`/`waterCost` come acqua fredda autonoma e inizializza i nuovi aggregati come sconosciuti. Salvataggio verificato, backup, rollback, copia Numbers, IPC, preload, CSP e blocco rete restano quelli esistenti.
- Chiudere un mezzo chiude il piano e rimuove soltanto le pianificazioni; riaprirlo le rigenera senza toccare le operazioni confermate. La cancellazione definitiva di un mezzo è rifiutata quando esistono Transazioni, registrazioni o consuntivi confermati. Un piano mai usato può essere eliminato; se possiede storico o cronologia tariffaria viene invece chiuso logicamente, conservando i collegamenti.
- La divisione automatica delle spese generiche di Immobili e Automobile riusa le tabelle esistenti senza nuovi campi dedicati: comandi Zod distinti accettano l’opzione soltanto per importi positivi e tipi monetari ammessi, quindi una trasformazione di dominio crea o aggiorna la terna registrazione↔Transazione↔Spesa condivisa con UUID espliciti e quote iniziali 50/50. Deselezionare l’opzione elimina soltanto la Spesa condivisa collegata; un passaggio a valutazione rimuove anche l’eventuale collegamento monetario ormai non valido.
- I trasferimenti finanziari dichiarano esplicitamente l’effetto sulla liquidità (`inflow`, `outflow` o `neutral`). Un trasferimento interno neutro richiede `accountId` sorgente e `destinationAccountId` distinti, disponibili alla data e nella stessa valuta; produce effetti opposti sui due saldi ed è escluso dai consuntivi di entrate/uscite. Il conto di alimentazione della Cassa è solo un suggerimento della UI, non autorizza movimenti automatici.
- La liquidità include i saldi iniziali di conti e Casse e accetta movimenti soltanto nei rispettivi intervalli di validità (`openedAt`–`closedAt`). I riepiloghi sono trasformazioni pure di dominio: attribuiscono ogni effetto al gruppo Conto o Cassa, escludono i saldi iniziali dal saldo quando la UI applica almeno un filtro e mantengono separati i totali assoluti non filtrati dall’inizio dell’anno alla data odierna, comprensivi dei rispettivi saldi iniziali. Non introducono nuovi dati, IPC o persistenza. I nuovi movimenti con metodo contanti accettano soltanto una Cassa, mentre gli altri metodi accettano soltanto conti non-Cassa. Un movimento storico importato che precede l'intervallo del conto può essere corretto soltanto se investimento, data, metodo e Conto/Cassa restano identici al record già validato; metodo, valuta e compatibilità Conto/Cassa vengono ricontrollati e il movimento resta escluso dalla liquidità. Qualsiasi nuovo riferimento temporalmente invalido continua a essere rifiutato. All’apertura, un riferimento mancante viene completato solo quando esiste esattamente una scelta compatibile anche con metodo, valuta e data; i casi non univoci o privi di Cassa restano invariati e vengono segnalati. La stessa riparazione chiude i piani rateali attivi già arrivati a zero e rimuove esclusivamente le pianificazioni obsolete collegate. Ogni modifica viene salvata tramite il normale flusso verificato con backup ed è idempotente.
- Pensioni e comparti riusano le tabelle Investimenti dello schema v14: il tipo tecnico `pension` è riservato e protetto da modifica/cancellazione. Controvalore, capitale netto e quattro componenti del movimento applicano soltanto righe confermate, escludendo valutazioni e transazioni pianificate; i selettori separano investimenti e pensioni e aggregano soltanto le posizioni finali attive, impedendo il doppio conteggio. I tipi `contribution_correction` e `withdrawal_correction` richiedono importo positivo e sono privi di categoria, metodo, Conto/Cassa e `transactionId`: modificano soltanto i riepiloghi e la riconciliazione non crea mai il lato Transazione. Gli anni chiusi usano `Investment History` come fonte canonica aggregata; il primo totale Versamenti disponibile rappresenta il capitale iniziale quando il rollover non ha conservato il dettaglio precedente.
- I rendimenti M27 sono proiezioni pure e limitate a 240 mesi della stessa `FinanceData` validata. Modified Dietz confronta valutazioni confermate consecutive sull’intervallo effettivo fra le due date e usa soltanto Versamenti e Liquidazioni confermati intercorsi; il primo Versamento all’apertura viene riclassificato come capitale iniziale con peso pieno, mentre pianificazioni e Correzioni sono escluse e denominatori non positivi/non finiti o copertura insufficiente generano lacune. Il rendimento locativo usa la competenza `dueDate`, spese confermate e valori commerciali già presenti. Gruppi, pensioni-raccoglitore e confronto globale Titoli/Fondi/Fogli sommano valori e flussi delle posizioni finali prima della formula, deduplicano le radici e rifiutano valute miste; non mediano percentuali. La scelta mensile nell’anno di apertura e annuale negli anni successivi, il collegamento visivo attraverso i nulli, la media aritmetica e i tooltip sopra il tracciato sono sole presentazioni dei risultati già derivati e non colmano né persistono dati mancanti. Lo schema v11 aggiunge a `Investment History` soltanto data dell’osservazione finale, rendimento annuale finito, metodo enumerato, copertura enumerata e stato parziale; il rollover li deriva prima di eliminare il dettaglio mensile. Dopo una migrazione v10→v11, i campi persistenti non ricostruibili restano assenti, ma una stima annuale può essere derivata in memoria dai valori di chiusura di due consuntivi consecutivi o dal capitale iniziale ricostruibile dell’anno di apertura, senza inventare date o riscrivere lo storico; la valutazione iniziale trascinata non diventa una nuova misura. I punti mensili non sono persistiti e non cambiano IPC, preload o rete. Il rollover riallinea inoltre al consuntivo di competenza gli affitti confermati in ritardo; backup, verifica, rollback e limiti restano invariati.
- Versamenti e Liquidazioni di investimenti e comparti condividono una coppia UUID bidirezionale con una sola Transazione di tipo trasferimento. All’apertura, la riconciliazione usa prima i riferimenti espliciti e poi soltanto impronte esatte e univoche; crea il solo lato mancante, non modifica i casi ambigui e convalida nuovamente l’intero `FinanceData` prima di ogni scrittura. Quando viene corretto un dettaglio storico coperto da un consuntivo annuale, lo stesso comando applica al totale `Investment History` il solo delta Versamento/Liquidazione, mantenendo allineati dettaglio, grafico e riepiloghi senza introdurre campi, schema o IPC.
- Il patrimonio al netto degli immobili e i quattro riepiloghi sono proiezioni pure della copia `FinanceData` validata: non aggiungono dati persistenti, percorsi, capacità del renderer o accesso di rete.
- I workbook v1–v13 sono trasformati in memoria tramite migrazioni deterministiche e vengono convalidati integralmente come v14 prima di poter essere salvati. La migrazione v5→v6 propaga un conto già presente tra le due metà collegate e completa i riferimenti mancanti soltanto quando la scelta è univoca. La migrazione v6→v7 aggiunge destinazione, conto di alimentazione e riferimenti delle registrazioni collegate, propagando soltanto UUID già espliciti o coppie univoche. La migrazione v7→v8 assegna `dueDate` alle sole occorrenze pianificate, per le quali la data precedente era certamente la scadenza, e propaga il conto a una ricorrenza soltanto se tutte le sue Transazioni collegate indicano lo stesso UUID; non indovina la competenza di incassi storici confermati. La migrazione v8→v9 aggiunge una cronologia tariffaria vuota; la v9→v10 amplia soltanto i tipi ammessi di `Investment Entries`; la v10→v11 aggiunge colonne di rendimento annuale lasciandole vuote per lo storico che non può essere ricostruito; la v11→v12 aggiunge `isin` opzionale a `Investments` lasciandolo assente sulle posizioni esistenti; la v12→v13 aggiunge `quantity` opzionale a `Investment Entries` e lascia ignote le quote pregresse; la v13→v14 aggiunge letture e aggregati acqua condominiale vuoti senza reinterpretare l’acqua autonoma.
- Dopo la validazione, il caricamento verifica l’unicità degli UUID in ogni tabella identificata. Le occorrenze successive di un UUID duplicato ricevono un nuovo identificativo senza rimuovere record; i collegamenti bidirezionali vengono aggiornati soltanto quando la corrispondenza è univoca. Se anche il riferimento è stato copiato e risulta ambiguo, la copia successiva resta nel workbook ma viene scollegata per evitare cancellazioni o aggiornamenti incrociati.
- I consuntivi annuali dettagliati (`Property History`, `Investment History`, `Vehicle History`) contengono solo dati aggregati e identificativi interni; il rollover non copia movimenti finanziari confermati con data nell’anno chiuso nel nuovo workbook, ma conserva separatamente le Correzioni degli investimenti perché non sono incorporate nei consuntivi, oltre alle sole rate di affitto ancora pianificate e insolute con competenza originaria, UUID della Transazione e nuovi collegamenti interni validati. Per ogni ricorrenza mantenuta copia anche la cronologia tariffaria, così le scadenze del nuovo anno sono rigenerate con l’importo deterministico applicabile.
- Le stringhe utente vengono scritte come valori, non concatenate in formule. Il loader non esegue macro o formule; se incontra una cella formula legge il risultato memorizzato.
- Il file Numbers non viene modificato direttamente: su macOS è rigenerato importando il sidecar `.xlsx` tramite uno script AppleScript fisso.

Il generatore M14 è separato dal repository del workbook autorevole e non lo modifica. Accetta soltanto uno degli otto tipi in allowlist e una lingua supportata, usa esclusivamente un percorso assoluto `.xlsx` scelto dal dialogo nativo e prepara al massimo 5.000 righe. Ogni template contiene un foglio dati visibile e due fogli tecnici molto nascosti e protetti, metadati di tipo/versione e liste tramite intervalli denominati. Non inserisce formule di cella, macro, collegamenti esterni o contenuto attivo; rilegge il file temporaneo e ne verifica firma, fogli, intestazioni e assenza di formule/link prima della sostituzione con rollback. I cataloghi incorporati provengono dalla copia `FinanceData` già validata; senza workbook vengono omessi gli UUID instabili.

L’importatore accetta soltanto `.xlsx` scelti con dialogo nativo e contratti template v1, v2 o v3 in allowlist, riconosciuti tramite versione e intestazioni esatte. I contratti v2/v3 rendono espliciti conto/Cassa e destinazione dei trasferimenti interni; sui v1 privi di tali colonne il dominio risolve soltanto un conto compatibile univoco. La v3 aggiunge `isin` opzionale a posizioni e comparti, con la stessa validazione locale del dominio; v1/v2 non inventano il valore. Prima di ExcelJS l’importatore esamina la directory centrale ZIP con limiti su file, voci, dimensione espansa, singola voce e rapporto di compressione; rifiuta cifratura, ZIP64, nomi duplicati o traversali, macro, fogli macro/dialogo, ActiveX, oggetti incorporati e link esterni. Dopo l’apertura richiede esattamente i tre fogli attesi, stati di visibilità, firma, versione, tipo, intestazioni e limiti, e rifiuta ogni formula o valore di cella attivo.

Il report M25 è una trasformazione read-only della copia `FinanceData` validata. Prima di produrlo il main verifica che la revisione SHA-256 del workbook non sia cambiata. I totali usano tutte le righe ammesse, mentre ciascuna tabella di dettaglio HTML è limitata a 2.000 righe e segnala il troncamento. Gli anni archiviati riusano i consuntivi `Property History`; l’anno attivo esclude le coppie collegate a Transazioni pianificate dai consuntivi e usa una sola volta le Transazioni pianificate per le previsioni. Il report non esegue formule, non modifica il workbook e non persiste i nomi dei proprietari.

Il report investimenti M40 usa la stessa copia del workbook con revisione verificata e la stessa pipeline PDF locale in sola lettura. La tupla IPC stretta accetta soltanto UUID facoltativo dell’investimento, uno dei due periodi, lingua `it`/`en` e stampa/PDF; il main rifiuta posizioni pensionistiche o sconosciute. Le posizioni finali sono raggruppate per valuta senza conversioni, le pianificazioni sono escluse e ogni dettaglio mostra al massimo 2.000 righe per valuta senza troncare i totali. HTML, valori finanziari, buffer PDF e percorso di destinazione non attraversano il bridge; il percorso non viene salvato né loggato. Il PDF scelto dall’utente resta un file finanziario locale da proteggere e condividere con attenzione.

Il report pensione M41 condivide il calcolo puro e la pipeline PDF di M40, ma usa un canale IPC e un contratto di richiesta stretti per gli UUID pensionistici. Include solo comparti finali attivi per i totali del fondo e dell’insieme, separa le valute ed esclude le pianificazioni. Il documento è generato in sola lettura dalla copia a revisione verificata, con escaping HTML e CSP; il limite di 2.000 righe per valuta riguarda soltanto il dettaglio. Il PDF locale contiene dati previdenziali sensibili e richiede la stessa protezione del workbook.

Un report per il singolo comparto può includere anche una posizione chiusa selezionata esplicitamente. Per fondo e insieme, il raccoglitore non viene sommato ai comparti: i totali usano soltanto le posizioni finali attive, e un fondo senza comparti produce uno stato vuoto. Valutazioni mancanti, periodi futuri, rendite, benefici fiscali e costi non registrati non vengono stimati. Il risultato complessivo è distinto dal rendimento del periodo; i flussi non sono trattati come guadagni.

Il renderer riceve soltanto nome base, conteggi, importo aggregato, codici errore riga/colonna e un UUID di anteprima; non riceve percorso né comandi. Il piano validato resta in memoria nel main per 15 minuti. I riferimenti sono risolti tramite UUID attivo o nome esatto univoco, senza approssimazioni. La conferma passa il piano già preparato a una sola trasformazione di dominio, verifica la revisione del workbook e usa il salvataggio esistente con temporaneo, rilettura, backup, sostituzione e rollback. Nessuna scrittura avviene durante anteprima o annullamento e i contenuti finanziari non vengono loggati.

Il preflight limita deterministicamente l’espansione ZIP ma non sostituisce la validazione Zod, i limiti di cardinalità o il controllo dei fogli dopo l’apertura. L’isolamento dell’intero parsing in un worker/processo terminabile è stato valutato in M9: richiederebbe spostare caricamento, migrazione, riparazione e trasferimento del modello oltre un nuovo confine privilegiato. I limiti preventivi e i budget sintetici coprono gli attacchi ZIP noti senza tale complessità; resta possibile un’amplificazione CPU/heap del parser XML entro i limiti ammessi. Un processo terminabile va riesaminato se benchmark sintetici multipiattaforma mostrano che questi limiti non mantengono il caricamento entro il budget previsto. Aprire comunque soltanto file ContaMì provenienti da fonti affidabili.

- M43 porta lo schema a v16 aggiungendo alle ricorrenze solo `shared`, `sharedPaidBy` e `sharedOwnerRatio` (booleano, enum owner/partner, proporzione finita 0–1). La migrazione v15 non inventa condivisioni o modifica importi, Transazioni e quote esistenti; usa il salvataggio protetto con backup. I quattro comandi per creare/collegare ricorrenze da spese passano dal canale `execute` già validato: input limitati, date ISO, frequenza chiusa, termine non anteriore alla prima scadenza, conto compatibile e rifiuto di una seconda occorrenza confermata. Il piano e tutti i collegamenti sono validati in memoria e salvati atomicamente. La prima spesa viene collegata tramite UUID espliciti, senza deduzioni da descrizione o importo. Quote e pagante del piano aggiornano solo pianificazioni; i saldi, la stampa e la chiusura mensile escludono le condivisioni pianificate. Il rollover conserva le pendenze effettive senza riferimenti a Transazioni archiviate e mantiene le nuove pianificazioni condivise. Nessuna nuova capacità IPC, rete, segreto, percorso o log finanziario.

La revisione M43 rende visibili le condivisioni previste senza trasformarle in debiti: la classificazione usa entrambe le direzioni dei collegamenti UUID espliciti, senza deduzioni dai testi. Il Totale filtrato include tutte le righe visibili e indica la quota pianificata, mentre saldo, importo e numero di spese saldate escludono le previsioni; le somme sono riconciliate al centesimo. Conferma usa la Transazione esistente e il comando `updateTransaction` già validato con la data effettiva scelta dall'utente. Non conferma il rimborso del partner. Il saldo mensile e la stampa restano limitati alle spese confermate. I reset dei filtri e i riepiloghi sono proiezioni locali in lettura; nessuna nuova capacità IPC o di rete. Il conteggio delle rate sull’intera durata è calcolato da frequenza, prossima scadenza, termine, residuo esplicito e conferme collegate, senza generare Transazioni oltre l’anno né scrivere valori dedotti nel workbook. I piani senza residuo e termine restano esplicitamente non disponibili. Il blocco di chiusura/cancellazione diretta dei piani Automobile rimane nel dominio; il testo di aiuto non modifica questa regola.

### 7. Salvataggio, backup e conflitti

- Il nuovo workbook viene scritto in un file temporaneo nella stessa cartella.
- ContaMì lo rilegge e verifica fogli critici prima di sostituire il file attivo.
- La sostituzione usa rename e un file di rollback quando la piattaforma non consente la sovrascrittura diretta.
- Prima della sostituzione viene creata una copia esclusiva in `.contami-backups/by-workbook/<SHA-256 del nome>/<nome-workbook.xlsx>`. Si ruotano soltanto i file regolari con il formato data/UUID in quella sottocartella, fino a 10 copie. Le directory di backup gestite devono essere directory reali. I backup legacy nella radice di `.contami-backups` restano disponibili per il recupero e sono esclusi dalla nuova rotazione. L’identità identifica il file per cartella e nome esatto; rinominare o spostare il workbook avvia una nuova serie di backup. L’impronta SHA-256 del backup deve coincidere con la revisione caricata, altrimenti il backup incompleto viene rimosso e il commit viene bloccato.
- La riparazione automatica degli UUID modifica in posto soltanto le celle necessarie e il timestamp tecnico, scrive un temporaneo, rilegge le celle corrette, crea un backup e usa la stessa sostituzione con rollback. Un file già corretto non viene riscritto alla riapertura.
- La migrazione di schema e la riconciliazione dei movimenti patrimoniali possono aggiungere campi o righe mancanti e quindi riscrivono il workbook canonico tramite il normale salvataggio temporaneo, rilettura, backup e sostituzione con rollback. Sono idempotenti: un workbook già migrato e riconciliato non viene riscritto; corrispondenze multiple o conflittuali vengono soltanto segnalate.
- Un cambio tariffa è una sola trasformazione di dominio: prima del salvataggio valida importo, decorrenza mensile, unicità e invarianza delle tariffe già confermate; modifica in posto soltanto pianificazioni interessate e relativi record collegati. Il renderer mostra un conteggio calcolato sulla copia validata, mentre il main ricontrolla la revisione del workbook e riusa temporaneo, rilettura, backup e rollback. Annullare l’anteprima non invia comandi e non scrive file.
- Anche il salvataggio Automobile+finanziamento attraversa un unico comando IPC tipizzato e una sola trasformazione `FinanceData`; non introduce percorsi, canali o capacità del renderer. Un errore di validazione lascia invariata la copia autorevole e quindi non avvia alcun salvataggio parziale.
- I nuovi comandi atomici Immobile/Automobile con condivisione attraversano lo stesso canale `execute` già tipizzato e validato. Non aggiungono IPC, percorsi, accesso al filesystem o rete; un payload non valido viene rifiutato prima della mutazione e non può lasciare record parzialmente collegati.
- Il bundle M29 Correzione/ISIN attraversa lo stesso `execute`: l’intera `FinanceData` viene prima trasformata e validata in memoria, quindi salvata con controllo revisione, temporaneo, rilettura, backup e rollback. Annullamento, errore e modifica esterna lasciano invariati sia la correzione sia l’ISIN.
- Dimensione, timestamp e impronta SHA-256 vengono catturati tramite un handle locale stabile dopo apertura e salvataggio. Il contenuto viene ricontrollato prima del backup e ancora immediatamente prima della sostituzione; qualunque differenza, anche a dimensione e timestamp invariati, blocca il commit e richiede la riapertura del workbook.
- Il commit usa un sidecar `.<nome-workbook>.contami.lock` creato in modo esclusivo e limitato a 4 KiB. Contiene soltanto versione, UUID casuali del proprietario/lease e tempi di acquisizione/scadenza, mai il percorso completo o dati finanziari. La lease dura cinque minuti ed è verificata prima delle mutazioni: un lock attivo blocca un secondo writer, uno scaduto richiede conferma esplicita nel renderer prima che il main rimuova esclusivamente quel sidecar e ricarichi il workbook. Lock malformati recenti sono trattati come attivi; diventano recuperabili soltanto dopo la stessa finestra temporale.
- La M50 distingue la data effettiva di addebito (anche futura) dalla competenza e dal testo. Il calcolo della liquidità e il consuntivo usano soltanto le date fino al 31 dicembre dell’anno attivo. Le registrazioni successive sono copiate una sola volta con UUID, importi, note e riferimenti esistenti, prima della rigenerazione delle ricorrenze; i collegamenti incoerenti bloccano la chiusura senza scritture. Le voci future condivise, immobiliari, Automobile e investimento conservano i dati collegati; il vecchio workbook resta byte per byte invariato. Si mantiene lo schema v16 e il canale IPC esistente; soltanto un codice di errore tipizzato privo di dati finanziari viene aggiunto.
- Il passaggio d’anno usa il selettore nativo e scarta ogni nome finale già occupato, per il workbook e per l’eventuale mirror, compresi link simbolici e directory. Il workbook viene riletto e confrontato con i dati attesi in una directory temporanea accanto alla destinazione. In modalità Numbers, lo script riapre e controlla i fogli `Overview` e `Transactions` della nuova copia prima di pubblicarla.
- La creazione dei nomi finali usa collegamenti fisici esclusivi sullo stesso volume e quindi rifiuta anche un file apparso dopo il controllo. L’operazione verifica i lock cooperativi su sorgente e nuovo workbook e confronta l’hash della sorgente prima e dopo la creazione. Le impostazioni vengono sostituite atomicamente dopo la convalida dei file e la pulizia temporanea. L’aggiornamento in memoria segue la scrittura delle impostazioni. Una seconda richiesta simultanea viene respinta.
- La coppia Excel/Numbers richiede due creazioni distinte. Una collisione tardiva sul mirror, un errore delle impostazioni o un errore di pulizia può lasciare una nuova copia già pubblicata, conservata per il recupero. Fino alla sostituzione delle impostazioni l’anno precedente rimane attivo. Si può riprovare con un nome libero. Un arresto o errore di pulizia può lasciare la directory nascosta `.contami-rollover-*`. Servono una cartella scrivibile e un filesystem con supporto ai collegamenti fisici.
- Il PDF immobile non è un salvataggio finanziario: viene scritto soltanto dopo un dialogo nativo, con estensione `.pdf`, limite di 50 MiB, temporaneo nella stessa cartella, rilettura byte-per-byte e controllo delle firme `%PDF`/`%%EOF`. Se sostituisce un PDF esistente già confermato dal dialogo, una copia di rollback laterale protegge il file fino alla rinomina riuscita; né PDF né rollback entrano in `.contami-backups`.
- Se all’avvio il percorso ricordato non esiste più (`ENOENT`), ContaMì non crea né sovrascrive file: rimuove soltanto il collegamento obsoleto dalle preferenze, usa uno stato vuoto in memoria e richiede di aprire o creare esplicitamente un workbook. Errori di schema, struttura ZIP o limiti non vengono confusi con un file mancante: il percorso resta nelle preferenze, il file non viene modificato e la UI entra in stato non configurato con un messaggio di recupero, impedendo che lo stato vuoto possa essere salvato sopra il file rifiutato.

Per i salvataggi ordinari, il secondo hash restringe ma non elimina una gara nel brevissimo intervallo tra l’ultima verifica e `rename`: i programmi esterni non rispettano il lock cooperativo ContaMì. Evitare quindi modifiche simultanee in Excel/Numbers. Il backup della revisione verificata e il rollback restano il percorso di recupero.

### 8. Adapter Numbers

- Disponibile solo su macOS quando è rilevato il bundle `com.apple.Numbers`, nei percorsi standard di **Numbers** o **Numbers Creator Studio** dentro `/Applications` o `~/Applications`.
- I percorsi sorgente/destinazione devono essere assoluti e avere estensione prevista.
- `/usr/bin/osascript` viene invocato con `execFile` e argomenti separati, senza shell interpolation.
- Timeout 60 secondi e buffer output 64 KiB.
- La copia è prodotta in un percorso temporaneo e sostituita con rollback; in caso di errore il sidecar `.xlsx` resta la copia sicura.

macOS può chiedere il permesso di controllare Numbers. L’utente deve concederlo consapevolmente. L’adapter non è disponibile né emulato su Windows.

### 9. Preferenze, segreti e logging

- `settings.json` contiene solo lingua, tema, formato e percorsi; non contiene dati finanziari completi o segreti.
- Il file viene scritto atomicamente e con modalità `0600` sui sistemi POSIX. Su Windows valgono le ACL della cartella dati utente.
- Configurazione assente/corrotta produce valori sicuri di default; il workbook non viene cancellato.
- L’app non crea log applicativi persistenti e non stampa contenuti finanziari.
- Nessun keychain è necessario perché la versione corrente non usa segreti.

### 10. Protezione locale e cifratura

I workbook e i backup sono file normali non cifrati dall’app. La riservatezza dipende da permessi del filesystem, FileVault/BitLocker, blocco sessione e politiche di backup/sincronizzazione dell’utente. Non memorizzare il file in servizi cloud non approvati e non condividerlo senza una protezione adeguata.

### 11. Landing pubblica

La landing pubblica è un artifact web statico separato dall’app desktop ed è disponibile all’origine canonica `https://contami.glaucosilvestri.it/`. Il contenuto versionato sotto `docs/` non viene incluso in `app.asar` e non modifica CSP, blocchi di rete o capacità del renderer Electron. Il sito carica soltanto HTML, CSS, JavaScript, immagini e video dalla propria origine; non usa CDN, font remoti, analytics, telemetria, cookie, backend o chiamate API. I soli collegamenti esterni portano, su azione dell’utente, al sito principale `https://glaucosilvestri.it/`, al repository, alla licenza, alla pagina GitHub `releases/latest` e al manuale italiano o inglese versionato nello stesso repository. L’override manuale della lingua conserva esclusivamente `it` o `en` in `localStorage`; in assenza di override la lingua viene derivata da `navigator.language`, usando italiano solo per codici che iniziano con `it`. La stessa lingua determina il collegamento a `ISTRUZIONI.md` o `INSTRUCTIONS.md` senza richieste automatiche verso GitHub.

Screenshot e dimostrazioni della landing devono contenere esclusivamente dati sintetici e non possono mostrare percorsi completi, workbook privati o informazioni identificative. I poster PNG coprono IT/EN e tema chiaro/scuro; le GIF di produzione restano sorgenti locali ignorate da Git e vengono pubblicate come MP4 H.264 ridimensionati e caricati con `preload="none"`. La validazione automatica controlla parità dei dizionari, asset richiesti, CSP, origine canonica personalizzata, assenza di indirizzi pubblici alternativi, percorsi relativi e budget massimo dei video. GitHub Pages pubblica direttamente `main` + `/docs` in modalità branch, senza workflow di deploy versionato nel repository; `.nojekyll` evita elaborazioni Jekyll. Tutto ciò che entra in `docs/` è quindi contenuto pubblico, mentre specifiche e note di manutenzione restano in `documents/`.

### 12. Dipendenze e supply chain

C42 combina le PR Dependabot #131–#135: React/React DOM 19.3.1, Playwright 1.64.1, ESLint 10.13.0, electron-builder 26.18.0 e typescript-eslint 8.72.0. I due requisiti diretti Playwright sono allineati alla stessa versione. Il grafo bloccato contiene soltanto le modifiche delle cinque PR; permessi, rete dell'app, IPC, persistenza, schema v15, allowlist npm e workflow restano invariati. Le verifiche sul changeset combinato e sul packaging sono registrate in C42 di `PLAN.md`; quelle remote precedono il merge e richiedono prima l'approvazione del commit locale. La release correttiva `1.26.1`, richiesta dal proprietario, richiede artifact macOS/Windows e checksum verificati prima della distribuzione.

- `package-lock.json` rende riproducibili le versioni installate con `npm ci`.
- L’audit npm è eseguito localmente e in CI senza ignorare le vulnerabilità moderate; al 2026-09-29 riporta 0 vulnerabilità note. M31 ha sostituito le versioni transitive vulnerabili di `undici` con `6.29.0`, `7.30.0` e `8.11.2`, risolvendo `GHSA-3wwx-pv8p-q78v`, e ha aggiornato in modo compatibile il grafo bloccato.
- Gli script di installazione sono negati per default da npm 11; la allowlist versionata consente soltanto `esbuild@0.28.2` ed `electron-winstaller@5.4.0`, necessari alla build e al pacchetto Windows.
- Sviluppo, CI e packaging usano Node.js 24 LTS dalla versione 24.15.0. `.node-version` è la fonte unica della baseline; il preflight verifica che soddisfi `engines`, i requisiti delle dipendenze dirette e le configurazioni CI/documentali. `jsdom` 30.1.2 usa la stessa baseline.
- Dependabot, dal file `.github/dependabot.yml` ripristinato il 23/11/2026 dopo la rimozione del 18/11/2026 (`7516bdb5`), controlla npm e GitHub Actions una volta al mese. Le major di Electron sono ignorate. Tutte le Actions usate da CI e release restano fissate a commit SHA verificati nei repository ufficiali.
- CI esegue document hygiene, lint, typecheck, test, build, Playwright a 1080 px e audit su macOS e Windows.
- Le release su tag sono costruite da GitHub Actions, ispezionano il contenuto effettivo di `app.asar`, avviano l’eseguibile unpacked, installano il DMG/NSIS in un’area temporanea della piattaforma di build, verificano avvio e rimozione e includono checksum SHA-256.

La manutenzione C39 aggiorna soltanto `lucide-react` a 1.57.0, `@types/node` a 26.6.5 e `typescript-eslint` a 8.71.2 nel manifest e nel lockfile. `npm ci`, preflight, 333 test, CSP, 18 test Playwright, audit con 0 vulnerabilità, ispezione `app.asar` e smoke del pacchetto macOS unpacked sono passati localmente; schema workbook, IPC, permessi e rete dell'app restano invariati. La CI su push e PR #130 è verde su macOS e Windows. Un workflow senza tag ha superato packaging, ispezione e smoke installato su entrambe le piattaforme e caricato due artifact; il job di pubblicazione è stato saltato. Restano da verificare la CI di `main` e il checkpoint dopo il merge approvato.

Verifica M33 del 2026-10-07: le segnalazioni sulla catena di sviluppo `electron-builder → @electron/get@3 → got/cacheable-request/http-cache-semantics` e su `global-agent/roarr/sprintf-js` sono eliminate dal lockfile con l'override di `@electron/get@^5.1.0`; `source-map-js@^1.2.2` risolve un ulteriore advisory. `npm ci`, audit con 0 vulnerabilità, build, ispezione `app.asar`, CI e smoke dei pacchetti macOS/Windows sono passati. Il runtime dell'app non ottiene nuove capacità di rete, IPC o accesso ai workbook.

In M34, Electron 44 richiede macOS 13 o successivo. La configurazione del bundle imposta `minimumSystemVersion: "13.0"` per dichiarare questo limite anche nei metadati macOS; la precedente release `v1.22.2` usa Electron 43 e resta disponibile per macOS 12. Non vengono usate le API clipboard o certificati client cambiate in Electron 44, né vengono ampliati sandbox, preload, IPC, CSP o rete. Packaging e smoke macOS/Windows sono passati prima dell'integrazione.

La manutenzione M38 combina i sei PR Dependabot #123–#128 su un lockfile unico: aggiorna Lucide e gli strumenti di lint, tipi e test senza nuovi permessi, canali IPC, rete applicativa o accesso ai workbook. Gli SHA di setup-node 7.1.0, upload-artifact 7.0.2 e download-artifact 8.0.2 corrispondono ai tag ufficiali. L’installazione pulita con Node 24, preflight, 333 test, build, CSP, 18 test Playwright, packaging macOS ARM64 con ispezione `app.asar`, smoke unpacked/installato e audit a zero vulnerabilità sono passati in locale; la CI combinata macOS/Windows è verde su push e PR #129. Un workflow Release senza tag ha superato packaging, ispezione, smoke unpacked/installato e upload di due artifact su macOS e Windows; il job di pubblicazione è stato saltato. `download-artifact` nel job di pubblicazione resta da verificare al prossimo rilascio versionato.

La release 1.23.0 distribuisce il runtime Electron 44 e le dipendenze di sviluppo verificate in M33–M36 senza modificare schema workbook v14, confini IPC o capacità dell'app. Il limite macOS 13 è presente nei metadati del bundle, nella landing, nei manuali e nelle note di release. Sul commit taggato, packaging e smoke macOS/Windows sono verdi; i sei pacchetti e il manifesto scaricati coincidono con SHA-256, dimensioni e digest GitHub.

Rischi residui: alcune catene transitive di `exceljs` ed `electron-builder` includono pacchetti deprecati pur senza vulnerabilità note correnti; vanno rivalutate con gli aggiornamenti upstream. La Action `softprops/action-gh-release@v3.0.4` è fissata a un commit verificato e usa nativamente Node.js 24. TypeScript 7 resta escluso finché non viene valutato come migrazione dedicata; Electron 44 e Vitest 5 sono stati verificati e integrati. Gli artifact sono deliberatamente generati senza certificati, firma ad-hoc del bundle o notarizzazione. Bundle, metadati tecnici ed eseguibile macOS usano il nome ASCII `Contami` per evitare un crash del runtime unsigned su Apple Silicon; logo, titolo e UI mantengono il marchio `ContaMì`. Lo smoke test locale del bundle ARM non firmato, con Hardened Runtime predefinito, è riuscito. Gatekeeper richiede comunque l’approvazione esplicita in Privacy e Sicurezza e Windows può mostrare SmartScreen o bloccare l’app con Smart App Control. Checksum e istruzioni riducono il rischio operativo, ma non sostituiscono l’identità crittografica del produttore.

### 13. Verifiche implementate

- unit test per comandi, catalogo tasse e relativi vincoli, saldi separati di conti/Casse, trasferimenti interni neutri, compatibilità metodo-conto, aggregazioni di consumi/condominio/automobili, finanziamento Automobile atomico e univoco, divisione automatica 50/50 di spese Immobili/Automobile con arrotondamento e rimozione sincronizzata, classificazione/ciclo di vita delle rate, indicatori di perdita, trend e quattro componenti del capitale di investimenti/pensioni, ISIN e Correzioni atomiche prive di Transazione, rendimenti Modified Dietz e locativi con copertura/lacune/valute/aggregati, risultato complessivo e storico quote, patrimonio esclusi immobili, competenza/incasso delle rate di affitto, variazioni tariffarie future e storico confermato, rollover, migrazione v1–v14→v15, propagazione del conto e sincronizzazione bidirezionale/cancellazione di Versamenti/Liquidazioni;
- integrazione round-trip workbook, hash con dimensione/timestamp invariati, destinazione creata in concorrenza e controllo file modificato esternamente;
- gare controllate tra writer, modifica nella finestra pre-`rename`, lock attivo/scaduto/malformato e recupero esplicito dopo crash;
- preflight ZIP a lettura limitata con limiti separati per file, entry, directory centrale, espansione e rapporto; corpus sintetico per troncamenti, duplicati, percorsi anomali, archivi annidati, metadati incoerenti e mutazioni con seed riproducibile; rifiuto integrato prima di ExcelJS e regressione dei workbook v1/v2 migrabili;
- integrazione del recupero all’avvio quando il workbook ricordato è stato spostato o cancellato;
- test impostazioni atomiche e validate;
- test delle tuple IPC, inclusi argomenti inattesi e payload non validi;
- test strutturali e round-trip degli otto template, cataloghi presenti/assenti, intervalli denominati, fogli protetti, limite di 5.000 righe, assenza di formule/link e dialogo che non espone il percorso;
- preflight dei workbook con corpus interamente sintetico per troncamenti, archivi annidati, zip bomb, duplicati, traversal, cifratura, ZIP64 e metadati locali/centrali incoerenti; mutazioni seeded riproducibili e budget di rifiuto prima di ExcelJS;
- test del focus intrappolato/ripristinato nelle modali e riduzione del movimento;
- budget prestazionale su 25.000 transazioni, 1.200 immobili e 1.200 investimenti sintetici;
- lint, typecheck e build separata main/preload/renderer;
- controllo automatico della baseline Node.js rispetto a `engines`, dipendenze dirette, CI e documentazione;
- audit dipendenze;
- verifica Playwright riproducibile IT/EN, chiaro/scuro, focus e assenza di overflow a 1080 px, oltre al collaudo visivo esteso delle viste;
- rendering indipendente di un workbook sintetico, senza dati dell’utente;
- controllo CI che impedisce di tracciare `sources/`, `.numbers`, `.xlsx`, chiavi e certificati.
- ispezione di `app.asar` e delle risorse effettive, più installazione, avvio e rimozione automatica del DMG/NSIS su runner macOS e Windows.
- validazione statica della landing bilingue, dell’origine canonica personalizzata, dei percorsi relativi, della CSP, dei media localizzati e dell’assenza di dipendenze web remote.
- controllo M11 dei sorgenti renderer contro attributi e mutazioni `style`, verifica distinta delle policy sviluppo/produzione, controllo dell’HTML compilato e della CSP effettiva dentro `app.asar`; Playwright conferma grafici SVG dinamici, temi IT/EN e assenza di violazioni CSP.
- test M25 per aggregazioni mensili/annuali, quote riconciliate, previsioni, valori di mercato, limite del dettaglio, escaping HTML, tuple IPC, mancata esposizione del percorso, verifica/sostituzione PDF e dialogo UI bilingue.
- test M40/M41 sintetici per aggregazioni di posizioni finali, valute separate, consuntivi dopo rollover, risultati e rendimenti, limiti del dettaglio, HTML con escaping, tuple IPC strette, annullamento e rollback PDF; regressione M40, ispezione visiva di un PDF pensione e controllo UI IT/EN in tema chiaro/scuro a 1080 px. Il pacchetto macOS arm64 M41 è stato ispezionato e avviato localmente; CI e artifact Windows/macOS della release restano gate di pubblicazione.

### 14. Risposta a incidenti e recupero

1. Chiudi ContaMì e le app che usano il workbook.
2. Copia il file sospetto senza modificarlo.
3. Recupera l’ultimo backup valido da `.contami-backups` o il workbook dell’anno precedente.
4. Verifica il checksum dell’installer e reinstalla da una release privata ufficiale se sospetti una manomissione.
5. Non allegare workbook reali a issue o log pubblici; usa una riproduzione sintetica.

### 15. Miglioramenti pianificati

- M11 è completata: la CSP di produzione nega stili inline e connessioni; l’unica eccezione `unsafe-inline` è limitata agli elementi di stile iniettati dal server Vite di sviluppo, mentre `style-src-attr 'none'` resta sempre attivo.

La cifratura applicativa non è pianificata: resta una decisione futura senza milestone o versione assegnata. Sarà rivalutata soltanto se una soluzione standard conserverà interoperabilità e recupero con Excel e Numbers; nel frattempo sono raccomandati FileVault/BitLocker, permessi del filesystem e backup protetti.

La firma Developer ID/notarizzazione macOS e Authenticode Windows non è una milestone pianificata in assenza delle relative credenziali. Le build restano non firmate e accompagnate da checksum e istruzioni Gatekeeper/SmartScreen. Non sono pianificate integrazioni web o dati di mercato: il blocco della rete resta invariato.

---

## English

### 1. Purpose and operating model

ContaMì is a local-first desktop app for personal financial data. Its primary trust boundary is the user’s computer: it reads and writes only a workbook selected through native dialogs and a small preferences file. There is no backend, account, telemetry, advertising, analytics, or built-in cloud sync.

The workbook is authoritative. In-memory data is a validated copy used for calculations and UI; each valid command produces a newly verified workbook before replacement.

### 2. Protected assets and threats

Protected assets include financial records—including investments, private pensions and compartments, household consumption, vehicles, the property-tax catalog, catalog snapshots embedded in import templates, and generated property-owner reports—workbook/backup/report paths, schema and annual-summary integrity, preferences, and release artifacts. ContaMì does not collect credentials, passwords, PINs, tokens, or API keys.

Threats considered include malformed `.xlsx` input, a compromised renderer attempting privileged access, concurrent external edits, interrupted saves, formula injection, invalid paths/oversized files, unexpected navigation or network access, and supply-chain compromise. A compromised operating system, same-user malware, or unlocked physical access remains outside what the app alone can defend.

### 3. Privilege separation

- Electron enables context isolation, disabled Node integration, sandboxing, web security, and no insecure content.
- The preload exposes only a frozen, minimal ContaMì API—never raw IPC, Node.js, or generic filesystem methods.
- IPC uses a centralized allowlist. Every call must originate from the authorized window's main frame and currently loaded URL; Zod validates argument tuples, arity, and payloads, and errors are redacted. M10 recovery accepts no argument or path and can remove only the configured workbook’s already-expired lock.
- File paths come only from native main-process dialogs. For templates, property reports, investment reports, and pension reports, the renderer sends only validated options and receives only cancellation state and file name, never the complete path.
- Main, preload, domain, persistence, settings, and renderer remain separate modules.
- A single application instance is allowed. During commit, a per-workbook cooperative lock also prevents separate ContaMì processes or copies from saving the same revision concurrently.

### 4. Network and active content

Production Electron sessions cancel HTTP/HTTPS and WS/WSS requests. The production CSP allows only local scripts, stylesheets, images, and fonts; `style-src-attr 'none'` rejects style attributes, `connect-src 'none'` rejects connections, and objects, base URLs, form submissions, and frames are disabled. Development adds only `style-src-elem 'unsafe-inline'` for Vite-injected styles and the local Vite connection; style attributes remain denied. Popups, webviews, external navigation, navigable drag-and-drop, renderer downloads, permission requests, and permission checks are denied. No remote font, image, script, or analytics endpoint is loaded.

Patch 1.22.1 makes the TypeScript extension explicit for the CSP import used only by the Vite configuration and enables the matching `noEmit` type check. The standard and native loaders load the same function; the policy, production renderer, privileges, and network capabilities do not change.

Themes, bars, and dynamic charts need no inline styles: the theme uses a `data-theme` attribute with local classes, while local SVG charts use validated geometry and presentation attributes, monotone curves, local gradients and comparison colours, responsive dimensions, and local-stylesheet animations that honor `prefers-reduced-motion`. Recharts, which generated runtime styles, has been removed. Source scanning, production-HTML validation, and `app.asar` inspection prevent style attributes or a broader policy from being reintroduced.

Property, investment, and pension reports are rendered in a short-lived hidden sandboxed window with Node integration and JavaScript disabled, no preload, denied popups/navigation/permissions, and a report-specific CSP that permits only the generated document, inline print CSS, data images, and local system fonts. Every user-supplied value is HTML-escaped before insertion. The window is destroyed after printing, PDF generation, cancellation, or failure.

### 5. Data and workbook validation

Schema v18 stores UUIDs, a Residence property, ordered periods within one calendar year, reading date, measurement type, and finite amounts between €0 and 10¹² at cent precision in `Property Heating Readings`. Finance commands require a date and a type for new or edited readings. The residence periods are checked for overlaps. The optional split requires both shares and their sum must match the total. Migration from v16 creates an empty table. Migration from the first v17 preview preserves the amounts and expands each year to its full period, leaving the reading date and type absent. Saves follow the existing reread, revision and backup checks. Rollover copies readings for properties retained in the new workbook. The local property PDF can include these informational costs.

Zod validates UUIDs, ISO dates, timestamps, enum values, text length, finite amounts, share reconciliation, and collection limits. Only absolute `.xlsx` paths up to 4,096 characters and compressed files up to 250 MiB are accepted. Before ExcelJS, an isolated read-only ZIP preflight reads only the tail, central directory, local headers, and any data descriptors—never entry payloads—and permits at most 4,096 entries, a 4-MiB central directory, 1,024-byte names, 16-KiB extra fields, 4-KiB comments, 256 MiB total uncompressed data, 128 MiB per entry, and a 200:1 ratio. Imported templates use the same engine with a stricter profile. The preflight rejects truncation, multidisk/ZIP64 archives, encryption, unsupported flags or compression, empty/absolute/traversal/control-character paths, normalized case-insensitive duplicates, overlapping offsets, inconsistent central/local metadata or data descriptors, missing required OOXML parts, nested archives, macros, ActiveX, embedded objects, and external links. Renderer-visible failures distinguish unsafe structure from resource limits with redacted codes containing no paths or content. Required sheets, `_Meta`, and schema version must then validate. Schema v14 retains explicit UUID links between Transactions and mirrored property, vehicle, shared-expense, investment, and recurring records; `dueDate` keeps the due period separate from the Transaction’s actual date and is mirrored to linked property entries. `Recurring Rate Changes` stores only its UUID, recurring-item UUID, a positive finite amount, and an effective date normalized to the first day of a month; orphan references and two changes in the same month are rejected. `Accounts` stores both accounts and cash registers; only a cash register may reference a same-currency, non-cash default funding account. A neutral internal transfer requires distinct, date-available, same-currency source and destination accounts and applies opposite balance effects while remaining outside income/expense actuals. The funding account is a UI suggestion only and never authorizes an automatic movement. Domain propagation keeps linked records synchronized, cascade deletion removes dependants, and in-use catalogs return `ENTITY_IN_USE`.

Vehicle financing reuses `Vehicles`, `Recurring Items`, `Recurring Rate Changes`, `Transactions`, and `Vehicle Entries` without adding persistent fields. One validated command saves vehicle and plan together, requires an expense installment with category, method, account/cash register, and either remaining installments or an end date, synchronizes the plan name with the vehicle, and rejects two active plans for one `vehicleId`. Each occurrence retains one Transaction↔Vehicle Entry UUID pair classified as `installment`; import and rollover do not carry a plan whose vehicle is missing or excluded. Closing/reopening a vehicle removes/regenerates planned rows only. Permanent deletion is rejected once confirmed Transactions, entries, or annual history exist; an unused plan can be removed, while a plan with confirmed/rate history is logically closed and retained.

M28 Vehicle-entry suggestions are pure transformations of already validated `FinanceData`. Distance uses only one unambiguous earlier reading for the same vehicle or the latest unambiguous historical `closingOdometer`; litres derive only from positive finite amount and unit price. Bounds and rounding prevent negative, infinite, or out-of-schema values. Override and automatic-mode state are ephemeral renderer concerns, while the workbook stores only existing v11 fields. The fuel-type dropdown persists local codes or an empty field and adds no formulas, IPC capability, or network access.

M29 stores an ISIN only on the `Investment` position as an optional uppercase-normalized value limited to the 12-character ISO 6166 structure, including an alphabetic prefix and locally verified check digit. It does not uniquely identify a position and duplicates are accepted; no external service is queried. The Correction dialog uses one typed command that validates the Correction and ISIN together and updates both in the same in-memory transformation; failure leaves the movement and position unchanged. No IPC channels, paths, logs, or renderer privileges are added.
M30 stores optional unit quantities in `Investment Entries`: Contributions/Liquidations accept only positive finite quantities up to one trillion and eight decimals; `unit_snapshot` requires a zero amount, non-negative quantity, and no Transaction fields. Schema v14 rejects duplicate observations on one date and negative holdings after a known baseline. The first confirmed Contribution with units establishes a zero baseline only when no earlier unquantified movements, valuations/corrections, or annual summaries indicate an existing position; validation rejects negative holdings from this baseline too. A monetary row without units makes subsequent holdings unknown until a new observation, without filling historical gaps. One command atomically saves an investment, optional opening Contribution, and unit observation in validated memory; the observation creates no Transaction and changes no capital, liquidity, countervalue, or returns. Rollover carries only a known unit balance as a new opening observation. The v12→v13 migration uses the existing temporary save, reread, backup, and rollback. Overall result is a pure projection distinct from period Modified Dietz returns. IPC, preload, CSP, and networking remain unchanged.

M32 adds `Property Water Readings` to schema v14 for residences only. UUIDs, a same-year period, date, mode, finite non-negative quantities up to one billion cubic metres, and two-decimal costs are validated; overlapping periods and decreasing progressive readings without a new cycle are rejected. Progressive consumption is derived only from a compatible prior reading or annual closing meter; first readings, replacements, and gaps retain partial coverage. These rows have no category, method, account/Cash register, or `transactionId`, and commands change only the dedicated collection. Separate `Property History` fields, charts, and a statistical report section expose quantities and costs without changing income, expenses, liquidity, net worth, or condominium instalments. Migration v13→v14 keeps readings empty, preserves `waterCubicMeters`/`waterCost` as autonomous cold water, and initializes new aggregates as unknown. Existing verified save, backup, rollback, Numbers copy, IPC, preload, CSP, and network blocks remain unchanged.

Automatic sharing for generic Property and Vehicle expenses reuses the existing tables without adding feature-specific fields. Separate Zod commands accept the option only for positive eligible monetary entries; one domain transformation then creates or updates the explicitly linked entry↔Transaction↔Shared Expense triad with an initial 50/50 split. Clearing the option removes only the linked Shared Expense, while changing an entry to a valuation also removes any monetary link that is no longer valid.

Liquidity includes opening balances for accounts and cash registers and accepts movements only within each opening/closing interval. Summaries are pure domain transformations: they attribute each effect to the account or cash-register group, exclude opening balances from a balance whenever the UI applies at least one filter, and keep separate absolute unfiltered totals from the beginning of the year through today, including each group’s opening balances. They add no data, IPC, or persistence. New cash-payment records accept cash registers only; other payment methods accept non-cash accounts only. An imported historical movement that predates the account interval may be corrected only when its investment, date, method, and account/cash-register references remain identical to the already validated record; method existence, currency, and account/method compatibility are checked again, and the movement stays outside liquidity. Any newly introduced temporally invalid reference remains rejected. On load, a missing reference is assigned only when exactly one account is compatible with payment method, currency, and date; ambiguous cases and cash records with no cash register remain unchanged and are reported. Version 1–13 data is deterministically migrated in memory and fully validated as v14 before save. The v6→v7 migration adds destinations, funding references, and linked-record account fields by propagating explicit or unique references only; the v7→v8 migration adds due dates to planned occurrences and never guesses the period of confirmed historical receipts; v8→v9 adds an empty rate history without changing base amounts, Transactions, or linked records; v9→v10 expands only the accepted Investment Entry kinds; v10→v11 adds annual-return fields and leaves non-reconstructible history empty; v11→v12 adds the optional `isin` field and leaves it absent on existing positions; v12→v13 adds optional `quantity` to `Investment Entries` without inventing older unit holdings; v13→v14 adds empty condominium-water readings and aggregates without reinterpreting autonomous water. Liquidity follows the actual Transaction date, while rent status follows `dueDate`. The same idempotent, backed-up repair closes active installment plans already at zero and removes only their obsolete planned rows.

Pensions and compartments reuse the schema-v14 Investments tables. The technical `pension` type is reserved and protected against editing/deletion. Countervalue, net invested capital, and the four movement components apply confirmed rows only, excluding valuations and planned Transactions; domain selectors separate investments from pensions and aggregate active leaf positions only, preventing double counting. The `contribution_correction` and `withdrawal_correction` kinds require a positive amount and forbid category, method, account/cash-register, and `transactionId`; they change only the four summaries and reconciliation never creates a Transaction for them. Closed years use the aggregated `Investment History` as the canonical source; its earliest available Contribution total represents initial capital when rollover retained no earlier detail. Detailed property, investment, and vehicle history sheets store annual aggregates only; rollover retains Corrections separately because annual aggregates exclude them, while still-planned overdue rent instalments keep their original due period, Transaction UUID, newly validated internal links, and retained recurring items keep their rate histories.

M27 returns are pure, 240-month-bounded projections of the same validated `FinanceData`. Modified Dietz compares consecutive confirmed valuations over the actual interval between their dates and uses only intervening confirmed Contributions and Liquidations; the first opening Contribution is reclassified as full-weight opening capital, while planned rows and Corrections are excluded and non-positive/non-finite denominators or insufficient coverage create gaps. Rental yield uses `dueDate` competence, confirmed expenses, and existing commercial values. Groups, pension collectors, and the global Securities/Funds/Savings plans comparison sum leaf-position values and flows before applying the formula, deduplicate roots, reject mixed currencies, and never average percentages. Selecting monthly charts during the opening year and annual charts later, visually connecting across nulls, showing the arithmetic average, and placing tooltips above the plot only present already-derived results and neither fill nor persist missing data. Schema v11 adds only the ending-observation date, finite annual return, enumerated method, enumerated coverage, and partial-period status to `Investment History`; rollover derives them before monthly detail is discarded. After a v10→v11 migration, non-reconstructible persisted fields remain absent, but an annual estimate can be derived in memory from two consecutive closing summaries or reconstructible opening-year capital without inventing dates or rewriting history; a carried opening valuation does not become a measurement. Monthly points are not persisted, and IPC, preload, and networking are unchanged. Rollover also assigns confirmed late rent to its due-year summary; backup, verification, rollback, and limits remain unchanged.

Investment and pension-compartment Contributions and Liquidations share a bidirectional UUID pair with exactly one transfer Transaction. On load, reconciliation first uses explicit references and then exact unique fingerprints only; it creates only the missing side, leaves ambiguous cases unchanged, and validates the complete `FinanceData` again before any write. When a corrected historical detail is covered by an annual summary, the same command applies only its Contribution/Liquidation delta to `Investment History`, keeping detail, chart, and summaries aligned without adding a field, schema version, or IPC channel. Property-excluded net worth and the four summaries are pure projections of validated `FinanceData`; they add no persistence, path, renderer capability, or network access.

After schema validation, loading checks UUID uniqueness within every identified table. Later occurrences of a duplicate UUID receive a new identifier without removing records, and bidirectional links are updated only when the match is unambiguous. If a copied reference is also ambiguous, the later copy remains in the workbook but is detached to prevent cross-record deletion or updates.

User strings are written as values, not interpolated into formulas. The loader never executes macros or formulas. ZIP expansion is now bounded before schema validation; those checks do not replace Zod and collection limits after parsing.

The M14 generator is separate from the authoritative workbook repository and never modifies that workbook. It accepts only one of eight allowlisted types and a supported language, uses only an absolute `.xlsx` destination selected by the native dialog, and prepares at most 5,000 rows. Each template contains one visible data sheet and two very-hidden protected technical sheets, type/version metadata, and named-range validation lists. It adds no cell formulas, macros, external links, or active content; it reopens the temporary output and verifies its signature, sheets, headers, and absence of formulas/links before replacement with rollback. Embedded catalogs come from already validated `FinanceData`; without a workbook, unstable UUIDs are omitted.

The importer accepts only native-dialog-selected `.xlsx` files and allowlisted v1, v2, or v3 template contracts recognized through exact versions and headers. Version 2/3 contracts explicitly include account/cash-register references and internal-transfer destinations; for v1 files without those columns, the domain resolves an account only when exactly one is compatible. Version 3 adds an optional `isin` to positions and compartments with the same local domain validation; v1/v2 invent no value. Before ExcelJS opens the file, it inspects the ZIP central directory and enforces limits on file size, entry count, expanded size, individual entries, and compression ratio; encryption, ZIP64, duplicate or traversal names, macros, macro/dialog sheets, ActiveX, embedded objects, and external links are rejected. After opening, it requires exactly the three expected sheets and states, signature, version, type, headers, and limits, and rejects every formula or active cell value.

The renderer receives only the base file name, counts, an aggregate amount, row/column error codes, and an opaque preview UUID; it receives neither paths nor commands. The validated plan stays in main-process memory for 15 minutes. References resolve only through an active UUID or an exact unique name, with no fuzzy guessing. Confirmation sends the prepared plan through one domain transformation, checks workbook revision, and reuses temporary save, re-read verification, backup, replacement, and rollback. Preview and cancellation perform no writes, and financial content is never logged.

M25 property reports are a read-only projection of already validated `FinanceData`. The main process uses the configured workbook copy and verifies its SHA-256 revision before aggregation. The renderer can request only one property UUID, one of two scopes, one supported language, two bounded display names, and either print or PDF export; it cannot provide HTML, formulas, paths, or arbitrary print options. Each detailed HTML table is capped at 2,000 rows while totals continue to cover the complete selected period. Forecasts include only validated planned property expenses due from the local current date through year-end; they do not mutate or confirm those records.

M40 investment reports use the same revision-checked, read-only workbook copy and local PDF pipeline. The strict IPC tuple accepts only an optional investment UUID, one of two scopes, `it`/`en`, and print/PDF. The main process rejects pension or unknown targets. It groups leaf positions by currency without conversions, excludes planned movements, and caps displayed detail at 2,000 rows per currency while calculating totals from all validated records. Report HTML, financial values, PDF bytes, and destination paths never cross the renderer bridge. No report path is persisted or logged; a user-selected PDF remains an ordinary local financial file and requires the same device and sharing protection as the workbook.

M41 pension reports share M40's pure calculations and PDF pipeline, with a separate narrow IPC channel and request contract for pension UUIDs. The main process rejects unknown and non-pension targets. Collector and all-pension totals include active final compartments only, separate currencies, and exclude planned movements. The document is generated read-only from a revision-checked copy, with HTML escaping and a restrictive CSP; the 2,000-row cap per currency applies only to detail. A saved PDF contains sensitive pension data and needs the same protection as the workbook.

A report explicitly selected for one compartment may also include a closed position. Collector and all-pension totals never add a collector to its compartments; they include active final positions only, and a collector with no compartments produces an empty state. Missing valuations, future periods, annuities, tax benefits, and unrecorded costs are not estimated. Overall result remains distinct from period return, and cash flows are not treated as gains.

M9 evaluated moving the whole parser into a terminable worker/process. That would require moving load, migration, repair, and model transfer across a new privileged boundary. The preventive limits and synthetic budgets cover known ZIP attacks without that complexity, so parsing remains in the main process for now. XML parsing can still amplify CPU or heap within the admitted expansion limits; a terminable process should be reconsidered if cross-platform synthetic benchmarks show those limits do not keep loading within budget. Workbooks should still come from trusted sources.

M43 upgrades the workbook to v16 with three optional recurring fields: `shared`, `sharedPaidBy`, and `sharedOwnerRatio` (boolean, owner/partner enum, finite 0–1 ratio). Migration from v15 invents no sharing and preserves existing amounts, Transactions, and shares through guarded save and backup. Four expense/recurrence commands reuse the validated `execute` channel with bounded input, ISO dates, closed frequency values, an end date no earlier than the first occurrence, compatible accounts, and rejection of a second confirmed occurrence. Plan and linked records are validated in memory and saved atomically. Explicit UUIDs link the first expense, without guessing from descriptions or amounts. Plan sharing updates planned occurrences only; balances, printing, and monthly settlement exclude planned sharing. Rollover retains actual outstanding debts without links to archived Transactions and preserves generated next-year shared occurrences. No new IPC capability, network access, secret, path, or financial log is introduced.

The M43 review makes planned shares visible without turning them into debts. Classification uses both directions of explicit UUID links, never text matching. Filtered total covers all visible rows and identifies its planned portion; balance, settled amount, and settled count exclude forecasts, with monetary sums reconciled to cents. Confirm reuses the existing Transaction and validated `updateTransaction` command with the user-selected actual date; it does not settle the partner's reimbursement. Monthly settlement and printing still use confirmed expenses only. Filter resets and summaries remain local, read-only projections without new IPC or network capabilities. Full-duration installment counts derive from frequency, next due date, end date, explicit count, and linked confirmations, without generating Transactions beyond the year or writing inferred values to the workbook. Plans missing both count and end date remain explicitly unavailable. The domain still blocks direct closure/deletion of Vehicle plans; the help text does not change this rule.

### 6. Saves, backups, and conflicts

ContaMì writes a same-directory temporary workbook and reopens it to verify critical sheets. It then creates an adjacent backup whose SHA-256 fingerprint must match the loaded revision, rechecks that revision immediately before replacement, and replaces the active file with rollback behavior. It retains the 10 latest new backups in `.contami-backups/by-workbook/<filename SHA-256>/<workbook-name.xlsx>`. Rotation only considers regular files matching the timestamp/UUID format in that directory. Managed backup directories must be real directories. Legacy backups remain at the root of `.contami-backups` and are excluded from rotation. The exact filename and containing folder define the backup series. Moving or renaming a workbook starts a new series. Schema migration uses the same guarded replacement. Size, modification time, and SHA-256 detect external changes—including same-size, same-timestamp edits—and block the save until the workbook is reopened. Year rollover leaves the original at its existing path.

Rollover checks both final names from the native dialog for existing directory entries, including symbolic links and directories. It rereads the new XLSX workbook and compares it with the expected data in a temporary directory beside the destination. In Numbers mode the script also reopens the new copy and verifies its `Overview` and `Transactions` sheets. Same-volume hard links create the final names exclusively, including when a file appears after the initial check. The operation checks cooperative locks on the source and new workbook and verifies the source hash before and after creating the new files. It atomically replaces settings after file validation and temporary cleanup, then updates in-memory state. Concurrent rollover requests are rejected.

M50 uses the posting date rather than descriptions or due dates for the year boundary. Closing balances and yearly aggregates stop at December 31. Later postings and linked records are copied once by original UUID before recurring schedules are generated; inconsistent future links abort rollover before new-file writes. The prior workbook remains byte-for-byte unchanged. Schema v16, the existing IPC channel, network isolation and M49 staging/rollback remain unchanged; only a typed error code with no financial data is added.

Excel and Numbers names are created in separate operations. A late mirror collision or an error writing settings or cleaning up staging can leave a newly published copy available for recovery. The prior year stays active until settings replacement, and rollover can be retried under a free name. A crash or cleanup error can leave the hidden `.contami-rollover-*` directory. The destination requires a writable folder on a filesystem that supports hard links.

PDF export writes only to an absolute `.pdf` path selected through the native save dialog. It writes a same-directory temporary file with restrictive POSIX permissions where available, enforces a 50-MiB limit, rereads the bytes, and verifies the `%PDF-` header and `%%EOF` marker before replacement. An existing regular non-symlink target is first moved to a rollback file and restored on failure. Reports do not enter the workbook backup chain, and ContaMì stores neither the chosen report path nor the owner display names.

The commit uses an exclusively created, 4-KiB-bounded `.<workbook-name>.contami.lock` sidecar. It contains only a version, random owner/lease UUIDs, and acquisition/expiry times—never the complete path or financial data. Its five-minute lease is checked before mutations. An active lock blocks another writer; an expired lock requires explicit renderer confirmation before main removes only that sidecar and reloads the workbook. Recent malformed locks are treated as active and become recoverable only after the same lease window.

Automatic UUID repair changes only the required cells and technical timestamp in place, writes a temporary file, rereads the repaired cells, creates a backup, and uses the same rollback-capable replacement. Reopening an already repaired workbook does not rewrite it.

Schema migration and asset-movement reconciliation may add missing fields or rows, so they rewrite the canonical workbook through the normal temporary save, reread verification, backup, and rollback-capable replacement. They are idempotent: an already migrated and reconciled workbook is not rewritten, while multiple or conflicting matches are only reported.

A rate change is one domain transformation: before save it validates the amount, normalized effective month, uniqueness, and invariance of confirmed rates, then updates in place only affected planned rows and linked records. The renderer previews a count from its validated copy; main checks the workbook revision again and reuses temporary save, reread verification, backup, and rollback. Canceling the preview sends no command and writes no file.

Saving a Vehicle with financing likewise uses one typed IPC command and one `FinanceData` transformation. It adds no path, IPC channel, or renderer capability; validation failure leaves authoritative data unchanged and starts no partial save.

The atomic Property/Vehicle sharing commands pass through the same typed and validated `execute` channel. They add no IPC, path, filesystem, or network capability; invalid payloads are rejected before mutation and cannot leave partially linked records.

The M29 Correction/ISIN bundle uses the same `execute` channel: the complete `FinanceData` is transformed and validated in memory before guarded save, temporary output, reread, backup, and rollback. Cancellation, validation failure, and external conflicts leave both the Correction and ISIN unchanged.

If the remembered path no longer exists at startup (`ENOENT`), ContaMì creates or overwrites no file: it removes only the stale preference, uses an empty in-memory state, and requires the user to explicitly open or create a workbook. Schema, ZIP-structure, and resource-limit failures are not treated as missing files: the path remains in preferences, the file is unchanged, and the UI enters an unconfigured recovery state, preventing empty data from being saved over the rejected file.

For ordinary saves, the second hash narrows but cannot eliminate the very small race between the last check and `rename`, because external spreadsheet apps do not honor ContaMì’s cooperative lock. Avoid simultaneous Excel/Numbers edits. The verified-revision backup and rollback remain the recovery path.

### 7. Numbers adapter

The adapter is macOS-only and detects Apple bundle id `com.apple.Numbers` at standard **Numbers** and **Numbers Creator Studio** locations under `/Applications` or `~/Applications`. It validates absolute `.xlsx`/`.numbers` paths and invokes a fixed AppleScript via `execFile` with separate arguments. It has a 60-second timeout and 64-KiB output cap. Temporary and rollback paths protect the previous copy; the interoperable `.xlsx` sidecar remains safe on failure. macOS automation consent may be required.

### 8. Preferences, secrets, logging, and encryption

`settings.json` stores language, theme, format, and paths only. It is atomically written with POSIX mode `0600`; Windows uses user-data-folder ACLs. Invalid settings fall back safely and never remove the workbook. The app creates no persistent application logs and does not print financial content.

Workbooks and backups are not encrypted by ContaMì. Use filesystem permissions, FileVault/BitLocker, session locking, and appropriate encrypted backups. No keychain is required because the app has no secrets.

### 9. Public landing page

The public landing page is a static web artifact separate from the desktop application and is available at the canonical origin `https://contami.glaucosilvestri.it/`. Versioned content under `docs/` is not included in `app.asar` and does not change the Electron renderer's CSP, network blocks, or capabilities. The site loads only HTML, CSS, JavaScript, images, and video from its own origin; it uses no CDN, remote fonts, analytics, telemetry, cookies, backend, or API calls. External links navigate, only after user action, to the main site at `https://glaucosilvestri.it/`, the repository, license, GitHub `releases/latest` page, and the Italian or English manual versioned in the same repository. A manual language override stores only `it` or `en` in `localStorage`; without an override, `navigator.language` selects Italian only for codes starting with `it`. That same language selects `ISTRUZIONI.md` or `INSTRUCTIONS.md` without making an automatic request to GitHub.

Landing screenshots and demonstrations must contain synthetic data only and must not expose full paths, private workbooks, or identifying information. PNG posters cover Italian/English and light/dark themes; production GIFs remain local, Git-ignored sources and are published as resized H.264 MP4 files loaded with `preload="none"`. Automated validation checks translation parity, required assets, CSP, the custom canonical origin, absence of alternative public addresses or remote runtime dependencies, relative paths, and video budgets. GitHub Pages publishes `main` + `/docs` directly in branch mode, without a repository-managed deployment workflow; `.nojekyll` prevents Jekyll processing. Everything under `docs/` is therefore public content, while specifications and maintenance notes remain under `documents/`.

### 10. Supply chain and verification

C42 combines Dependabot PRs #131–#135: React/React DOM 19.3.1, Playwright 1.64.1, ESLint 10.13.0, electron-builder 26.18.0, and typescript-eslint 8.72.0. Both direct Playwright requirements use the same version. The locked graph contains only the five PRs' changes; permissions, application network access, IPC, persistence, schema v15, the npm allowlist, and workflows remain unchanged. Combined and packaging checks are recorded under C42 in `PLAN.md`; remote checks precede merging and first require approval of the local commit. Patch release `1.26.1`, requested by the owner, requires verified macOS/Windows artifacts and checksums before distribution.

`package-lock.json` plus `npm ci` provide deterministic dependency resolution. npm audit runs locally and in CI without ignoring moderate findings; as of 2026-10-07 it reports zero known vulnerabilities. M31 replaced the vulnerable transitive `undici` versions with `6.29.0`, `7.30.0`, and `8.11.2`, resolving `GHSA-3wwx-pv8p-q78v`, and compatibly refreshed the locked graph. npm 11 denies unlisted install scripts; the versioned allowlist permits only `esbuild@0.28.2` and `electron-winstaller@5.4.0`, required for builds and Windows packaging. Development, CI, and packaging use Node.js 24 LTS from version 24.15.0. `.node-version` is the single baseline source; preflight verifies it against `engines`, direct-dependency requirements, CI, and documentation. `jsdom` 30.1.2 uses the same baseline. Dependabot, from `.github/dependabot.yml` restored on 23 November 2026 after the 18 November 2026 removal (`7516bdb5`), checks npm and GitHub Actions once a month. Electron major updates are ignored. Every Action used by CI and release stays pinned to a commit SHA resolved from its official repository. CI runs hygiene checks, lint, typecheck, tests, build, 1080-px Playwright checks, and a complete audit on macOS and Windows. Tagged releases repeat the audit, inspect the actual `app.asar` content, launch the unpacked executable, install the DMG/NSIS in a temporary platform-specific location, verify launch and removal, and publish SHA-256 checksums.

C39 maintenance updates only `lucide-react` to 1.57.0, `@types/node` to 26.6.5, and `typescript-eslint` to 8.71.2 in the manifest and lockfile. A clean install, preflight, 333 tests, CSP, 18 Playwright tests, an audit with zero vulnerabilities, `app.asar` inspection, and unpacked macOS package smoke passed locally; workbook schema, IPC, permissions, and application network access remain unchanged. Push and PR #130 CI passed on macOS and Windows. A tagless workflow passed packaging, inspection, and installed smoke on both platforms and uploaded two artifacts; the publication job was skipped. Main CI and the checkpoint remain to be verified after the approved merge.

M33 verification on 2026-10-07: advisories in the development chain `electron-builder → @electron/get@3 → got/cacheable-request/http-cache-semantics` and `global-agent/roarr/sprintf-js` are removed from the lockfile by overriding `@electron/get@^5.1.0`; `source-map-js@^1.2.2` resolves another advisory. `npm ci`, audit with zero vulnerabilities, build, `app.asar` inspection, CI, and macOS/Windows package smoke passed. The application runtime gains no network, IPC, or workbook access capability.

In M34, Electron 44 requires macOS 13 or later. The bundle configuration sets `minimumSystemVersion: "13.0"` to express that limit in macOS metadata; the previous `v1.22.2` release uses Electron 43 and remains available for macOS 12. The application does not use the changed clipboard or client-certificate APIs, and sandbox, preload, IPC, CSP, and network policy are not broadened. macOS/Windows packaging and smoke passed before integration.

M38 combines six Dependabot PRs (#123–#128) in one lockfile, updating Lucide and the lint, type, and test toolchain without granting new permissions, IPC channels, application network access, or workbook access. The SHAs for setup-node 7.1.0, upload-artifact 7.0.2, and download-artifact 8.0.2 match the official tags. A clean install on Node 24, preflight, 333 tests, build, CSP, 18 Playwright tests, macOS ARM64 packaging with `app.asar` inspection and unpacked/installed smoke, and an audit with zero vulnerabilities passed locally. Combined macOS/Windows CI passed for both push and PR #129. A tagless Release workflow passed packaging, inspection, unpacked/installed smoke, and upload of two artifacts on macOS and Windows; the publication job was skipped. `download-artifact` in that job remains to be checked at the next versioned release.

Release 1.23.0 distributes the Electron 44 runtime and the development dependencies verified in M33–M36 without changing workbook schema v14, IPC boundaries, or application capabilities. The macOS 13 minimum appears in bundle metadata, the landing, manuals, and release notes. On the tagged commit, macOS/Windows packaging and smoke passed; the six downloaded packages and checksum manifest match SHA-256 hashes, sizes, and GitHub digests.

Residual risks: transitive `exceljs` and `electron-builder` chains still contain deprecated packages despite having no current known vulnerabilities; upstream updates must be reassessed. The `softprops/action-gh-release@v3.0.4` Action is pinned to a verified commit and uses Node.js 24 natively. TypeScript 7 remains excluded until assessed as a dedicated migration; Electron 44 and Vitest 5 have been verified and integrated. Artifacts are deliberately built without certificates, bundle-level ad-hoc signing, or notarization. The macOS bundle, technical metadata, and executable use the ASCII name `Contami` to avoid an unsigned-runtime crash on Apple Silicon; the logo, title, and UI retain the **ContaMì** brand. The local unsigned ARM-bundle smoke test passed with the default Hardened Runtime. Gatekeeper still requires explicit approval under Privacy & Security, and Windows may show SmartScreen or block the app through Smart App Control. Checksums and instructions reduce risk but do not provide cryptographic publisher identity.

### 11. Tests and recovery

Implemented checks cover domain aggregation (including separate account/cash-register balances, neutral internal transfers, payment-method compatibility, utilities, condominium, vehicles, atomic and unique vehicle financing, automatic half-splitting of Property/Vehicle expenses with cent rounding and synchronized removal, installment classification/lifecycle, confirmed-only liquidity, property-excluded net worth, and rent due/receipt allocation), future-only recurring rate changes and confirmed-history invariance, configurable-tax CRUD and constraints, investment/private-pension loss and trend indicators, four-component capital summaries, Transaction-free Corrections, Modified Dietz and rental yields with coverage/gaps/currencies/aggregates, annual-history continuity and separation without double counting, reserved pension-type protection and rollover, v1–v14→v15 migration with conservative account/due-date/return propagation, optional ISIN and unknown historical units, bidirectional record synchronization and deletion, idempotent Contribution/Liquidation reconciliation with ambiguous cases, workbook round-trip, missing/unsafe-workbook startup recovery, SHA-256 external-edit detection with preserved size/timestamp, overlapping-writer races, pre-rename interference, active/stale/malformed locks and explicit crash recovery, validated atomic settings, strict IPC tuples, bounded-read ZIP preflight limits, a fully synthetic corpus for truncation, zip bombs, duplicates, traversal, nesting, encryption, ZIP64, inconsistent metadata and data descriptors, reproducible seeded mutations, adapter rejection before ExcelJS, workbook v1/v2 and import-template v1/v2/v3 regressions, structural and round-trip verification of all eight v3 templates (catalog modes, named ranges, protected sheets, 5,000-row limit, no formulas/links, and path-redacting dialog), dialog focus containment/restoration, reduced motion, a synthetic large-dataset performance budget, Node.js-baseline consistency across `engines`, direct dependencies, CI, and documentation, builds, dependency audit, reproducible Playwright UI flows in both languages/themes at 1080 px, actual `app.asar` inspection, unpacked and installed-package smoke tests with removal, independent workbook rendering, and CI rejection of private sources/workbooks/keys. M11 additionally scans renderer sources for style attributes/mutations, validates separate development and production policies, checks compiled HTML and the CSP inside `app.asar`, and exercises dynamic SVG charts and themes without CSP violations. M25 adds current-year and lifetime property-report aggregation, cent-reconciled owner allocations, forecast/date boundaries, HTML escaping and filename sanitation, strict path-free IPC, native-dialog cancellation, atomic PDF rollback, PDF signature checks, and rendered-document inspection with synthetic data. M28 adds bounded pure calculations for previous odometer readings, distance and fuel litres, conservative ambiguity handling, editable suggestion-state coverage, localized dropdown values and workbook round-trip checks for empty, supported and legacy fuel types. M29 adds synthetic ISIN format/check-digit cases, atomic Correction/position updates, duplicate acceptance, v11→v12 idempotence, rollover, workbook round-trip, template v1/v2/v3 compatibility, and localized accessible form validation. M30 adds synthetic post-contribution loss cases for investments and pension compartments/collectors, atomic unit observations, missing-history gaps, negative-holdings rejection, v12→v13 idempotence, workbook round-trip, and Playwright checks of units and return labels in both languages and themes. M40/M41 add synthetic report calculations for leaf positions, separate currencies, rollover summaries, result and return coverage, HTML escaping, narrow IPC tuples, PDF cancellation and rollback, investment-report regression, visual inspection of a pension PDF, and UI checks in both languages and themes at 1080 px. The M41 macOS arm64 package was inspected and launched locally; release CI and macOS/Windows artifacts remain publication gates.

For recovery: close all workbook users, preserve a copy of the suspect file, restore from `.contami-backups` or the prior-year workbook, verify installer checksums, and never attach real financial files to public issues—use synthetic reproduction data.

### 12. Planned improvements

M11 is complete: production denies inline styles and connections. The only `unsafe-inline` exception is scoped to style elements injected by the development Vite server, while `style-src-attr 'none'` remains active in every environment.

Application-level encryption is not planned and has no assigned milestone or version. It may be reconsidered only if a standard solution preserves direct Excel/Numbers interoperability and recovery. FileVault/BitLocker, filesystem permissions, and protected backups remain the recommended controls.

macOS Developer ID signing/notarization and Windows Authenticode are not scheduled milestones while the required credentials are unavailable. Builds remain unsigned and accompanied by checksums and Gatekeeper/SmartScreen instructions. No web integrations or market-data features are planned, and the network block remains unchanged.


### Verifica locale patch 1.22.3 / Local patch 1.22.3 verification

Il controllo `npm audit` del 2026-10-10 rileva 10 vulnerabilità nel grafo preesistente (8 moderate e 2 alte, in `http-cache-semantics` e `source-map-js`). Il precedente esito zero descrive soltanto il controllo storico del 2026-09-29. Questa patch modifica presentazione e riuso di metriche locali: non aggiorna il grafo dipendenze. Gli avvisi restano aperti e richiedono una verifica dedicata prima della distribuzione.

The 2026-10-10 `npm audit` reports 10 vulnerabilities in the existing dependency graph (8 moderate and 2 high, in `http-cache-semantics` and `source-map-js`). The earlier zero count refers only to the historical 2026-09-29 check. This patch changes presentation and reuses local metrics without changing the dependency graph. These findings remain open and require dedicated verification before distribution.


Compatibilità LibreOffice nella patch 1.22.3: l’adapter riconosce esclusivamente le formule costanti letterali `TRUE()` e `FALSE()` come booleani, anche senza cache. Non esegue formule né aggiunge accessi a rete/filesystem; gli altri valori restano soggetti alla validazione di dominio. Test sintetici verificano entrambi i booleani, rifiuto di formule arbitrarie senza cache e assenza di riscrittura all’apertura.

LibreOffice compatibility in patch 1.22.3: the adapter recognizes only the literal constant formulas `TRUE()` and `FALSE()` as booleans, even without a cache. It does not execute formulas or add network/filesystem access; all other values remain subject to domain validation. Synthetic tests cover both booleans, rejection of arbitrary formulas without cached results, and no rewrite during opening.


La modifica della sola anagrafica Automobile usa il comando `updateVehicle` esistente e conserva piani, Transazioni e registrazioni finanziarie. Chiusura/riapertura continuano a sincronizzare il ciclo di vita; le modifiche al finanziamento continuano a usare il bundle e la validazione di unicità. Piani multipli già presenti non vengono eliminati o riconciliati automaticamente. Le modali ricevono solo chiavi di errore localizzate e sanitizzate già selezionate dall’app; nessun errore IPC grezzo, percorso o contenuto finanziario viene esposto. Durante un’operazione il pulsante Salva è disabilitato; restano attivi controlli di revisione, lock, backup e rollback.

Vehicle metadata-only edits use the existing `updateVehicle` command and preserve plans, Transactions, and financial entries. Closure/reopening still synchronize lifecycle; financing edits still use the bundle and uniqueness validation. Existing multiple plans are not automatically deleted or reconciled. Modals receive only sanitized localized error keys already selected by the app, never raw IPC errors, paths, or financial content. Save is disabled during an operation; revision guards, locks, backups, and rollback remain active.


### Costo d’uso e costo complessivo Automobile / Operating and overall vehicle cost

Schema v15 aggiunge tre metadati facoltativi validati in `Vehicles`: modalità acquisto (`cash`/`financed`), anticipo e acquisto già incluso nei costi, entrambi finiti/non negativi e limitati a 10¹². I campi transitano nei comandi già validati; non aggiungono IPC, rete, segreti o capacità renderer, non generano Transazioni né cambiano saldi. La migrazione v14 modifica solo la versione tecnica e aggiunge colonne vuote tramite salvataggio protetto con backup e rollback; importi, storico e letture acqua restano invariati. I calcoli puri distinguono acquisto, rate confermate e costi operativi, evitano duplicazioni dichiarate, segnalano dati incompleti/incoerenti e non dividono per zero. La completezza dei vecchi consuntivi e l’identificazione dell’acquisto al loro interno dipendono dai dati e dalla verifica dell’utente. I template v1/v2/v3 conservano questi metadati esistenti sugli aggiornamenti. Test sintetici coprono finanziamento, acquisto unico, doppio conteggio, rate pianificate, migrazione/backup, rollover e importazione.

Schema v15 adds three optional validated metadata fields to `Vehicles`: payment mode (`cash`/`financed`), down payment, and acquisition already included in costs; amounts are finite/nonnegative and bounded by 10¹². Existing validated commands carry them without new IPC, networking, secrets, or renderer capabilities; they create no Transactions or balance changes. v14 migration changes only the technical version and adds empty columns through guarded save, backup, and rollback, preserving amounts, history, and water readings. Pure calculations separate acquisition, confirmed instalments, and operating costs, prevent declared duplicate counting, flag incomplete/inconsistent inputs, and avoid division by zero. Historical completeness and identifying acquisition within summaries depend on data and user review. Templates v1/v2/v3 preserve existing metadata on updates. Synthetic tests cover financing, single payment, double counting, planned instalments, migration/backups, rollover, and import.


### Audit locale M43 — 2026-10-31 / M43 local audit

L'audit npm del commit applicativo M43 `e8c544a`, prima della correzione di rilascio descritta sotto, rileva 33 avvisi (31 moderati e 2 alti) nel grafo dipendenze già presente su `main`: `follow-redirects` e `joi` hanno gli avvisi alti; `glob` e `minimatch` quelli moderati diretti, con propagazione ai pacchetti dipendenti. Il confronto strutturale del lockfile con `main` verifica che M43 modifica soltanto i due numeri di versione dell'app. La funzionalità non aggiunge dipendenze né aggiorna il grafo; i risultati zero delle sezioni precedenti sono storici. Gli avvisi richiedono manutenzione dedicata prima della distribuzione; nessun aggiornamento forzato o downgrade automatico è stato applicato.

The npm audit of application commit M43 `e8c544a`, before the release correction below, reports 33 findings (31 moderate and 2 high) in the dependency graph already on `main`: `follow-redirects` and `joi` carry the high advisories; `glob` and `minimatch` the direct moderate advisories, propagated to dependent packages. Structural comparison with `main` confirms M43 changes only the two app version numbers in the lockfile. This feature adds no dependencies or graph updates; earlier zero results are historical. These findings require dedicated maintenance before distribution; no forced update or automatic downgrade was applied.


### Eccezioni temporanee audit / Temporary audit exceptions

**Storico C43:** i paragrafi seguenti descrivono la policy approvata e pubblicata in
`v1.27.0`; lo stato del ramo M44 è descritto più sotto. / **C43 history:** the following
paragraphs describe the policy approved and published in `v1.27.0`; see below for the
M44 branch status.

La proposta locale di preparazione `1.27.0` aggiorna soltanto due record del lockfile: `follow-redirects` 1.16.1→1.16.2 e `joi` 18.2.9→18.3.1. L'audit completo scende a 31 segnalazioni moderate e zero alte/critiche. Le radici residue sono [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) (`glob`, cancellazione del traversal) e [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) (`minimatch`, amplificazione dei pattern), propagate ai consumatori. Le correzioni ufficiali richiedono `glob` ≥14.0.2 e `minimatch` ≥11.0.1; i consumatori legacy attuali includono chiamate del modulo come funzione e accesso alle rappresentazioni interne delle espressioni. Non vengono forzati override major, downgrade o patch dei pacchetti installati.

`npm run audit:release` esegue ancora `npm audit --json` sull'intero grafo, comprese le dipendenze dev, con timeout di 120 secondi e limite output di 4 MiB. Conserva il report completo nell'output locale/CI. Il validatore controlla versione/formato del report, conteggi, gravità e tutte le catene `via`, inclusi i cicli che raggiungono radici note. Sono accettate soltanto le due coppie pacchetto/advisory configurate in `config/dependency-audit.json`, con gravità moderata, fino al **14 novembre 2026 incluso, UTC**. Qualsiasi altra advisory, gravità diversa, catena senza radice, incoerenza, errore del comando o report invalido causa fallimento. Una policy scaduta rifiuta le eccezioni ancora presenti; un audit già pulito continua a passare. Non viene abbassata globalmente la soglia a `high` e non vengono nascosti nuovi avvisi moderati.

L'eccezione è una **proposta di accettazione temporanea del rischio**, non una correzione delle vulnerabilità moderate né una certificazione di assenza di esposizione. Queste dipendenze sono usate nella catena di build e fra le transitive di ExcelJS; l'app non espone un'API per pattern glob arbitrari, ma ciò non dimostra che ogni percorso indiretto sia privo di rischio. La manutenzione upstream compatibile resta necessaria. La policy si rimuove quando non serve più; ampliamenti o proroghe richiedono motivazione, test e controllo/approvazione del nuovo commit. L'adozione di questa proposta prima della pubblicazione richiede approvazione esplicita del proprietario; il commit già approvato `e8c544a` resta invariato nel proprio branch. Nessuna nuova rete applicativa, IPC, persistenza finanziaria, telemetria o dato utente viene introdotto. L'audit invia al registry solo i metadati delle dipendenze, come il comando preesistente.

The local `1.27.0` release-preparation proposal updates only two lockfile package records: `follow-redirects` 1.16.1→1.16.2 and `joi` 18.2.9→18.3.1. The full audit falls to 31 moderate findings and zero high/critical findings. Remaining roots are [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) (`glob`, traversal cancellation) and [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) (`minimatch`, pattern amplification), propagated to consumers. Official fixes require `glob` ≥14.0.2 and `minimatch` ≥11.0.1; current legacy consumers include callable module imports and internal expression representations. No major overrides, downgrades, or installed-package patches are forced.

`npm run audit:release` still runs `npm audit --json` across the entire graph, including dev dependencies, with a 120-second timeout and 4 MiB output limit. The full report remains in local/CI output. Validation checks report version/shape, counts, severity, and every `via` chain, including cycles reaching known roots. Only the two package/advisory pairs in `config/dependency-audit.json`, with moderate severity, are allowed through **14 November 2026 inclusive, UTC**. Every other advisory, different severity, rootless chain, inconsistency, command error, or malformed report fails. An expired policy rejects exceptions still present; an already-clean audit continues to pass. This does not globally lower the threshold to `high` or hide new moderate findings.

This exception is a **proposal for temporary risk acceptance**, not a fix for moderate vulnerabilities or a certification of no exposure. These packages occur in build tooling and ExcelJS transitive dependencies; the app exposes no arbitrary glob-pattern API, but that does not prove every indirect path is risk-free. Compatible upstream maintenance remains necessary. Remove the policy when unnecessary; extensions or additional exceptions require rationale, tests, and review/approval of the new commit. Adoption before publication requires the owner's explicit approval; the previously approved `e8c544a` remains unchanged on its branch. No new application networking, IPC, financial persistence, telemetry, or user data is introduced. Auditing sends dependency metadata to the registry as the existing command already did.


### Piano di rimozione delle vulnerabilità residue / Residual vulnerability remediation plan

Il piano esecutivo aggiornato in [PLAN.md](PLAN.md#piano-esecutivo-vulnerabilità--decisione-2026-10-31) comprende **M44** (glob corretto e consumatori moderni di minimatch) e, dopo il checkpoint C44, **M45** (consumatori legacy, audit completo zero e rimozione delle eccezioni). M44 deve eliminare l'advisory glob dall'intero grafo e confinare i residui alle catene legacy inventariate; M45 deve ottenere zero vulnerabilità note nell'audit completo, incluse le dipendenze di sviluppo, e ripristinare il controllo senza allowlist nei workflow. I test coprono API di matching, annullamento del traversal, archivi, round-trip dei workbook e pacchetti macOS/Windows con soli dati sintetici. Obiettivi indicativi: 6 e 12 novembre 2026, prima della scadenza del 14 novembre incluso UTC. Alla preparazione del piano le milestone non erano ancora avviate; il successivo stato M44 è riportato nella sezione seguente.

The updated execution plan in [PLAN.md](PLAN.md#piano-esecutivo-vulnerabilità--decisione-2026-10-31) schedules **M44** (patched glob and modern minimatch consumers), followed after checkpoint C44 by **M45** (legacy consumers, a fully clean audit, and removal of exceptions). M44 must eliminate the glob advisory from the entire graph and limit residual findings to inventoried legacy chains; M45 must obtain zero known vulnerabilities across the full audit, including dev dependencies, and restore workflow gates without an allowlist. Tests cover matching APIs, traversal cancellation, archives, workbook round-trips, and macOS/Windows packages using only synthetic data. Indicative targets are 6 and 12 November 2026, before the 14 November inclusive UTC expiry. At planning time the milestones had not started; the following section records the subsequent M44 state.

### Stato locale M44 / Local M44 status — 2026-10-31

M44 è avviata sul branch `milestone/44-glob-modern-minimatch`. Gli override sono
circoscritti ai consumatori moderni e alle major figlie usate: ASAR (solo glob 13 e
minimatch 10), Universal 2.0.3 (solo minimatch 9), app-builder-lib 26.18.0,
ESLint 10.x, config-array 0.23.5 e typescript-estree 8.72.x (solo minimatch 10).
Le versioni risolte sono glob 14.0.3, minimatch 11.0.3 e path-scurry 3.0.0;
il motore ufficiale transitivo nonrecursive-glob-match 1.0.3 sostituisce i matcher
regex delle versioni precedenti. Non cambia la allowlist degli script npm.

L'audit completo scende **31→20 moderati**, zero alti/critici. L'advisory di glob
è assente dall'intero report; restano soltanto 11 copie di minimatch 3.1.5/5.1.9
nelle catene legacy M45. Il gruppo npm `glob` ancora segnalato deriva da minimatch
dei glob 7; il raggruppamento per nome può includere anche ASAR 4, sebbene la sua
risoluzione effettiva sia corretta. [Inventario e riconciliazione per percorso](documents/dependency-maintenance.md).

La policy rimuove la coppia glob/advisory. Resta soltanto l'eccezione moderata
minimatch fino al **14 novembre 2026 incluso UTC**, senza proroga né nuovi finding
ammessi. `npm audit` continua a fallire per i residui dichiarati; `audit:release`
passa entro questi limiti. Il test della policy reale blocca un ritorno di glob.
Probe separati con timeout/heap/output limitati verificano il budget dei pattern
e l'arresto delle letture dopo abort, anche sullo stream; entrambi rifiutano la
baseline vulnerabile C43. Test sulle API reali preservano filtri di archiviazione,
dotfile, Unicode/spazi, Windows/UNC, ESLint e allowlist typescript-eslint.

Versione 1.27.0, schema v16, rete, IPC, storage finanziario e permessi applicativi
invariati; nessuna nuova release o firma. Le dipendenze legacy restano un rischio
noto anche nelle transitive distribuite con ExcelJS. CI e packaging/smoke su
macOS/Windows restano gate prima della chiusura C44, dopo il controllo del commit.
Gli smoke nativi locali non vengono avviati con le impostazioni dell'utente;
i runner effimeri useranno solo dati sintetici.

M44 is implemented locally on the dedicated branch. Overrides target only the
modern consumers and child majors above, resolving glob 14.0.3, minimatch 11.0.3,
path-scurry 3.0.0 and the official nonrecursive-glob-match 1.0.3 engine. The npm
install-script allowlist is unchanged. The full audit falls **31→20 moderate**, with
zero high/critical findings. The glob advisory is absent; all 11 remaining vulnerable
minimatch 3.1.5/5.1.9 copies belong to M45's legacy chains. npm's package-name grouping
can still flag glob 7 through minimatch or include ASAR 4 among grouped ASAR nodes;
the inventory reconciles actual dependency paths.

The glob exception is removed. Only the moderate minimatch advisory remains allowed
through **14 November 2026 inclusive UTC**, without extension or new accepted findings.
The full audit still fails for declared residuals; the bounded gate passes. Tests
of the real policy reject a returning glob advisory. Separate probes with bounded
time, heap and output check pattern budgets and stopped reads after cancellation,
including streams; both reject the vulnerable C43 baseline. Real consumer API tests
cover archive filters, dotfiles, Unicode/spaces, Windows/UNC, ESLint and typescript-eslint.
Version, schema, app networking, IPC, financial storage and permissions are unchanged.
Legacy dependencies remain a known risk, including in ExcelJS runtime transitives.
No release/signing is planned for M44. Cross-platform CI and package/native smoke
checks remain closure gates after commit review; native smoke tests use ephemeral
runners with synthetic data instead of the user's local settings.

### Chiusura C44 / C44 closure — 2026-10-31

Il commit approvato `914d8fd178af4bd5c1f25daa7ac58f429bb3b90a` è integrato e pubblicato
su `main` con checkpoint annotato `milestone/C44`, senza modifiche dopo il controllo.
CI branch/main e packaging senza pubblicazione sono verdi su macOS/Windows; sei
pacchetti scaricati, digest GitHub, tre ASAR, due DMG, architetture e checksum locali
verificati. Smoke unpacked/installato su runner macOS ARM64 e Windows x64; pacchetti
Mac Intel ispezionati staticamente, senza avvio nativo Intel. Branch e worktree M44
rimossi dopo la conservazione verificata delle evidenze sintetiche. Il precedente
stato locale sopra è storico. Versione 1.27.0, schema v16 e release C43 invariati;
nessuna nuova release. Restano 20 moderati da minimatch legacy, zero alti/critici e
la sola eccezione minimatch fino al 14 novembre incluso UTC. M45 non è avviata.
Nessun workbook privato aperto o modificato; nessuna firma configurata.

The approved commit above is merged and published on main with annotated checkpoint
`milestone/C44`, unchanged after review. Branch/main CI and tagless packaging passed
on macOS/Windows. Six downloaded packages, GitHub digests, three ASAR archives, both
DMGs, architectures and local checksums were verified. Unpacked/installed smoke ran
on macOS ARM64 and Windows x64; Intel Mac packages received static inspection without
native Intel execution. M44 branches/worktree were removed after checksum-verified
preservation of synthetic evidence. The earlier local state is historical. Version
1.27.0, schema v16 and the C43 release are unchanged; no new release/signing. The
20 moderate legacy minimatch findings and sole exception through 14 November inclusive
UTC remain; zero high/critical, M45 not started, no private workbook opened or changed.

### Stato locale M45 / Local M45 status — 2026-10-31

Il primo gate remoto su `072a77f` ha bloccato la pubblicazione per un test del merge
Universal macOS eseguito su Windows, dove la libreria usa prefissi ASAR incompatibili.
Il test completo è limitato a macOS; creazione/lettura ASAR, import del builder e
installer Windows, matcher e audit restano verificati su entrambe le piattaforme.
Non è una soppressione dell'audit. Il nuovo commit richiede controllo personale e
nuova approvazione; packaging/smoke Windows rimangono obbligatori prima del merge.

The first remote gate on `072a77f` blocked publication because a macOS Universal
merge test ran on Windows, where the library uses incompatible ASAR prefixes.
The complete test is limited to macOS; ASAR creation/reading, builder and Windows
installer imports, matchers and audit remain checked on both platforms. This does
not suppress any audit finding. The new commit requires personal review and renewed
approval; Windows packaging/smoke remain mandatory before merge.

La sorgente candidata 1.27.1 elimina tutte le copie vulnerabili di minimatch e glob:
`npm audit` e `npm audit --include=dev --json` riportano zero vulnerabilità note.
Sono rimosse l'ultima eccezione, la sua scadenza, configurazione e helper di C43/C44.
I paragrafi precedenti descrivono checkpoint storici. CI/Release usano npm audit
completo, incluse le dev, con soglia `info`, timeout fetch 120 secondi, zero retry
e limite step 3 minuti: ogni finding o errore resta bloccante. Test del comando
reale su un registry sintetico locale coprono pulito, info, moderato e servizio
non disponibile, senza credenziali o rete esterna.

Le migrazioni ASAR/Universal/FileList/readdir-glob/unzipper e i matcher corretti sono
inventariati in [dependency-maintenance.md](documents/dependency-maintenance.md).
Archiver 5 resta compatibile con gli stream ExcelJS; i traversal/matcher sono aggiornati.
Il solo adattamento locale è `vendor/temp`, MIT, build-only: fonte npm e integrità
verificate, nome/versione upstream conservati. Usa fs.rm/fs.rmSync su percorsi già
tracciati e letterali, senza glob, preservando callback/sync/exit e retry. I test
verificano anche nome scomparso con vicino non tracciato, symlink/junction verso
una directory non tracciata, cleanup all'uscita e integrazione con winstaller.
Il cleanup non viene eseguito su dati utente nei test.

`.npmrc` richiede install-links per impacchettare temp locale: niente symlink che
npm audit escluderebbe. Nome/versione originali rimangono visibili all'audit; nuove
advisory continuano a bloccare. Un test verifica che la copia installata sia quella
adattata, regolare e senza rimraf. Il componente va rivalutato quando upstream
modernizza il cleanup; licenza, provenienza e stile originario sono conservati,
con sola esclusione vendor dal lint e regressioni nel repository principale.

Rete dell'app, IPC, sandbox/CSP, permessi, salvataggi/backup e schema v16 non cambiano.
Nessuna nuova firma, notarizzazione, telemetria o credenziale. Il limite preesistente
nel reader streaming opzionale ExcelJS con shared strings è riprodotto su C44 e M45;
l'app usa il reader ordinario, verificato senza perdita di valori. La rimozione degli
avvisi noti non costituisce garanzia di assenza di ogni difetto futuro. Restano i gate
remoti di installazione, packaging, ispezione e smoke macOS/Windows prima della chiusura.

Candidate source 1.27.1 removes vulnerable matcher copies: ordinary full npm audit
reports zero known vulnerabilities, including dev dependencies. Exceptions, expiry,
policy and helper are removed; preceding paragraphs are historical. CI/Release use
the ordinary full command with info threshold, 120-second fetch timeout, no retries
and 3-minute step limit. Any finding/error blocks; local synthetic-registry tests
cover clean, info, moderate and unavailable service without credentials/external traffic.

The inventory records ASAR/Universal/FileList/readdir-glob/unzipper migrations and
fixed matchers. Archiver 5 retains ExcelJS stream compatibility with upgraded traversal.
The only local adaptation is build-only MIT temp: verified upstream source/integrity,
original name/version, literal fs.rm/fs.rmSync cleanup of tracked paths, callback,
synchronous/exit APIs and retries. Tests protect untracked neighbours and symlink
or junction targets and exercise winstaller and child-process exit cleanup using
synthetic files only. install-links packs the local copy so audit still sees its
original name/version. Tests verify the installed regular copy, patched source and
absence of rimraf. Revisit this copy when upstream modernizes cleanup; preserve its
license/provenance and upstream style, with vendor excluded only from lint.

App networking, IPC, sandbox/CSP, permissions, persistence/backup and schema v16 are
unchanged. No signing, notarization, telemetry or credentials are introduced. The
optional ExcelJS shared-string stream-reader ordering issue exists on C44 and M45;
the app's standard reader is verified without value loss. Zero known advisories do
not guarantee absence of future defects. Cross-platform install/package/inspection
and native smoke gates remain required before closure.


### Chiusura C45 verificata / Verified C45 closure — 2026-10-31

Il commit corretto `18584fda0e3788ae5e7c0b11a106cc312d2c96ea` è stato nuovamente
controllato e approvato, integrato su main e pubblicato con i tag annotati
`milestone/C45` / `v1.27.1`. I gate remoti prima indicati come pendenti sono passati:
CI branch/main/versione e packaging preliminare/finale su macOS e Windows, audit
completo zero, ispezione e smoke unpacked/installato su macOS ARM64 e Windows x64.
Il solo test Universal completo gira sul suo host macOS; i controlli ASAR del
builder/installer, matcher, workbook, temp e audit passano anche su Windows.

I sei pacchetti e SHA256SUMS.txt pubblicati sono stati scaricati e riconciliati con
digest/dimensioni GitHub e manifesto. Tre ASAR verificati, due DMG integri e coerenti
con gli ZIP; entrambi gli archivi sorgente corrispondono ai 322 file del commit
approvato. Branch/worktree M45 rimossi solo dopo i gate, con 38 evidenze sintetiche
conservate e checksum verificati. Le eccezioni storiche e la scadenza del 14 novembre
non si applicano a 1.27.1. Restano pacchetti non firmati, Mac Intel statico e il limite
upstream opzionale ExcelJS già documentato; nessun dato privato aperto o modificato.

Corrected commit `18584fda0e3788ae5e7c0b11a106cc312d2c96ea` was personally reviewed
and approved again, merged on main and published with annotated `milestone/C45` /
`v1.27.1` tags. The previously pending remote gates passed: branch/main/version CI,
preliminary/final packaging on macOS and Windows, a fully clean audit, inspection,
and unpacked/installed smoke on macOS ARM64 and Windows x64. Only the complete
Universal test runs on its macOS host; builder/installer ASAR, matcher, workbook,
temp and audit checks pass on Windows too.

The six published packages and SHA256SUMS.txt were downloaded and reconciled with
GitHub digests/sizes and the manifest. Three ASAR archives passed inspection; both
DMGs are valid and match their ZIP apps. Both source archives match all 322 approved
files. M45 branches/worktree were removed after these gates, preserving 38 synthetic
evidence files with verified checksums. Historical exceptions and the November 14
expiry no longer apply to 1.27.1. Unsigned packages, static-only Intel Mac validation
and the documented optional ExcelJS upstream limit remain; no private data was opened
or modified. App permissions, networking, IPC, storage and workbook v16 are unchanged.


### C46 — Electron 45 e manutenzione Dependabot / Electron 45 and Dependabot maintenance

La sorgente candidata 1.27.2 integra #136–#140, mantenendo tutti gli override C45,
la copia auditabile temp, audit completo senza eccezioni, Node di sviluppo 24 e
schema v16. Electron passa da 44.9.3 a 45.1.0; Vitest e coverage sono allineati a
5.0.5 per il peer esatto. Le versioni e le variazioni transitive sono inventariate.

Le [breaking changes Electron 45](https://www.electronjs.org/docs/latest/breaking-changes#breaking-api-changes-450)
rimuovono gli shim Node events/timers/url e Buffer/setImmediate/clearImmediate nel
preload sandboxed. Il preload ContaMì richiede soltanto electron e non usa questi
shim. Una regressione compila il file con lo script di produzione e lo esegue in
un contesto privo di questi globali, verificando bridge congelato e canali IPC
dedicati. Non amplia IPC, permessi, rete o capacità del renderer. La prova Electron
nativa locale usa un harness sintetico distinto dal main ContaMì, con userData/sessionData
in una directory temporanea impostata prima di app.whenReady, senza servizi finanziari
o impostazioni reali. Non avviare lo smoke normale locale con preferenze utente:
lo smoke installato resta un gate su runner effimeri macOS/Windows dopo approvazione.

[Electron 45.1.0](https://releases.electronjs.org/release/v45.1.0) usa Node 24.22.1 e
Chromium 156. Il binario di sviluppo è scaricato tramite installer ufficiale e
checksum upstream; il download a richiesta è già il comportamento upstream,
non una nuova capacità di rete dell'app pacchettizzata. Certificati, firma e
notarizzazione restano non configurati. Le verifiche locali e i gate remoti
pendenti sono riportati in M46 del piano; nessun dato privato usato come fixture.

Candidate source 1.27.2 integrates #136–#140 while preserving C45 overrides, the
auditable temp copy, full unconditional audit, development Node 24 and schema v16.
Electron moves from 44.9.3 to 45.1.0; Vitest and coverage are aligned at 5.0.5 for
the exact peer. The inventory records versions and transitive changes.

Electron 45 removes Node events/timers/url shims and Buffer/setImmediate/clearImmediate
from sandboxed preloads. ContaMì requires only electron and uses none of these shims.
A regression compiles the production preload and runs it without those globals,
checking its frozen bridge and dedicated IPC channels. No IPC, renderer, network
or permission capabilities are expanded. The native local Electron probe runs a
separate synthetic harness, setting temporary userData/sessionData before readiness
and loading no finance services or real settings. Do not run the ordinary local
smoke with user preferences: installed smoke remains a post-approval gate on
ephemeral macOS/Windows runners. Electron 45.1.0 includes Node 24.22.1/Chromium 156;
the development binary uses the official installer/upstream checksums. On-demand
download is existing upstream behavior, not new packaged-app networking. Signing
and notarization remain unconfigured; M46 records results and pending remote gates.


### Chiusura C46 verificata / Verified C46 closure — 2026-10-31

Il commit applicativo approvato a1f13ba è su main e sui tag annotati milestone/C46 e
v1.27.2. CI branch/main/versione e packaging preliminare/finale passano su macOS e
Windows, con audit completo zero. Ispezione e smoke dell'app reale unpacked/installata
passano su macOS ARM64 e Windows x64; Intel Mac resta statico. Sei pacchetti pubblicati,
manifesto SHA-256 e digest GitHub sono riconciliati dopo download; tre ASAR, due DMG
con framework Electron 45.1.0 e tutti i 323 file di ciascun archivio sorgente sono
verificati. Le cinque PR e i branch bot sono chiusi/rimossi; bundle recuperabile dei
commit originali ed evidenze sintetiche conservati con checksum. Branch/worktree M46
rimossi dopo i gate. Restano firma assente e limite opzionale ExcelJS preesistente;
nessun dato privato aperto o modificato. Dettagli e run sono nella C46 di PLAN.md.

Approved application commit a1f13ba is on main and annotated milestone/C46/v1.27.2
tags. Branch/main/version CI and preliminary/final packaging pass on macOS and Windows,
with a fully clean audit. Real unpacked/installed app inspection and smoke pass on
macOS ARM64 and Windows x64; Intel Mac remains statically checked. Six published
packages, SHA-256 manifest and GitHub digests match after download. Three ASAR archives,
two DMGs with Electron framework 45.1.0 and all 323 files in each source archive were
verified. Five bot PRs/branches are closed/removed; a recoverable original-commit bundle
and synthetic evidence have verified checksums. M46 branch/worktree were removed after
gates. Unsigned packages and the existing optional ExcelJS limit remain; no private
data was opened or changed. PLAN.md C46 records the details and workflow runs.


### Patch 1.27.3 — runtime e strumenti / Patch 1.27.3 — runtime and tools

La sorgente 1.27.3 non cambia confini di fiducia, IPC, rete, permessi, persistenza o schema v16. Il runtime passa da Electron 45.1.0 a 45.2.3. Gli strumenti di sviluppo passano a Vitest 5.1.0 con `@vitest/coverage-v8` dichiarato `^5.1.0`, Lucide 1.68.0, ESLint 10.14.0 e globals 17.14.0. Non aggiunge capacità all'app pacchettizzata. Il tag e la release GitHub sono stati poi pubblicati sul merge `892f614`.

Source 1.27.3 does not change trust boundaries, IPC, network, permissions, persistence, or schema v16. The runtime moves from Electron 45.1.0 to 45.2.3. Development tools move to Vitest 5.1.0 with `@vitest/coverage-v8` declared `^5.1.0`, Lucide 1.68.0, ESLint 10.14.0, and globals 17.14.0. The packaged app gains no new capability. The Git tag and GitHub release were later published on merge `892f614`.

### Patch 1.27.4 — icone e strumenti / Patch 1.27.4 — icons and tools

La sorgente 1.27.4 non cambia confini di fiducia, IPC, rete, permessi, persistenza o schema v16. Electron resta 45.2.3. Lucide, dipendenza di runtime del renderer, passa da 1.68.0 a 1.77.0: aggiunge icone e rinomina nomi non usati dall'app. Gli strumenti di test e sviluppo passano a Playwright 1.65.1, `@testing-library/user-event` 14.6.13 e concurrently 10.0.7. L'azione di pubblicazione resta fissata a un commit verificato, quello del tag `v3.0.4`. Il tag e la release GitHub di 1.27.4 sono stati poi pubblicati sul commit `270254f1`.

Source 1.27.4 does not change trust boundaries, IPC, network, permissions, persistence, or schema v16. Electron stays 45.2.3. Lucide, a renderer runtime dependency, moves from 1.68.0 to 1.77.0: it adds icons and renames names the app does not use. Test and development tools move to Playwright 1.65.1, `@testing-library/user-event` 14.6.13, and concurrently 10.0.7. The publish action remains pinned to a verified commit, the `v3.0.4` tag. The 1.27.4 Git tag and GitHub release were later published on commit `270254f1`.

### C47 — Electron 45.4.1

La sorgente 1.27.5 non cambia confini di fiducia, IPC, rete, permessi, persistenza o schema v16. Il runtime passa da Electron 45.2.3 a 45.4.1, fissato senza intervallo, al posto della 45.3.0 della PR #153. Il branch del bot non è unito. `electron-builder` 26.18.0, `@electron/get` `^5.1.0`, `@electron/asar` e `@electron/universal` restano: nessuno deve spostarsi per questo pin e l'app non ha moduli nativi propri. Le note 45.3.0–45.4.1 non introducono breaking change di API. Restano le rimozioni degli shim Node nel preload sandboxed di Electron 45, già coperte dalla regressione esistente. Node del runtime passa da 24.22.2 a 24.22.3 e Chromium da 156.0.8078.80 a 156.0.8078.100. La 45.3.1 non si fida più degli intermedi RSA revocati di eMudhra. La 45.4.1 riporta: «Backported fixes from upstream ANGLE, Chromium, Dawn, FFmpeg, PDFium and V8» ([electron/electron#55907](https://github.com/electron/electron/pull/55907)). CSP, `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`, `app.enableSandbox()`, il blocco di navigazione, webview, permessi e rete http(s)/ws(s), `asar: true` e macOS minimo 13.0 restano invariati. Il tag annotato `v1.27.5` (`d3f329c4`) e la release GitHub sono pubblicati; il tag punta al commit `e3955ce0`. Anche `milestone/C47` punta a quello stesso commit.

Source 1.27.5 does not change trust boundaries, IPC, network, permissions, persistence, or schema v16. The runtime moves from Electron 45.2.3 to 45.4.1, pinned with no range, instead of the 45.3.0 from PR #153. The bot branch is not merged. `electron-builder` 26.18.0, `@electron/get` `^5.1.0`, `@electron/asar`, and `@electron/universal` stay: none must move for this pin, and the app has no native addon of its own. The 45.3.0–45.4.1 notes add no API break. Electron 45's removal of Node shims from the sandboxed preload remains, already covered by the existing regression. The runtime Node moves from 24.22.2 to 24.22.3 and Chromium from 156.0.8078.80 to 156.0.8078.100. 45.3.1 no longer trusts eMudhra's revoked RSA intermediates. 45.4.1 reports: “Backported fixes from upstream ANGLE, Chromium, Dawn, FFmpeg, PDFium and V8” ([electron/electron#55907](https://github.com/electron/electron/pull/55907)). CSP, `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`, `app.enableSandbox()`, navigation, webview, permission, and http(s)/ws(s) blocks, `asar: true`, and the macOS 13.0 minimum stay unchanged. Annotated tag `v1.27.5` (`d3f329c4`) and the GitHub release are published; the tag points at commit `e3955ce0`. `milestone/C47` points at that same commit.

### Patch dipendenze #162, con minimatch nel pacchetto / Dependencies #162, with minimatch in the package

La patch locale `patch/1.27.5-dev-deps` non cambia confini di fiducia, IPC, rete, permessi, persistenza, CSP o schema v16. Non è solo sviluppo. minimatch 11.0.8 e `@isaacs/nonrecursive-glob-match` 1.1.0 sono nell’albero di produzione `exceljs` → `archiver` → `readdir-glob` e finiscono nel pacchetto. Non sono su percorsi chiamati: `src/` e il processo Electron in `src/main` non usano minimatch, glob né archiver (non esiste una cartella `electron/`). ExcelJS usa archiver solo in `workbook-writer`, senza `.glob`. `archiver.glob()` non è invocato. Il codice incluso cambia; il comportamento dell’app no. Proposta, riservata a Glauco: versione 1.27.5 invariata, nessuna release.

`@electron/asar` passa da 4.3.1 a 4.3.2. La [nota di release](https://github.com/electron/asar/releases/tag/v4.3.2) indica «release updated glob and minimatch dependencies». Il [`package.json` del tag](https://github.com/electron/asar/blob/v4.3.2/package.json) dichiara `minimatch` `^11.0.1` e `glob` `^14.0.2`. glob nel lockfile resta 14.0.3. Electron resta 45.4.1 esatto.

Il [changelog di minimatch 11.0.8](https://github.com/isaacs/minimatch/blob/v11.0.8/changelog.md) dice che a optimization level 2 un `RangeError` viene lanciato se gli split di `**/..` supererebbero `braceExpandMax`. Il probe segue il [test upstream](https://github.com/isaacs/minimatch/blob/v11.0.8/test/preprocess-limits.ts) (sei gruppi, 64 pattern; budget 63 rifiutato) e non allenta il controllo del budget. L’app non espone un’API per pattern glob arbitrari. L’audit completo resta senza eccezioni.

The local `patch/1.27.5-dev-deps` patch does not change trust boundaries, IPC, network, permissions, persistence, CSP, or schema v16. It is not development-only. minimatch 11.0.8 and `@isaacs/nonrecursive-glob-match` 1.1.0 are in the production tree `exceljs` → `archiver` → `readdir-glob` and end up in the package. They are not on called paths: `src/` and the Electron process in `src/main` do not use minimatch, glob, or archiver (there is no `electron/` directory). ExcelJS uses archiver only in `workbook-writer`, without `.glob`. `archiver.glob()` is never invoked. The included code changes; application behavior does not. Proposal, reserved for Glauco: version 1.27.5 unchanged, no release.

`@electron/asar` moves from 4.3.1 to 4.3.2. The [release note](https://github.com/electron/asar/releases/tag/v4.3.2) says “release updated glob and minimatch dependencies”. The [tag’s `package.json`](https://github.com/electron/asar/blob/v4.3.2/package.json) declares `minimatch` `^11.0.1` and `glob` `^14.0.2`. glob in the lockfile stays 14.0.3. Electron stays exactly 45.4.1.

The [minimatch 11.0.8 changelog](https://github.com/isaacs/minimatch/blob/v11.0.8/changelog.md) says that at optimization level 2 a `RangeError` is thrown if `**/..` splits would pass `braceExpandMax`. The probe follows the [upstream test](https://github.com/isaacs/minimatch/blob/v11.0.8/test/preprocess-limits.ts) (six groups, 64 patterns; budget 63 refused) and does not loosen the budget check. The app exposes no arbitrary glob-pattern API. The full audit keeps no exception.

### Patch typescript-eslint, PR #164 / typescript-eslint patch, PR #164

Il branch locale `patch/1.27.5-typescript-eslint-164` aggiorna soltanto typescript-eslint e i dieci pacchetti del relativo namespace da 8.72.2 a 8.73.0, tutti di sviluppo. Il confronto delle voci del lockfile conserva l'intero grafo di produzione e `ignore` 7.0.16; il downgrade del bot a 7.0.14 è escluso. La configurazione ESLint non cambia. Il backend sperimentale per TypeScript nativo descritto nelle [note upstream](https://github.com/typescript-eslint/typescript-eslint/releases/tag/v8.73.0) non è abilitato; il peer opzionale `@typescript/native` non è installato. Non si aggiungono IPC applicativo, rete, permessi o script di installazione. Electron 45.4.1, CSP, sandbox, persistenza e schema v16 restano invariati. L'audit completo continua a richiedere zero finding, senza eccezioni. Versione 1.27.5 invariata, nessuna release.

The local `patch/1.27.5-typescript-eslint-164` branch updates only typescript-eslint and its ten namespace packages from 8.72.2 to 8.73.0, all development-only. Full lock-entry comparison preserves the production graph and ignore 7.0.16; the bot's downgrade to 7.0.14 is excluded. ESLint configuration is unchanged. The experimental native TypeScript backend in the [upstream notes](https://github.com/typescript-eslint/typescript-eslint/releases/tag/v8.73.0) is not enabled and its optional `@typescript/native` peer is not installed. No application IPC, network, permission or install-script changes. Electron 45.4.1, CSP, sandbox, persistence and schema v16 remain unchanged. The full audit still requires zero findings, without exceptions. Version 1.27.5 stays unchanged; no release.

### Patch 1.27.6 — Release cumulativa / Cumulative release

La release [v1.27.6](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.6) è pubblicata sul commit approvato `2bbf16affc6499e2dc164312ec5d1f9d8553a74e`, integrato con la PR #166 nel merge `5f621d463b52bfc50305430578c1094829f02bd4` a parità di albero. Raccoglie le dipendenze già integrate dalle PR #163/#165 e la configurazione #161; il grafo npm resta identico al main di base `9c952d9`. minimatch 11.0.8 e `@isaacs/nonrecursive-glob-match` 1.1.0 sono inclusi tramite ExcelJS/Archiver su percorsi glob non chiamati dall'app; typescript-eslint 8.73.0 è di solo sviluppo. Electron 45.4.1, schema v16, confini di fiducia, CSP, IPC, permessi, rete e persistenza restano invariati.

CI branch/PR/main/tag e [packaging finale](https://github.com/gloutchov/ContaMi/actions/runs/45419299149) sono verdi su macOS/Windows; audit completo zero senza eccezioni. Ispezione ASAR e installazione/avvio/rimozione passano su macOS ARM64 e Windows x64. I sei pacchetti pubblicati sono scaricati e riconciliati con [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.27.6/SHA256SUMS.txt) e i digest GitHub, incluso il manifesto. CRC dei tre ZIP, tre ASAR, codice incluso e metadati macOS sono verificati; nessun dato sensibile presente. Il retry finale Windows segue un npm ci uscito con codice 1 senza diagnostica e conserva sorgente e gate.

Restano build non firmate (Gatekeeper/SmartScreen) e verifica statica Intel Mac senza avvio nativo. Nella preparazione locale lo smoke rapido terminava con codice 0 emettendo tre OPERATION_FAILED; il collaudo completo con userData temporaneo conferma le tre API iniziali e il renderer inglese/scuro senza errori, senza allentare i controlli. Causa dei messaggi locali non isolata. Nessun workbook o preferenza personale aperto. [Inventario ed esiti](documents/dependency-maintenance.md#patch-1276--release-cumulativa-di-manutenzione--cumulative-maintenance-release).

Release v1.27.6 is published on the owner-approved commit, merged by PR #166 with an identical tree. It collects the already integrated dependency/configuration updates without changing the baseline npm graph, trust boundaries, runtime Electron 45.4.1, schema v16, CSP, IPC, permissions, networking or persistence. Packaged matcher dependencies remain on unused ExcelJS/Archiver glob paths; typescript-eslint remains development-only. Branch/PR/main/tag CI and final packaging passed on macOS/Windows with a clean full audit and no exceptions. ASAR inspection and installation/startup/removal passed on macOS ARM64 and Windows x64. All six published packages were downloaded and matched to the official SHA-256 manifest and GitHub digests, including the manifest. ZIP CRC, all three ASAR archives, included code and macOS metadata are verified, without sensitive data. A failed Windows npm ci attempt was retried successfully without changing source or gates. Unsigned builds and static-only Intel Mac verification remain. The local rapid-smoke diagnostic is retained: full isolated-profile native integration passes the initial APIs and English/dark renderer without errors or weaker controls. No personal workbook or settings were opened.

### Patch 1.27.7 — Sicurezza delle dipendenze / Dependency security

La copia di `glob` distribuita tramite ExcelJS e Archiver passa a 14.0.7. `cross-spawn` 7.1.2 e `tar` 8.1.1 correggono ulteriori segnalazioni nella toolchain di lint e packaging. Il gate esegue l'audit completo, comprese le dipendenze di sviluppo, e ha riportato zero vulnerabilità senza eccezioni durante la CI e il packaging. [Inventario e advisory](documents/dependency-maintenance.md#patch-1277--dependabot-e-audit-npm).

The `glob` copy shipped through ExcelJS and Archiver moves to 14.0.7. `cross-spawn` 7.1.2 and `tar` 8.1.1 address further reports in the lint and packaging toolchain. The gate runs the full audit, including development dependencies. CI and packaging reported zero vulnerabilities with no exceptions. [Inventory and advisories](documents/dependency-maintenance.md#patch-1277--dependabot-e-audit-npm).

## Hardening del workflow Release / Release workflow hardening

Il workflow `.github/workflows/release.yml` non concede permessi predefiniti al `GITHUB_TOKEN`. Il job package su macOS/Windows richiede solo `contents: read`, non conserva le credenziali Git del checkout (`persist-credentials: false`) ed esegue il packaging senza pubblicazione. Solo il job publish richiede `contents: write` per pubblicare la release su un tag autorizzato. Azioni fissate ai cinque SHA upstream già verificati, artifact della stessa run, gate audit, preflight, smoke, verifica dei digest e manifesto SHA-256 invariati. La separazione riduce il rischio di scrittura sul repository durante installazione e build; non rende automaticamente affidabili dipendenze o artifact. I pacchetti restano non firmati.

The `.github/workflows/release.yml` workflow grants no default `GITHUB_TOKEN` permissions. macOS/Windows package jobs require only `contents: read`, do not persist checkout Git credentials (`persist-credentials: false`), and package without publishing. Only the publish job requires `contents: write` to publish a release from an authorized tag. The five existing verified upstream SHA pins, same-run artifacts, audit, preflight, smoke gates, digest checking and SHA-256 manifest remain unchanged. Separation reduces repository write access during install and build; it does not automatically establish trust in dependencies or artifacts. Packages remain unsigned.

## M53 — Audit dipendenze e orologio dei test / Dependency audit and test clock

L'override glob 15.0.14 sostituisce la precedente risoluzione 14.0.7 nell'albero di produzione e packaging; js-yaml 4.3.3 resta di sviluppo. L'audit npm completo del candidato riporta zero senza eccezioni; i consumer e il packaging nativo devono essere rivalidati prima della distribuzione. L'orologio fisso risiede solo nelle fixture Playwright, non nel renderer di produzione. Non cambiano versione schema v18, IPC, CSP, rete, permessi, dati, backup o gestione transazioni. [Advisory e limiti](documents/dependency-maintenance.md#1-gennaio-2027--ci-e-sicurezza-dipendenze--ci-and-dependency-security).

The dependency update affects the production/packaging glob tree and development-only js-yaml. Full audit is clean without exceptions; native packaging remains a release gate. The deterministic clock is confined to Playwright fixtures. No production trust-boundary, schema, persistence or financial logic changes.

## M54 — Manutenzione dipendenze / Dependency maintenance

Aggiornamenti mirati da Dependabot, nessun cambiamento a permessi CI, isolamento renderer, schema o logica finanziaria. Mantiene glob 15.0.14 e js-yaml 4.3.3; gli action rimangono fissati a SHA. Nessuna eccezione audit. / Targeted dependency updates only; unchanged CI permissions, renderer isolation, schema and financial logic. Existing security fixes and SHA pins remain, without audit exceptions.


## M55 — Storici al cambio d’anno / Year rollover history

Lo schema v19 introduce il foglio `Investment Detail History` per movimenti, valutazioni e osservazioni quote già confermati delle posizioni conservate. Le righe hanno UUID originari univoci, date precedenti all’anno attivo e nessun collegamento a Conto/Cassa o Transazione attiva; non partecipano alla riconciliazione che genera transazioni. La migrazione v18→v19 crea una tabella vuota con backup tramite il percorso di salvataggio esistente e conserva i dati condominiali e i consuntivi. Le Correzioni manuali restano nel flusso originale senza effetti di cassa. I consuntivi annuali e il dettaglio disponibile non vengono sommati due volte; dove il dettaglio manca, gli indicatori non ricostruibili sono dichiarati. Le auto dismesse conservano le anagrafiche senza riattivare rate o ricorrenze. La verifica del mirror Numbers in chiusura controlla anche la presenza dei fogli storici di investimento e veicoli, senza sostituire la verifica dei dati del canonico XLSX. I file precedenti non vengono sovrascritti nel rollover; nessun recupero automatico di archivi già chiusi, nessun nuovo canale IPC, permesso, accesso di rete o invio di dati. I file sintetici sono gli unici usati nei test.

Schema v19 adds `Investment Detail History` for confirmed dated movements, valuations and unit observations of retained positions. Historical rows retain unique original UUIDs and dates before the active year, without account or live transaction links; they do not participate in reconciliation that creates transactions. Migration from v18 creates an empty new table through the existing backed-up save flow and preserves heating readings and annual summaries. Manual corrections remain in the original cash-independent workflow. Available annual totals and details are not counted twice; unavailable splits are disclosed. Retired vehicle records do not reactivate schedules. Rollover mirror verification also checks for the investment and vehicle history sheets; this does not replace verification of the canonical XLSX contents. Rollover does not overwrite prior files; there is no automated recovery of already rolled archives, new IPC channel, permission, network access, or data transmission. Only synthetic files are used in tests.
