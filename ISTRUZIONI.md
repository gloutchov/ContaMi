# Premessa

Non sono un esperto nella scrittura di codice. Per lo meno così mi vedo. Ma non sono neppure una persona che ha scoperto che chatGPT può fare APP e subito ha avuto l'ambizione di fargli fare l'applicazione must have che tutti desiderano da una vita.

ContaMì nasce da un'esigenza pratica. Fino ad oggi ho tenuto nota delle finanze personali tramite un foglio di calcolo, e ciò mi costringeva a ripetere l'inserimento della medesima transazione in vari fogli per poter gestire anche le spese condivise con la famiglia, o altre attività che potevano impattare su più comparti che tengo monitorati. Per evitare tutto ciò, ho pensato di realizzare una applicazione.
Applicazioni di questo tipo, credo, ce ne sono molte in circolazione, ma volevo poter importare i miei vecchi dati, e poter, in un qualunque momento, poter consultare tutto quanto anche con Excel, o Numbers. Perciò, al posto di un database, ho usato come contenitore, un file Excel.

ContaMì fa proprio questo. Gestisce le finanze personali, e minimizza il tempo di inserimento dei dati, andando a compilare tutte le voci necessarie in automatico.

ContaMì può gestire più conti correnti, e anche più cassa contanti. Oltre alle normali transazioni, può gestire gli investimenti, i fondi pensione, l'abitazione di residenza, ed eventuali altre proprietà in affitto. Tiene traccia delle spese ricorrenti, e anche delle spese condivise (se si fa a mezzo con il proprio partner). Ha anche una sezione che monitora le spese del proprio mezzo di trasporto, e volendo lo confronta con altri (anche passati) per avere metriche di riferimento tra l'uno e gli altri.

L'applicazione è stata interamente realizzata con assistenza AI. L'interfaccia è semplice, e per quanto gestisca molti dati differenti, offre la stessa chiave di lettura e di inserimento dati, così da ridurre il tempo di apprendimento da parte di chi la utilizzerà.

E' perfetta?
Diciamo che funziona, e non mi pare abbia bug evidenti. Al momento il progetto viene mantenuto con build verificate localmente su macOS e Windows, così da allineare supporto dichiarato e supporto realmente verificato. Un Dev professionista potrebbe trovarci molti difetti, e qualche vulnerabilità che mi è scappata. Lascio a loro l'onere e l'onore di sistemare ciò che i miei occhi imberbi non hanno scovato. Rimane comunque, e sempre, una app realizzata in vibe-coding.


# ContaMì — Manuale utente

> Questa app è stata realizzata in vibecoding con codex CLI. Attualmente è da intendersi come alpha funzionante. Potrebbe necessitare di ottimizzazione, pulizia di codice orfano, interventi di sicurezza, e molto altro ancora...

## 1. Cos’è ContaMì

ContaMì organizza le finanze personali attraverso un’interfaccia semplice e conserva i dati in un foglio di calcolo leggibile anche senza l’app. Gestisce transazioni, conti, immobili e consumi, investimenti e risparmio, ricorrenze/rate, spese condivise e consuntivi annuali.

L’app è local-first: non richiede account, non usa servizi cloud e non invia telemetria.

## 2. Requisiti e installazione

- per le build dalla `1.23.0`: macOS 13 o successivo a 64 bit; la precedente release `v1.22.2` con Electron 43 resta disponibile per macOS 12;
- oppure Windows a 64 bit (`x64`);
- spazio sufficiente per l’app, il workbook e i backup;
- Apple Numbers installato solo se vuoi una copia `.numbers` nativa;
- Excel non è richiesto: ContaMì legge e scrive `.xlsx` direttamente.

Le build di release sono generate da GitHub Actions senza certificati e senza firma ad-hoc del bundle. Verifica sempre il checksum SHA-256 pubblicato con la release. macOS Gatekeeper o Windows SmartScreen possono mostrare un avviso: procedi solo se il file proviene dalla release privata ufficiale.

### Installazione macOS non firmata

1. Scarica il DMG adatto al processore: `arm64` per Apple Silicon oppure `x64` per Mac Intel.
2. Verifica il checksum, apri il DMG e trascina `Contami` in **Applicazioni**.
3. Prova ad aprire `Contami`. Se macOS segnala che non può verificare lo sviluppatore, chiudi l’avviso.
4. Apri **Impostazioni di Sistema → Privacy e sicurezza**, scorri alla sezione Sicurezza e premi **Apri comunque** accanto a `Contami`.
5. Conferma con la password o Touch ID. macOS memorizza l’eccezione per gli avvii successivi.

Non disabilitare Gatekeeper globalmente e non usare comandi che rimuovono in massa gli attributi di sicurezza. Se il checksum non coincide o l’avviso parla di file danneggiato, non avviare l’app: riscaricala dalla release ufficiale. Vedi la [procedura Apple](https://support.apple.com/guide/mac-help/mh40616/mac).

Il bundle e l’eseguibile usano il nome tecnico ASCII `Contami` per la compatibilità delle build macOS non firmate. Logo, titolo della finestra e interfaccia mostrano il nome del prodotto **ContaMì**.

### Installazione Windows non firmata

1. Scarica `Contami-…-win-x64.exe` e verifica il checksum.
2. Avvia l’installer. Se SmartScreen mostra **PC protetto da Windows**, seleziona **Ulteriori informazioni**.
3. Controlla che il file indicato sia `Contami` e scegli **Esegui comunque**.

Smart App Control può bloccare un’app senza consentire un’eccezione individuale. In quel caso non disattivarlo per installare ContaMì: usa l’avvio dal sorgente con Node.js 24 LTS dalla 24.15.0, oppure attendi una build firmata. Mantieni Microsoft Defender attivo. Vedi le indicazioni Microsoft su [app non riconosciute](https://support.microsoft.com/en-us/office/protect-my-pc-from-viruses) e [Smart App Control](https://support.microsoft.com/windows/smart-app-control-frequently-asked-questions-285ea03d-fa88-4d56-882e-6698afdb7003).

## 3. Primo avvio

1. Avvia ContaMì: se il sistema è in italiano usa l’italiano, altrimenti l’inglese.
2. Tema chiaro/scuro segue il sistema.
3. Dalla Panoramica scegli **Crea nuovo foglio** oppure **Apri foglio esistente**.
4. In **Impostazioni → Conto** crea il conto corrente; se usi contanti, crea una o più **Casse** e associa facoltativamente a ciascuna il conto di alimentazione predefinito.
5. Controlla categorie, metodi di pagamento e tipi di investimento; puoi aggiungerli o adattarli alle tue abitudini.

### Excel o Numbers

- **Excel (.xlsx)**: scelta consigliata e portabile su macOS e Windows.
- **Numbers (.numbers)**: disponibile soltanto su macOS con Numbers installato, anche tramite **Apple Creator Studio**. ContaMì mantiene un file `.contami.xlsx` accanto alla copia Numbers: non eliminarlo, perché è la copia interoperabile usata dall’app.

La scelta del formato nelle Impostazioni si applica al prossimo workbook creato. Aprire un `.xlsx` esistente imposta quel file come workbook attivo.

## 4. Panoramica

La pagina iniziale mostra:

- patrimonio netto: liquidità + valore degli immobili attivi + investimenti attivi + pensioni integrative; sotto al totale, **Esclusi gli immobili** mostra lo stesso patrimonio meno la quota immobiliare;
- liquidità: saldi iniziali di conti e Casse più movimenti confermati associati datati entro il 31 dicembre dell’anno attivo; i trasferimenti interni spostano valore tra due saldi senza modificare il totale, mentre i movimenti anteriori all’apertura o successivi alla chiusura non incidono;
- saldo Cassa: quota della liquidità conservata complessivamente nelle Casse, calcolata dai rispettivi saldi iniziali e movimenti confermati;
- valore immobili: ultima valutazione disponibile, oppure prezzo di acquisto, moltiplicata per la quota di proprietà;
- valore investimenti: ultima valutazione degli investimenti attivi, esclusi i comparti pensione;
- valore pensioni: somma delle ultime valutazioni dei comparti attivi, senza duplicare il raccoglitore;
- entrate e uscite dell’anno attivo;
- equivalente mensile delle ricorrenze attive;
- saldo condiviso ancora da regolare;
- andamento mensile e categorie di spesa;
- transazioni recenti e spese ricorrenti recenti, limitate alle registrazioni confermate fino alla data odierna (le righe future o pianificate non compaiono);
- tre confronti annuali: composizione del patrimonio, entrate/uscite e impegni mensili;
- entrate e uscite complessive attribuite agli immobili.

I punti degli anni chiusi provengono da `Annual Summaries`; il punto dell’anno corrente viene ricalcolato dalle registrazioni. Il passaggio d’anno conserva automaticamente i totali necessari ai confronti.

I trasferimenti non sono conteggiati come reddito o spesa corrente. Possono essere interni e neutri per la liquidità complessiva, oppure indicare un’entrata/uscita dal patrimonio liquido. Un prelievo Bancomat, per esempio, è una sola transazione dal conto sorgente alla Cassa destinazione: il saldo bancario diminuisce, quello della Cassa aumenta dello stesso importo. Versamenti, acquisti, liquidazioni e vendite di investimenti usano invece la direzione di cassa prevista. Le valute sono registrate, ma la versione iniziale non effettua conversioni automatiche.

## 5. Transazioni

Premi **Nuova transazione** e indica:

- tipo: entrata, uscita o trasferimento;
- per un trasferimento, effetto sulla liquidità (uscita, entrata oppure neutro tra conti);
- data e descrizione;
- categoria e metodo di pagamento;
- conto o Cassa obbligatori per entrate, uscite e trasferimenti con effetto di cassa; per un trasferimento interno sono obbligatori sorgente e destinazione, distinti e nella stessa valuta; immobile, investimento o ricorrenza restano collegamenti opzionali;
- se una spesa è condivisa e chi l’ha pagata;
- importo, valuta EUR e note opzionali.

Puoi filtrare per testo, tipo, categoria, metodo di pagamento e mese. **Azzera filtri** ripristina insieme tutti i criteri e l’elenco completo. La prima fila di riquadri mostra Entrate, Uscite e Saldo dei conti non-Cassa; la seconda mostra gli stessi tre valori per le sole Casse. Senza filtri, ogni saldo include i saldi iniziali del proprio gruppo. Quando è attivo almeno un filtro, il saldo iniziale viene escluso e il riquadro mostra il netto puro delle sole righe corrispondenti; un trasferimento interno conto→Cassa è quindi un’uscita del Conto e un’entrata della Cassa, pur restando neutro per la liquidità complessiva. La fascia **Totali alla data odierna** è divisa in una riga Conto e una riga Cassa: entrambe usano sempre tutte le registrazioni confermate dall’inizio dell’anno fino a oggi, ignorano i filtri e mostrano entrate, uscite e saldo comprensivo dei rispettivi saldi iniziali. Un avviso persistente segnala i movimenti dell’anno senza conto o Cassa. All’apertura di un vecchio workbook ContaMì completa un riferimento mancante soltanto quando esiste un’unica scelta compatibile, senza riclassificare automaticamente i movimenti storici in contanti. Le righe generate da una ricorrenza sono evidenziate; le scadenze non ancora confermate sono pianificate. Una transazione manuale con data futura mantiene il proprio stato. **Conferma** registra direttamente i movimenti non-affitto mantenendo la data prevista. Per le rate di affitto chiede invece la data effettiva di incasso e conserva separatamente la scadenza originaria.

**A cavallo d’anno:** il selettore Mese comprende sempre gennaio dell’anno successivo e, se registrati, altri mesi futuri. Con Tutti i mesi, le righe future sono visibili con l’etichetta Anno successivo e un riepilogo separato; i KPI si riferiscono soltanto all’anno attivo. Selezionando gennaio successivo, i KPI mostrano il netto dei movimenti di quel mese senza saldo iniziale. Per una spesa fatta a dicembre e addebitata il 15 gennaio indica il 15 gennaio come Data e, se vuoi, la data d’acquisto nella descrizione. ContaMì non interpreta la descrizione per contabilizzare il movimento. I Totali alla data odierna includono solo i movimenti confermati fino a oggi e non oltre il 31 dicembre dell’anno attivo.

Collegare una transazione a un immobile, investimento o spesa condivisa crea/aggiorna automaticamente la registrazione corrispondente. Per investimenti e comparti pensione, un trasferimento in uscita diventa un Versamento e uno in entrata una Liquidazione. Modifica, conferma e cancellazione restano sincronizzate, per evitare doppie contabilizzazioni.

Esempio: per una spesa alimentare pagata in contanti seleziona **Uscita**, categoria **Alimentari**, metodo **Contanti** e la Cassa interessata. Il conto bancario non viene modificato.

## 6. Immobili

### Aggiungere un immobile

Usa **Nuovo immobile** per inserire nome, tipo, destinazione (residenza, locazione o altro), indirizzo, metri quadri, quota di proprietà, valore catastale, data/prezzo di acquisto e note. Per una locazione puoi indicare canone atteso e giorno di scadenza.

### Registrazioni dell’immobile

Apri un immobile dall’elenco e usa **Nuova registrazione** per:

- entrate, per esempio un affitto;
- spese, per esempio manutenzione o imposte;
- valutazioni, cioè valore commerciale a una certa data;
- consumi, con quantità e unità (per esempio kWh o m³), oltre all’eventuale costo.

Per una valutazione puoi inserire direttamente il valore totale oppure il valore al metro quadro: in questo secondo caso ContaMì usa la superficie dell’anagrafica per calcolare e salvare il totale dell’immobile.

I comandi dedicati **Utenze** e **Tasse** rendono più strutturate le spese ricorrenti dell’abitazione. Utenze comprende Elettricità, Gas, Acqua e Telefono/Internet; per l’elettricità sono disponibili F1, F2, F3 oppure il dato aggregato F2+F3, mentre gas e acqua accettano i metri cubi. Il catalogo Tasse parte da Canone TV, IMU e TARI, ma può essere modificato in Impostazioni. Ogni tassa può applicarsi a tutti gli immobili, alla sola residenza o ai soli immobili in affitto e può prevedere da 1 a 24 rate. Una tassa può essere inclusa nel riepilogo delle Spese comuni degli immobili tramite l’apposita checkbox. Separatamente, ogni costo crea la Transazione collegata e può essere aggiunto anche alle Spese condivise tra persone, indicando pagante e quote.

Per una **Residenza** servita dall'acqua condominiale, usa **Lettura Acqua** nel dettaglio dell'immobile. Puoi indicare il periodo, la data della lettura, m³ freddi e caldi, costo totale e l'eventuale ripartizione dei due costi. Scegli se i valori sono consumi del periodo oppure letture progressive del contatore; per una prima lettura o un contatore sostituito segnala il nuovo ciclo. Senza una base compatibile ContaMì mostra il consumo come non disponibile e non inventa quantità. Il costo è solo informativo perché già compreso nelle rate condominiali: non crea Transazioni e non cambia Conti, Casse, entrate, uscite o Spese condivise. L'**Acqua** inserita tramite **Utenze** resta invece la spesa contabilizzata dell'utenza autonoma e viene presentata come acqua fredda.

Quando ricevi il consuntivo del condominio, apri **Immobili**, seleziona la **Residenza** e scegli **Lettura Riscaldamento**. Conferma l’**Immobile**, scegli il **Tipo di rilevazione** e compila **Inizio periodo**, **Fine periodo**, **Data lettura** e **Costo complessivo**. Per un consuntivo annuale, usa il 1º gennaio e il 31 dicembre dell’anno di competenza. Puoi riportare una data di lettura dell’anno successivo.

Se il consuntivo riporta il riparto, seleziona **Inserisci il riparto delle quote** e inserisci la **Quota involontaria** e la **Quota volontaria**. Le due quote devono sommare il totale al centesimo. Per esempio, un costo di € 800,00 può comprendere € 250,00 di quota involontaria e € 550,00 di quota volontaria.

Puoi registrare periodi precedenti nel workbook attivo. Come per l’acqua, ciascun periodo ricade in un solo anno solare e i periodi di uno stesso immobile devono essere distinti. Nello storico puoi correggere o eliminare una lettura. Il grafico aggrega i costi per anno. Il report mostra i costi informativi per periodo, già compresi nelle spese condominiali.

Per entrate e spese, **Categoria** usa le stesse categorie delle Transazioni e richiede anche il metodo di pagamento. La registrazione viene riportata automaticamente nelle Transazioni; vale anche il percorso opposto. Quando inserisci una Spesa da **Nuova registrazione**, seleziona **Dividi automaticamente a metà** e indica chi ha pagato per creare anche la Spesa condivisa collegata, senza reinserire il movimento. Questa opzione è distinta da **Spesa comune**, che include una voce nel riepilogo delle spese comuni degli immobili.

Il dettaglio può essere filtrato su tutti i dodici mesi dell’anno attivo e per descrizione e mostra i relativi parziali. Anche il riepilogo **Spese comuni degli immobili** dispone degli stessi filtri combinabili e ricalcola il totale sulle sole righe visibili. Per la residenza include consumi e costi di luce, gas e acqua, spese condominiali, Telefono/Internet e Canone TV, con grafici annuali separati per quantità e spesa. Tutti gli immobili mostrano l’andamento del valore commerciale sulle date effettive delle valutazioni; quelli affittati mostrano consuntivi e un grafico entrate/uscite basato sugli incassi effettivi. La tabella **Rate di affitto** usa invece la scadenza/competenza e distingue Pagata, Pagata in ritardo, Insoluta e Da incassare: un canone di giugno ricevuto a luglio resta quindi attribuito a giugno e non salda luglio. Le rate previste non compaiono tra le normali registrazioni immobiliari né nei relativi parziali; se restano insolute al passaggio d’anno, conservano la competenza originaria. Nella nuova registrazione di un immobile in affitto, scegliendo Entrata e categoria Affitti puoi creare anche la ricorrenza mensile collegata alla rata corrente. Gli indicatori monetari riconoscono le voci tramite categoria o descrizione.

Per un immobile in affitto, la card mostra anche il grafico del **rendimento annuo** e il dettaglio aggiunge sotto al valore commerciale il **rendimento percentuale mensile**. Il rendimento del mese è `(affitti confermati di competenza − spese immobiliari confermate) / valore commerciale di riferimento`; non è annualizzato. Un affitto pagato in ritardo resta nel mese di scadenza. Pianificazioni e valori immobiliari nulli non generano punti. Il tooltip espone entrate, spese e valore usati nel calcolo; la percentuale non cambia applicando la medesima quota di proprietà a numeratore e denominatore.

I grafici compatti a colonne di costi e consumi e le barre orizzontali delle spese per categoria nella Panoramica usano gli stessi colori del confronto costo/km: minimo verde, valori intermedi arancioni, massimo rosso; i valori uguali condividono il colore e una serie costante è verde. Il colore confronta i valori registrati del singolo grafico, non un budget né un giudizio di efficienza. Il grafico Entrate/Uscite degli immobili locati usa colonne compatte affiancate e una scala comune: entrate in verde petrolio, uscite graduate dal minimo al massimo, importi e legenda distinti. Le date restano visibili e il grafico può scorrere in orizzontale. Rendimenti e valori patrimoniali conservano le proprie legende.

### Report per i proprietari

Apri il dettaglio dell’immobile e scegli **Report immobile**. Puoi preparare il documento per l’**Anno corrente** oppure per l’**Intera storia**, indicare i nomi dei due proprietari e scegliere **Stampa** o **Salva PDF**. I nomi servono soltanto al documento e non vengono salvati nel workbook; le percentuali derivano dalla quota di proprietà dell’immobile e dal suo complemento.

Il report separa entrate, uscite, spese consuntive e previste, totale proiettato e quote al centesimo. Include andamento annuale dei costi, movimenti e totali del condominio, costi/consumi di elettricità, gas e acqua fredda autonoma, costo di Telefono/Internet e valore di mercato. Le letture condominiali di acqua fredda e calda e il loro costo informativo compaiono in una sezione statistica separata e non vengono sommati alle uscite. La tabella del riscaldamento mostra i periodi e le quote registrati nell’intervallo del report. Le altre tabelle sono mensili per l’anno corrente e annuali per l’intera storia. Gli anni chiusi usano i consuntivi aggregati conservati dal rollover, mentre l’anno attivo mostra anche le registrazioni puntuali disponibili. Le previsioni includono esclusivamente le uscite pianificate collegate all’immobile dalla data odierna al 31 dicembre.

La stampa usa il dialogo del sistema. **Salva PDF** apre un dialogo nativo e non aggiunge il documento al workbook o ai backup. Il report contiene dati finanziari: conservalo e condividilo con la stessa attenzione riservata al foglio ContaMì.

## 7. Automobile

Usa **Nuova automobile** per registrare nome, marca, modello, alimentazione, date e prezzi di acquisto/vendita. Le vetture dismesse restano disponibili per i confronti storici anche dopo la chiusura dell’anno, con nome, UUID e metadati conservati; non vengono riattivate e non generano nuove rate. Se lo storico deriva da un workbook già chiuso con una versione precedente che ha perso l’anagrafica, ContaMì non inventa il nome del mezzo.

Nel medesimo modulo puoi attivare **Gestisci il finanziamento** e indicare importo rata, frequenza, prossima scadenza, rate residue oppure data di fine, categoria, metodo di pagamento e Conto/Cassa. Automobile e piano vengono salvati insieme: ContaMì crea una sola Ricorrenza collegata e una coppia Transazione↔registrazione Automobile di tipo **Pagamento rateale** per ogni scadenza. Le modifiche ripetute non duplicano il piano. Per cambiare l’importo futuro usa **Cambia tariffa** nella stessa sezione; la tariffa base e le rate confermate restano immutate.

**Chiudi** e **Riapri** agiscono insieme sull’automobile e sul suo piano, rimuovendo o rigenerando soltanto le scadenze pianificate. Un’automobile con registrazioni confermate non può essere cancellata definitivamente: chiudila per conservarne lo storico. Disattivare il finanziamento elimina un piano mai usato oppure lo chiude conservando le rate già confermate.

Con **Nuova spesa / rilevazione** puoi inserire rifornimenti, rate, bollo, assicurazione, pneumatici, manutenzione ordinaria, riparazioni/manutenzione straordinaria, valutazioni e altre spese. Ogni costo richiede data, descrizione, categoria e metodo di pagamento ed è riportato nelle Transazioni. Per tutte le voci diverse dalle valutazioni puoi selezionare **Dividi automaticamente a metà** e indicare chi ha pagato: ContaMì mantiene una sola registrazione Automobile, una sola Transazione e una sola Spesa condivisa collegate.

Quando inserisci **Chilometri totali**, ContaMì propone **Chilometri percorsi** sottraendo l’ultima lettura certa della stessa automobile con data precedente; all’inizio dell’anno può usare il contachilometri di chiusura conservato nello storico. Il suggerimento resta modificabile, per esempio dopo la sostituzione del contachilometri. Nei rifornimenti, dopo aver indicato importo e **Prezzo al litro**, i **Litri** vengono calcolati automaticamente e restano correggibili. **Alimentazione** offre Benzina, Diesel, GPL, Metano, Elettricità e Idrogeno; la scelta `—` lascia il campo vuoto.

La dashboard mostra costi confermati dell’anno, carburante e percorrenza; la scheda automobile mostra il totale dei costi registrati nell’intera storia. Nel dettaglio sono disponibili le categorie, Altri costi, Totale costi automobile, **Costo d’uso/km**, **Costo complessivo/km**, Chilometri percorsi e Chilometri / Litro, oltre al riepilogo annuale. Il totale registrato dei box è distinto dal numeratore del costo complessivo, che può includere acquisto o anticipo informativi.

Il **Costo d’uso/km** è `(costi registrati − rate confermate − acquisto già incluso nei costi) / chilometri percorsi`. Il grafico confronta questo valore, includendo anche le auto chiuse. Il **Costo complessivo/km** aggiunge al costo d’uso il prezzo per un acquisto in soluzione unica oppure l’anticipo e le rate già confermate per un finanziamento. Il prezzo intero non viene aggiunto alle rate; le rate pianificate e il prezzo di vendita sono esclusi. È una misura degli esborsi registrati, non di ammortamento o svalutazione.

In **Modifica automobile**, **Pagamento dell’acquisto** permette Automatico, Soluzione unica o Finanziato. Automatico riconosce un finanziamento dai piani collegati o dalle rate nello storico; in loro assenza usa Soluzione unica. Per un finanziamento compila **Anticipo già pagato**, inserendo anche `0` quando non c’è anticipo; vuoto significa sconosciuto. **Acquisto già incluso nei costi (escluse le rate)** indica l’importo di acquisto/anticipo già inserito come spesa o nel totale storico: viene sottratto dal costo d’uso e non sommato nuovamente nel costo complessivo. Vuoto equivale a `0`. Questi campi sono informativi e non creano Transazioni né cambiano saldi o rate.

Se mancano prezzo o anticipo, il costo complessivo mostra il valore degli importi noti con **Dati acquisto incompleti**: non è un totale definitivo. Importi già inclusi superiori ai costi o all’acquisto noto, rate con modalità Soluzione unica o totali inferiori alle rate producono **Dati acquisto incoerenti** e `—` per i rapporti non calcolabili. Senza chilometri i due rapporti mostrano `—`. Verifica manualmente gli acquisti presenti nei vecchi consuntivi: l’app non può riconoscerli dal testo delle descrizioni. La copertura riguarda solo i dati disponibili, non certifica la completezza dello storico.

Km/l è il rapporto fra chilometri e litri complessivi registrati nell’intera storia, non la media dei valori annuali; senza litri disponibili compare `—`. Le colonne del confronto sono rettangolari: verde per i minimi, arancione per gli intermedi e rosso per i massimi; le parità condividono il colore. Con un solo mezzo o tutti i costi uguali le colonne sono verdi; costo d’uso zero rimane zero. Le rate pianificate restano indicate nell’elenco ma escluse dai costi sostenuti e dal totale filtrato confermato.

LibreOffice può risalvare i campi booleani come `TRUE()` e `FALSE()`: ContaMì riconosce queste due costanti anche quando manca il risultato memorizzato di `FALSE()`, senza eseguire formule. Le modifiche manuali devono comunque mantenere nomi dei fogli, colonne e tipi previsti.

Quando salvi una modifica, la finestra si chiude solo dopo il successo. Se l’operazione fallisce, il messaggio resta visibile nella finestra e i campi inseriti vengono conservati; Salva è disabilitato mentre l’operazione è in corso. Se il workbook è stato modificato da un’altra app, riaprilo prima di ripetere la modifica. Cambiare soltanto prezzo, marca, modello o note dell’automobile non rigenera né riconvalida il finanziamento esistente.

## 8. Investimenti e risparmio

Con **Nuovo investimento** puoi registrare titoli, fondi, fogli, ETF, obbligazioni o altre forme di risparmio non pensionistiche. Indica tipologia, gestore, data di apertura, eventuale investimento padre e, quando disponibile, il versamento iniziale con il conto interessato. Puoi anche inserire un codice ISIN facoltativo: ContaMì rimuove gli spazi esterni, lo converte in maiuscolo e ne verifica formato e cifra di controllo senza collegarsi a servizi esterni. Il versamento iniziale diventa subito controvalore e genera il trasferimento collegato nelle Transazioni. Gli investimenti sono raggruppati per tipologia e ogni gruppo mostra il proprio totale.

In **Nuovo investimento** e **Modifica investimento** il campo facoltativo **Quote/Quantità** registra quante quote detieni alla **Data delle quote** indicata. In un nuovo investimento con versamento iniziale, usa la stessa data di apertura se la quantità si riferisce a quell’acquisto. Una successiva modifica della quantità aggiunge una rilevazione datata: le rilevazioni precedenti restano nello storico. Nei Versamenti e nelle Liquidazioni puoi indicare le quote acquistate o cedute, fino a otto decimali; l’importo in euro resta separato. Il dettaglio mostra quantità detenuta, variazione per data e un grafico dedicato sotto quello del capitale/controvalore. Se il primo Versamento confermato indica le quote acquistate e non risulta una posizione precedente, il grafico parte da quel movimento: 75 quote iniziali più 25 acquistate dopo danno 100 quote detenute. Se un movimento non indica le quote, il saldo successivo resta sconosciuto fino a una nuova rilevazione. Le quantità di strumenti diversi non vengono sommate nei gruppi.

Apri un investimento per il dettaglio. I movimenti possono essere filtrati insieme per descrizione e mese e i parziali di Versamenti e Liquidazioni seguono le righe visibili. **Nuovo movimento** registra soltanto **Versamento** o **Liquidazione**; **Aggiorna valore**, disponibile anche accanto a **Modifica investimento** nella modale, aggiunge invece una valutazione che alimenta dashboard e patrimonio netto. Puoi modificare e cancellare investimenti e movimenti con conferma.

Nel box dell’investimento il controvalore è rosso quando è inferiore al capitale netto investito, calcolato come Versamenti confermati meno Liquidazioni confermate. **Risultato complessivo** mostra anche la differenza tra controvalore e capitale netto, con la percentuale calcolata soltanto quando il capitale netto è positivo. È distinto dal rendimento del mese/anno: il rendimento di un periodo può essere positivo mentre il risultato dall’apertura resta negativo. Un nuovo Versamento aumenta sia capitale sia controvalore e, da solo, non è un guadagno. Le valutazioni e le operazioni pianificate non alterano questo capitale di confronto.

La pagina Investimenti, ogni scheda e il relativo dettaglio espongono quattro valori di intera storia: **Capitale iniziale investito**, **Versamenti successivi**, **Liquidazioni totali** e **Saldo investito/liquidato**. Il saldo è capitale iniziale + versamenti successivi − liquidazioni. ContaMì usa soltanto movimenti confermati e non conta le valutazioni; per gli anni chiusi dal passaggio d'anno usa i consuntivi aggregati di `Investment History` senza sommare una seconda volta eventuali righe di dettaglio. Dal nuovo passaggio d’anno vengono conservate anche le registrazioni puntuali disponibili, con le date effettive e senza riaddebitare i movimenti. I versamenti e le liquidazioni già compresi in un consuntivo non vengono contati due volte. Se i soli aggregati o il dettaglio parziale non consentono di distinguere il primo versamento dai successivi, i due indicatori sono non determinabili; il saldo complessivo resta calcolabile dai totali noti. Le correzioni manuali sono sempre conteggiate tra i versamenti successivi o le liquidazioni.

Nel dettaglio puoi consultare i movimenti storici con l’ambito intera storia, anno corrente o anni precedenti, insieme a mese e descrizione. Le righe archiviate dal cambio d’anno sono di sola lettura; le Correzioni restano modificabili. L’assenza di uno storico dettagliato non equivale a zero e non implica che l’archivio precedente sia stato recuperato.

Nel blocco di ogni singola posizione finale trovi **Correzione**. Inserisci una data, scegli se aumentare i Versamenti o le Liquidazioni e indica importo, descrizione e note; nella stessa modale puoi aggiungere, modificare o rimuovere l’ISIN della posizione. Correzione e ISIN vengono salvati insieme: in caso di annullamento, errore o conflitto non viene applicata nessuna delle due modifiche. La correzione serve ad allineare dati ereditati, non crea una Transazione e non cambia Conto/Cassa, liquidità o valore corrente. Resta visibile e modificabile nel dettaglio e viene conservata nel passaggio d’anno. Accanto al valore corrente, una freccia verso l’alto o il basso confronta l’ultima valutazione disponibile con la precedente; con meno di due rilevazioni o valori uguali non compare alcuna freccia.

Nell’anno solare di apertura ogni card mostra un grafico compatto del **rendimento mensile**; dagli anni successivi mostra il **rendimento annuo**. Nel dettaglio, sotto al confronto tra cifra investita e controvalore, resta sempre disponibile il rendimento percentuale mensile. Sotto i riepiloghi della pagina Investimenti, un grafico annuale globale confronta **Titoli**, **Fondi** e **Fogli**: per ogni tipologia ContaMì aggrega prima valori e flussi delle posizioni finali, quindi applica la formula, senza mediare i rendimenti individuali. Ogni punto mensile confronta l’ultima valutazione confermata del mese con l’osservazione precedente e applica Modified Dietz all’intervallo effettivo fra le due date. Il primo Versamento all’apertura costituisce il capitale iniziale e non viene trattato come guadagno o come flusso a metà periodo; Versamenti successivi e Liquidazioni sono invece separati dalla performance, mentre Correzioni e pianificazioni sono escluse. Un mese senza valutazione resta senza punto, ma la linea raggiunge la successiva osservazione disponibile, il cui intervallo su più mesi è indicato come parziale. La linea tratteggiata mostra la media aritmetica dei rendimenti visibili; il tooltip resta sopra l’area tracciata e mostra date osservate, valore iniziale, valore finale, flussi netti e base ponderata. Gli anni completi collegano geometricamente dodici intervalli coperti; i consuntivi di due anni consecutivi producono invece una **stima** dichiarata dal valore di chiusura precedente e corrente, con l’ipotesi dei soli flussi successivi a metà periodo. Un primo anno senza consuntivo precedente è calcolabile soltanto quando il capitale iniziale è ricavabile dal Versamento di apertura.

Un Versamento/Liquidazione richiede il conto interessato e genera una sola Transazione collegata come trasferimento con uscita/entrata dalla liquidità; una Transazione associata a un investimento genera o aggiorna lo stesso movimento e lo stesso conto. Modificandola da Transazioni, il campo Tipo mostra le normali opzioni **Uscita** e **Entrata** e non espone l’opzione tecnica **Neutro tra conti**. La regola vale per operazioni una tantum, versamento iniziale, importazione e ricorrenze; la conferma di una pianificazione e ogni modifica successiva conservano la coppia esistente e i suoi UUID senza duplicarla. Se un movimento storico importato precede l'intervallo di apertura del Conto/Cassa oggi presente nel workbook, puoi correggerne importo, descrizione, categoria o tipo mantenendo invariati data, metodo e Conto/Cassa originari: il capitale usa il valore corretto, mentre quel movimento continua a non incidere sulla liquidità dell'anno corrente. Spostarlo a un'altra data o associazione non valida resta vietato. Il controvalore parte dai versamenti, viene sostituito da ogni valutazione e poi incorpora i movimenti confermati successivi; le operazioni pianificate e le Correzioni non modificano né controvalore né liquidità corrente. Il badge **Ricorrente** appare soltanto sulle Transazioni collegate esplicitamente a una ricorrenza. Se dichiari un versamento periodico, ContaMì richiede il conto e crea o aggiorna anche la Ricorrenza e le transazioni pianificate dell’anno.

Quando apri un workbook esistente, ContaMì riconcilia automaticamente i movimenti patrimoniali privi del collegamento: usa solo riferimenti espliciti o corrispondenze esatte e univoche, conserva un backup recuperabile e non modifica i casi ambigui, che vengono segnalati nell’interfaccia.

ContaMì è uno strumento di registrazione, non fornisce consulenza finanziaria né quotazioni di mercato.

Disattiva **Mostra investimenti chiusi** per nascondere le schede chiuse. Riattiva la casella per ritrovarle con lo sfondo scuro e l’azione **Riapri**. La scelta resta attiva mentre navighi nell’app. All’avvio le schede chiuse sono visibili.

### Report investimenti

Nella pagina **Investimenti**, scegli **Report investimenti** per tutte le posizioni non pensionistiche; nel dettaglio di una posizione, usa lo stesso pulsante per quella posizione. Seleziona **Anno corrente** (i mesi dell'anno attivo del workbook) o **Intera storia** (anni), poi **Stampa** oppure **Salva PDF**. La stampa usa il dialogo del sistema; per il PDF scegli la destinazione con un dialogo nativo. Se annulli il dialogo, puoi riprovare dalla stessa modale. Il report non modifica il workbook e non viene aggiunto ai backup.

Per ogni valuta il documento mostra capitale iniziale, versamenti successivi, liquidazioni, capitale netto investito, controvalore, risultato complessivo e relativa percentuale quando il capitale netto è positivo. Un grafico confronta capitale e controvalore; un secondo mostra il rendimento mensile o annuale. Le tabelle riportano periodi, data dell'ultima valutazione disponibile, copertura, posizioni e registrazioni ancora disponibili. I gruppi contano soltanto le posizioni finali, senza duplicare i figli; valute diverse non vengono convertite o sommate.

Il **risultato complessivo** è controvalore meno capitale netto investito. Il **rendimento del periodo** segue Modified Dietz oppure la stima storica dichiarata nel documento: un Versamento o una Liquidazione non è un guadagno o una perdita. Le Correzioni cambiano il capitale contabile ma non il rendimento. Gli anni archiviati possono avere soltanto consuntivi; l’assenza di valutazioni e i periodi parziali restano indicati, senza valori futuri inventati. Le registrazioni nel dettaglio sono limitate a 2.000 righe per valuta, mentre i totali usano tutti i dati validati. Il PDF contiene dati finanziari personali: conservalo e condividilo con cura.

## 9. Pensione integrativa

La sezione **Pensione integrativa** è separata dagli altri investimenti e usa due livelli:

- **Crea pensione** aggiunge il raccoglitore principale, per esempio **Fondo Pensione Fideuram**;
- **Crea comparto** aggiunge una posizione associata a una pensione esistente, per esempio **Linea Equilibrio**, **Linea Crescita** o **Linea Valore**, con ISIN facoltativo; il raccoglitore pensione non richiede questo dato.

Il riquadro della pensione mostra il totale dei comparti attivi senza duplicazioni. La pagina, il raccoglitore, le schede dei comparti e i relativi dettagli mostrano anche Capitale iniziale investito, Versamenti successivi, Liquidazioni totali e Saldo investito/liquidato; il raccoglitore somma soltanto i comparti attivi. Il valore diventa rosso quando è inferiore alla somma del capitale netto investito nei comparti attivi. Ogni comparto conserva valutazioni, versamenti, liquidazioni e Correzioni: queste ultime sono disponibili nel blocco del comparto, non generano Transazioni e modificano soltanto i riepiloghi. Una freccia accanto al valore del comparto confronta le ultime due rilevazioni. La modale consente di filtrare le registrazioni insieme per descrizione e mese e mostra i relativi parziali. Versamenti e Liquidazioni reali, una tantum o periodici, mantengono una sola Transazione collegata con effetto di cassa coerente. Il controvalore include i movimenti confermati, usa le valutazioni come nuovo riferimento e il raccoglitore aggrega le stesse serie senza duplicarle.

I grafici mensili e annuali seguono le stesse regole degli investimenti. Ogni comparto e raccoglitore mostra anche il **Risultato complessivo**, distinto dal rendimento del periodo. Per il raccoglitore, ContaMì aggrega prima valori e flussi dei comparti applicabili al periodo e calcola poi la percentuale: non somma né media i rendimenti. Se i comparti usano valute diverse e non esiste un tasso di conversione, il rendimento aggregato non viene mostrato ma restano disponibili quelli individuali.

Disattiva **Mostra comparti chiusi** per nascondere i comparti chiusi dalla pagina e dalla tabella nel dettaglio di ciascun fondo. Riattiva la casella per ritrovarli con uno sfondo più scuro. La scelta resta attiva mentre navighi nell’app. All’avvio i comparti chiusi sono visibili.

### Report pensione integrativa

Nella pagina **Pensione integrativa**, scegli **Report pensione integrativa** per tutte le pensioni. Lo stesso pulsante nel riquadro o nel dettaglio di un fondo prepara il report dei suoi comparti; nel riquadro o nel dettaglio di un comparto prepara il report di quella sola posizione, anche se chiusa. Seleziona **Anno corrente** (i mesi dell'anno attivo del workbook) o **Intera storia** (anni), poi **Stampa** o **Salva PDF**. La stampa usa il dialogo del sistema; il PDF usa un dialogo nativo per la destinazione. Se annulli, la modale resta aperta per riprovare. Anche senza comparti il documento mostra uno stato vuoto, senza inventare valori.

Per ogni valuta il report presenta capitale iniziale, versamenti successivi, liquidazioni, capitale netto, controvalore, risultato complessivo e relativa percentuale quando il capitale netto è positivo. La tabella dei comparti ripete questi flussi e risultati per ciascuna posizione, così puoi riconciliare il totale; un grafico confronta capitale e controvalore e un altro mostra il rendimento mensile o annuale. La tabella dei periodi indica date delle valutazioni, copertura e periodi parziali. Fondo e totale generale includono solo i comparti finali attivi, senza sommare il raccoglitore; le valute sono separate e non convertite. Il rendimento aggregato deriva da valori e flussi aggregati, non dalla media delle percentuali dei comparti.

Il risultato complessivo e il rendimento del periodo hanno definizioni distinte, come nel [report investimenti](#report-investimenti): versamenti e liquidazioni sono flussi, non guadagni o perdite, e le Correzioni non entrano nel rendimento. Valutazioni mancanti, periodi parziali e consuntivi storici sono indicati; rendita futura, benefici fiscali e costi non registrati non vengono stimati. Il dettaglio è limitato a 2.000 righe per valuta senza tagliare i totali. La generazione è locale e in sola lettura: il PDF non entra nel workbook o nei backup e va custodito come gli altri dati finanziari personali.

Nel workbook pensioni e comparti restano nella tabella `Investments`, identificati dal tipo pensione e dalla relazione padre/figlio. Le Correzioni usano tipi espliciti nella tabella `Investment Entries`; i file precedenti vengono migrati in modo deterministico senza cambiare le colonne esistenti.

## 10. Ricorrenze e rate

**Nuova ricorrenza** gestisce abbonamenti, servizi, pagamenti rateali autonomi, affitti in entrata e versamenti periodici. Specifica direzione, importo, frequenza (inclusa mensile o una tantum annuale), categoria, metodo, conto o Cassa coerenti, prossima scadenza, eventuale data di fine e rate residue. Per un investimento periodico puoi collegare la ricorrenza a un investimento o comparto pensione esistente; un affitto può essere collegato all’immobile. I finanziamenti delle automobili si creano invece dal modulo **Nuova/Modifica automobile**.

La dashboard mostra equivalente mensile, numero di elementi attivi e **Rate residue**: il numero di scadenze ancora da pagare dei piani rateali attivi, compresi quelli Automobile, per tutta la durata del piano anche oltre l’anno del workbook. Usa il residuo esplicito oppure, quando manca, lo calcola da prossima scadenza, frequenza e data di fine; un termine presente limita sempre il conteggio e le scadenze già confermate sono escluse. Per esempio, un piano mensile sintetico dal 2 dicembre 2026 fino a novembre 2028 conta 24 rate. Piani distinti contribuiscono separatamente al totale. Se mancano sia residuo sia termine, il riquadro indica un valore non disponibile anziché zero. Passa il mouse sul riquadro **Rate residue**, oppure portagli il focus con la tastiera, per vedere nome del piano, numero di rate ancora dovute e prossima scadenza. Puoi filtrare per nome, tipo e mese: i totali e il dettaglio del riquadro seguono i filtri. **Azzera filtri** svuota la ricerca e ripristina tutti i tipi e tutti i mesi, aggiornando anche i riepiloghi. Sono disponibili modifica, cancellazione, chiusura e riapertura; per un piano gestito da Automobile non compare **Chiudi** e la cancellazione è disabilitata: stato e cancellazione restano controllati dalla relativa scheda del mezzo. In **Modifica automobile**, disattivare **Gestisci il finanziamento** termina il piano conservando i pagamenti confermati; modifica delle scadenze e **Cambia tariffa** restano disponibili in Ricorrenze. Il testo **gestita da Automobile** espone anche questa indicazione al passaggio del mouse.

Per cambiare un importo senza riscrivere lo storico, apri **Modifica ricorrenza** e scegli **Cambia tariffa**. Indica il nuovo importo e il mese di decorrenza: ContaMì normalizza la data al primo giorno del mese e mostra quante scadenze pianificate verranno aggiornate prima della conferma. Puoi inserire più variazioni, modificarle o annullarle finché non fanno parte di operazioni confermate. Per esempio, una tariffa base sintetica di 50 € con variazione a 65 € da ottobre conserva 50 € fino a settembre e porta a 65 € soltanto le scadenze non confermate da ottobre in avanti. L’importo base, le operazioni confermate, gli UUID e i collegamenti restano invariati; per i piani rateali non cambiano rate residue, prossima scadenza o data di fine. La cronologia viene riapplicata in modo deterministico dopo chiusura/riapertura, rigenerazione e passaggio d’anno.

Se il pagamento rateale è iniziato prima del workbook corrente, inserisci in **Prossima scadenza** la prima rata non ancora pagata e in **Rate residue** soltanto quelle ancora dovute, non il numero originario del piano. Per esempio, di 12 rate iniziate l’anno scorso con 4 ancora da pagare, indica la prossima scadenza effettiva e `4`.

Per le ricorrenze non rateali, ContaMì genera transazioni **pianificate** fino alla data di fine o alla fine dell’anno. Per i pagamenti rateali genera soltanto il numero di rate residue, sempre entro l’eventuale data di fine. Confermare una rata la rende effettiva, riduce il residuo e, dopo l’ultima, chiude automaticamente la ricorrenza conservando le righe confermate nello storico. All’apertura vengono chiusi anche eventuali piani rateali ancora attivi ma già arrivati a zero, rimuovendo soltanto le loro pianificazioni obsolete. Durante il passaggio d’anno, il nuovo workbook conserva il residuo aggiornato e rigenera soltanto le rate ancora dovute nell’anno nuovo. L’app non esegue pagamenti.

### Ricorrenza e condivisione nella stessa spesa

Nei moduli **Nuova/Modifica ricorrenza** delle spese, seleziona **Condividi ogni scadenza**, scegli **Pagato da** e **La tua quota (%)** (50 per dividere a metà). La quota del partner è il complemento; gli arrotondamenti riconciliano il totale al centesimo. Cambiare pagante, percentuale o condivisione nel piano aggiorna le sole scadenze pianificate, conservando pagamenti e saldi già confermati. Con un cambio tariffa le quote future seguono la proporzione configurata. Entrate e piani di investimento non espongono questa opzione.

Nei moduli **Nuova/Modifica transazione** di una spesa e **Nuova/Modifica spesa condivisa**, attiva **Rendi ricorrente la spesa**. Scegli **Crea una nuova ricorrenza**, frequenza, **Prima scadenza** e data di fine facoltativa, oppure collega la registrazione a un piano esistente indicando la sua **Scadenza**. La data della registrazione resta la data effettiva del pagamento e può differire dalla scadenza. Una registrazione già collegata può cambiare piano o essere scollegata; per creare un piano distinto, prima salva lo scollegamento. Un'altra registrazione confermata per la stessa scadenza impedisce il collegamento.

La spesa inserita diventa la prima occorrenza: non viene aggiunto un secondo pagamento per quella scadenza. Il piano riprende descrizione, importo, categoria, metodo e conto della spesa; se condivisa, conserva pagante e proporzione delle quote personalizzate. Le occorrenze successive vengono generate come **pianificate** fino al termine o alla fine dell'anno. Le scadenze condivise compaiono subito anche in **Spese condivise**, con stato **Prevista**. Quando vengono pagate usa **Conferma** da questa vista o da **Transazioni** e controlla la data effettiva: solo allora contribuiscono al saldo da regolare. Confermare il pagamento non significa che il partner abbia già rimborsato la sua quota; **Segna saldata** resta un passaggio separato. I piani restano disponibili in **Ricorrenze** per modifica, chiusura e passaggio d'anno.

Togliere la ricorrenza in una Transazione o Spesa condivisa scollega soltanto quella registrazione: non chiude il piano. Cambiare condivisione o quote sulla singola registrazione non cambia la serie; per le scadenze future modifica il piano. I collegamenti usano gli identificativi espliciti: una descrizione simile non ricollega automaticamente una spesa scollegata. Per esempio, una spesa sintetica di 100,01 € con quota personale 30 € mantiene 30 €/70,01 € come proporzione iniziale del piano.

Lo **schema v16**, introdotto in 1.27.0 con backup, resta invariato nella versione **1.27.6**. La migrazione lascia le ricorrenze esistenti senza condivisione di serie e conserva le eventuali singole spese già condivise. Lo schema v16 richiede 1.27.0 o una versione successiva: conserva il backup se devi tornare a un'app precedente.

## 11. Spese condivise

Puoi creare la spesa dalla vista dedicata, selezionare **Spesa condivisa** in una Transazione oppure scegliere **Dividi automaticamente a metà** quando inserisci una spesa da Immobili o Automobile. Tutti i percorsi mantengono un’unica registrazione per ogni vista collegata. Per impostazione iniziale il totale viene diviso a metà; dal modulo dedicato puoi modificare le quote.

La vista si apre su **Tutti i mesi**, così sono visibili anche le scadenze future; scegli un mese o una descrizione per restringerla, oppure **Azzera filtri** per tornare all'elenco completo. Le righe **Previste** mostrano quote e pagante del piano e offrono **Conferma**; le quote future non diventano ancora debiti effettivi.

I tre riepiloghi seguono gli stessi filtri:

- **Saldo condiviso:** sole quote di spese confermate e non saldate. Le scadenze previste sono escluse.
- **Totale filtrato:** importo completo di tutte le righe visibili, incluse saldate, da saldare e previste; **Di cui pianificate** indica separatamente la parte futura.
- **Spese saldate:** importo completo in euro delle spese confermate e saldate; sotto è riportato anche il loro numero. Le righe previste sono escluse da entrambi i valori.

- Se hai pagato tu, il saldo positivo rappresenta quanto il partner deve restituire.
- Se ha pagato il partner, il saldo negativo rappresenta quanto devi restituire tu.
- **Segna saldata** chiude la singola posizione confermata; **Riapri saldo** la rimette tra le pendenze. Le righe previste vanno prima confermate con la data effettiva del pagamento.
- I filtri combinabili per descrizione e mese mostrano i parziali delle sole righe visibili; quando è selezionato un mese puoi saldare tutte le sue spese confermate con un solo comando, anche se la ricerca ne nasconde alcune. Le scadenze previste restano escluse.
- **Stampa non saldate** prepara una lista stampabile delle sole pendenze del mese selezionato.
- Modifica e cancellazione aggiornano automaticamente anche la Transazione collegata.

## 12. Conti, categorie, metodi e tasse

In **Impostazioni**:

- crea conti bancari o di altro tipo con saldo iniziale e data di apertura;
- crea una o più Casse personali, familiari o aziendali con saldo iniziale e un conto di alimentazione predefinito facoltativo;
- controlla separatamente il saldo corrente di conti e Casse, quindi chiudili o riaprili;
- crea, modifica e cancella categorie con nome italiano, nome inglese e tipo entrata/uscita/entrambi; badge distinti rendono visibile la tipologia e un contatore prima della matita mostra quante registrazioni la usano;
- crea, modifica e cancella metodi di pagamento; anche qui il contatore mostra il numero di utilizzi;
- crea, modifica e cancella tipi di investimento;
- crea e modifica tasse immobiliari specificando ambito e numero di rate; una tassa usata può essere archiviata e riaperta, mentre può essere eliminata definitivamente soltanto quando il contatore degli utilizzi è zero.

Un elemento già usato non può essere cancellato: ContaMì mostra un errore e conserva i riferimenti storici.

## 13. Template Excel per dati precedenti

In **Impostazioni → Importazione dati** puoi generare e importare otto template `.xlsx`: immobile di residenza, immobili in affitto, transazioni, investimenti, fondo pensione, spese condivise, spese ricorrenti e automobile.

Ogni file v3 contiene un solo foglio visibile `Dati - Data`, intestazioni tecniche stabili, descrizioni bilingui, colori per distinguere campi obbligatori, condizionali e opzionali e fino a 5.000 righe. Date e importi restano valori Excel reali. I campi chiusi hanno menu a discesa; quando un workbook è aperto, categorie, metodi, conti, Casse, tipi di investimento e tasse attive vengono inclusi con UUID non ambiguo. Ogni riga monetaria indica il conto o la Cassa; un trasferimento interno indica anche la destinazione. I template Investimenti e Fondo pensione includono la colonna opzionale `isin`; l’importatore continua a riconoscere i template v1 e v2 senza inventare il dato mancante.

Puoi generare i template anche senza workbook: saranno presenti i valori di sistema disponibili, senza UUID temporanei. Durante l’importazione un riferimento testuale viene accettato soltanto se corrisponde in modo esatto e univoco a un elemento attivo del workbook.

Per importare, apri prima il workbook di destinazione, scegli **Ignora**, **Crea nuove copie** o **Aggiorna** per le sole corrispondenze esatte, quindi premi **Importa file compilato**. L’anteprima mostra righe valide, rifiutate, conflitti, operazioni previste, importi aggregati ed errori con riga e colonna. Nessun dato viene scritto finché non scegli **Conferma importazione**; chiudere l’anteprima lascia il workbook invariato. La conferma esegue un solo salvataggio con controllo delle modifiche esterne e backup recuperabile.

Non rinominare il foglio o le intestazioni e non aggiungere formule, macro, link esterni, oggetti incorporati o altri fogli: questi elementi vengono rifiutati. Correggi il file e ripeti l’anteprima se una riga segnala un riferimento mancante o ambiguo. La specifica completa è in [documents/import-template-spec.md](documents/import-template-spec.md) e la guida agli errori è in [documents/import-guide.md](documents/import-guide.md).

## 14. Lingua, tema e preferenze

- **Lingua → Automatico**: italiano solo se il sistema è italiano, inglese negli altri casi.
- **Tema → Automatico**: segue in tempo reale il tema di sistema.
- Gli override Italiano/English e Chiaro/Scuro sono immediati e persistenti.
- I contenuti scritti dall’utente non vengono tradotti.

## 15. Chiusura dell’anno

1. Assicurati che il workbook non sia aperto e modificato in un’altra app.
2. In **Impostazioni** premi **Chiudi anno** e conferma.
3. Scegli un nome libero per il nuovo anno. In modalità Numbers devono essere liberi sia il nome `.numbers` sia quello del relativo sidecar `.contami.xlsx`. Se uno dei nomi è occupato, premi di nuovo **Chiudi anno** e scegli un altro percorso.
4. Verifica che il nuovo anno sia attivo. Conserva e archivia manualmente il workbook precedente, che resta intatto nel suo percorso.

ContaMì rilegge il nuovo workbook e, in modalità Numbers, riapre e verifica anche la copia Numbers prima di attivare l’anno. Se la preparazione del mirror fallisce, l’anno corrente resta attivo e puoi riprovare con lo stesso nome. Se il passaggio si interrompe dopo la creazione di un file nella cartella scelta, l’anno corrente resta attivo e le nuove copie già create vengono conservate. Per ripetere la chiusura scegli un altro nome. Per esaminare una copia recuperata, usa **Apri foglio esistente** sul nuovo `.xlsx` o sul sidecar `.contami.xlsx`.

La cartella scelta deve supportare i collegamenti fisici per consentire la creazione esclusiva dei file. Se il volume non li supporta, scegli una cartella su un volume compatibile, per esempio APFS su macOS o NTFS su Windows. Un arresto o errore di pulizia può lasciare anche una cartella temporanea nascosta `.contami-rollover-*` accanto ai file.

Il nuovo workbook contiene:

- categorie, metodi, tipi di investimento e catalogo tasse, incluse le tasse archiviate necessarie allo storico;
- conti e Casse attivi con saldo di chiusura come nuovo saldo iniziale e associazioni di alimentazione ancora valide;
- immobili, automobili e investimenti attivi con lo storico disponibile; le automobili dismesse restano consultabili come tali;
- ricorrenze ancora attive e non scadute, con prossima data utile; un finanziamento Automobile viene copiato soltanto insieme al mezzo attivo;
- cronologia tariffaria delle ricorrenze conservate, incluse variazioni con decorrenza nell’anno nuovo;
- spese condivise non saldate dell’anno chiuso e tutte quelle collegate ai movimenti datati negli anni successivi;
- transazioni con data dal 1 gennaio del nuovo anno in avanti, con UUID originali, importi, note e registrazioni collegate; i saldi iniziali e il consuntivo del vecchio anno si fermano al 31 dicembre;
- consuntivo aggregato dell’anno precedente e consuntivi storici già presenti, inclusi liquidità, valore immobili, valore investimenti/pensioni e impegni mensili;
- consuntivi annuali dettagliati per ogni immobile (entrate, uscite, valore e consumi), investimento/comparto (valore, versamenti e liquidazioni) e automobile (costi per tipo, percorrenza e consumo).
- Letture del riscaldamento per gli immobili riportati nel nuovo workbook.
- Correzioni manuali di investimenti e comparti, conservate separatamente perché non sono comprese nei consuntivi annuali.

Non contiene le singole transazioni contabili dell’anno chiuso, ma preserva i dettagli storici disponibili delle posizioni di investimento mantenute, senza collegamenti contabili che possano generare una seconda transazione. Le auto dismesse restano nello storico; gli investimenti chiusi rimangono esclusi salvo quando sono necessari ai movimenti futuri conservati. Se un collegamento futuro è incoerente, la chiusura viene interrotta prima della scrittura del nuovo file: verifica le transazioni e riprova. Non reinserire a mano i movimenti di gennaio già presenti nel nuovo workbook. Il vecchio workbook resta la fonte dettagliata di quell’anno e conserva byte per byte anche le registrazioni future originarie, che non entrano nei suoi saldi in ContaMì. Se il foglio Overview del vecchio Excel era stato generato da una versione precedente, può contenere valori statici obsoleti fino al prossimo normale salvataggio: il rollover non lo modifica. Il riepilogo annuale nel nuovo workbook è ricalcolato correttamente. Per ripetere una chiusura già effettuata: conserva i due file originali, apri prima una copia del vecchio anno (l’apertura può migrarne lo schema) e scegli un nome nuovo e libero per il nuovo anno. Controlla prima saldi, movimenti di gennaio e storici, poi registra soltanto eventuali nuove voci non già ereditate. ContaMì non ricostruisce i dati storici mancanti in un workbook già chiuso con una versione precedente.

## 16. Il workbook e i backup

I fogli principali sono `Overview`, `Schema`, `Categories`, `Payment Methods`, `Investment Types`, `Tax Types`, `Accounts`, `Transactions`, `Properties`, `Property Entries`, `Property Water Readings`, `Property Heating Readings`, `Investments`, `Investment Entries`, `Investment Detail History`, `Recurring Items`, `Recurring Rate Changes`, `Shared Expenses`, `Vehicles`, `Vehicle Entries`, `Annual Summaries`, `Property History`, `Investment History` e `Vehicle History`. `_Meta` è nascosto e contiene versione schema e anno attivo. Lo schema corrente è v19. I workbook v1–v18 vengono migrati all’apertura con backup. La v19 aggiunge `Investment Detail History`, separato dai consuntivi annuali `Investment History`: conserva gli UUID, le date, gli importi e le quantità storiche disponibili senza collegamenti a conti o transazioni. La migrazione crea il foglio vuoto, non inventa il dettaglio già perduto. La v18 conserva periodo, data e tipo di rilevazione. Le letture annuali della prima anteprima v17 conservano gli importi e coprono dal 1º gennaio al 31 dicembre. Data e tipo di rilevazione rimangono vuoti finché li inserisci. La v7 conserva il conto di alimentazione delle Casse, sorgente e destinazione dei trasferimenti interni e il conto/Cassa delle registrazioni collegate; la v8 aggiunge `dueDate` a Transazioni e registrazioni immobiliari per separare la scadenza dalla data effettiva. La migrazione assegna automaticamente la scadenza soltanto alle righe ancora pianificate, dove coincide in modo certo con la data precedente; non attribuisce una competenza alle entrate storiche confermate quando potrebbe essere ambigua. La v9 aggiunge la cronologia tariffaria per UUID della ricorrenza, importo e primo giorno del mese di decorrenza. La v10 aggiunge i tipi espliciti di Correzione Versamenti/Liquidazioni senza nuove colonne. La v11 aggiunge a `Investment History` data dell’ultima osservazione di chiusura e rendimento annuale con metodo, copertura e stato parziale: la migrazione lascia assenti i risultati storici non ricostruibili, senza inventare percentuali. La v12 aggiunge la colonna opzionale `isin` a `Investments`; la v13 aggiunge `quantity` a `Investment Entries` e il tipo `unit_snapshot` a importo zero, senza attribuire quote ai dati precedenti. Le rilevazioni quote non generano Transazioni; passaggio d’anno e copia Numbers mantengono il saldo noto. I template d’importazione v3 restano validi e lasciano ignota la quantità, che puoi rilevare in Modifica investimento. `Property History` conserva anche i costi annuali aggregati di Telefono/Internet e Condominio. La v14 aggiunge `Property Water Readings` e aggregati separati in `Property History` per acqua condominiale fredda/calda, copertura, costo informativo ed eventuale lettura progressiva di chiusura. La migrazione non reinterpreta i dati storici: `waterCubicMeters` e `waterCost` restano acqua fredda autonoma e i nuovi valori condominiali partono come sconosciuti.

La v15 aggiunge metadati informativi sull'acquisto Automobile: la migrazione non inventa anticipi o pagamenti e non genera movimenti. La v16 aggiunge la condivisione delle ricorrenze, conservando pagante e proporzione delle quote. Le scadenze future restano pianificate e non incidono sui saldi condivisi o sulle spese saldate; il Totale filtrato distingue la parte pianificata.

Non rinominare fogli o colonne se vuoi riaprire il file in ContaMì. Puoi leggerlo, copiarlo e archiviarlo liberamente.

Prima di passare il file al parser Excel, ContaMì controlla la struttura ZIP senza espanderne i contenuti. Il workbook può contenere al massimo 4.096 voci; la directory centrale non può superare 4 MiB, una singola voce espansa 128 MiB e il totale espanso 256 MiB; il rapporto massimo tra dimensione espansa e compressa è 200:1. I nomi sono limitati a 1.024 byte, gli extra field a 16 KiB e i commenti a 4 KiB. Restano validi anche il limite di 250 MiB del file e i limiti dello schema applicati dopo l’apertura.

Sono rifiutati prima del parsing archivi troncati, cifrati o ZIP64, voci duplicate, sovrapposte o con percorsi anomali, metadati locali e centrali incoerenti, formati di compressione non supportati, archivi annidati, macro, ActiveX, oggetti incorporati e collegamenti esterni. Il rifiuto non modifica il file e il messaggio non include percorsi o contenuti finanziari.

Prima di sostituire un file esistente, ContaMì crea un backup in `.contami-backups/by-workbook/<identificativo>/<nome-workbook.xlsx>` accanto al workbook e conserva le ultime 10 copie in quella sottocartella. L’identificativo deriva dal nome completo del workbook. I backup precedenti rimangono nella radice di `.contami-backups` e sono esclusi dalla rotazione. La scrittura avviene prima su un file temporaneo, viene riletta e solo dopo sostituisce il file attivo. Il backup viene accettato soltanto se la sua impronta SHA-256 corrisponde alla revisione caricata.

All’apertura e dopo ogni salvataggio ContaMì acquisisce dimensione, data di modifica e impronta SHA-256 del workbook. Prima del commit le ricontrolla due volte, l’ultima immediatamente dopo il backup: anche una modifica esterna che conserva dimensione e timestamp blocca il salvataggio. Durante questa fase viene creato accanto al workbook un piccolo lock cooperativo con identificatori casuali e scadenza di cinque minuti; non contiene percorsi o dati finanziari. Due salvataggi ContaMì sovrapposti non possono quindi sostituire entrambi la stessa revisione. Excel e Numbers non rispettano questo lock: continua a evitare modifiche simultanee.

Se un ritocco manuale crea UUID duplicati nelle tabelle del workbook, alla riapertura ContaMì conserva la prima occorrenza e assegna nuovi UUID alle successive. Nessuna riga o informazione economica viene eliminata; i collegamenti non ambigui vengono riallineati. La correzione interessa soltanto le celle necessarie, viene verificata prima della sostituzione e conserva la versione precedente in `.contami-backups`. L’app mostra un avviso quando ha eseguito questa riparazione.

## 17. Risoluzione problemi

### Il file configurato è stato spostato o cancellato

ContaMì si apre comunque e torna allo stato **Non configurato**, senza creare automaticamente un file sostitutivo. Usa **Apri foglio esistente** per indicare la nuova posizione oppure **Crea nuovo foglio**. Il percorso non più valido viene rimosso dalle preferenze; eventuali backup esistenti non vengono cancellati.

### “Il foglio è stato modificato da un’altra app”

Chiudi Excel/Numbers, poi usa **Apri foglio esistente** per ricaricare la versione su disco. ContaMì blocca il salvataggio per non sovrascrivere modifiche esterne.

### Lock di salvataggio attivo o scaduto

Un lock attivo indica che un’altra operazione ContaMì sta completando il commit: attendi e riprova. Se un arresto anomalo lascia scadere il lock, al tentativo successivo ContaMì chiede conferma prima di rimuovere soltanto il file di lock e ripetere l’operazione. Conferma solo dopo aver chiuso altre istanze o copie dell’app; il workbook e i backup non vengono eliminati. Non cancellare manualmente un lock ancora attivo.

### La copia Numbers non si aggiorna

Il `.xlsx` sidecar è già salvo. Chiudi eventuali finestre Numbers e verifica che sia installato Numbers, anche come `/Applications/Numbers Creator Studio.app`; ContaMì lo identifica tramite il bundle Apple `com.apple.Numbers`. Riprova senza eliminare il sidecar.

### File non valido o troppo grande

ContaMì accetta solo workbook `.xlsx` con schema ContaMì, dimensione massima 250 MiB e struttura ZIP entro i limiti descritti sopra. Se il messaggio indica una struttura non sicura, verifica la provenienza del file e non tentare di aggirare il controllo; se indica un limite di apertura, usa una copia valida più piccola. In entrambi i casi il file resta invariato e l’app torna allo stato **Non configurato** senza salvare dati vuoti sopra il file rifiutato. Il percorso ricordato resta nelle preferenze per poter diagnosticare il problema: seleziona il workbook corretto oppure ripristina una copia da `.contami-backups`.

### Preferenze tornate ai valori automatici

Il file locale delle impostazioni può essere assente o non valido. I dati finanziari restano nel workbook; riapri il file e reimposta le preferenze.

### Dashboard inattesa

Controlla che le transazioni abbiano il conto corretto, che esista una valutazione recente e che gli elementi siano attivi. Verifica anche l’anno del workbook e l’uso di una sola valuta coerente.

### Report vuoto o rendimento non disponibile

Controlla l'anno attivo del workbook, la posizione selezionata e lo stato dei comparti: il report generale e quello del fondo sommano i comparti finali attivi, mentre il report di un singolo comparto può mostrare anche quello chiuso. Un fondo senza comparti mostra uno stato vuoto. Il rendimento richiede valutazioni e flussi sufficienti; le lacune e i periodi parziali sono mostrati invece di essere stimati. Se l'esportazione PDF viene annullata o fallisce, il workbook resta invariato: riprova dalla modale e verifica che la cartella scelta sia scrivibile.

## 18. Sicurezza e limiti

- Proteggi il workbook con i permessi del sistema, FileVault/BitLocker e backup cifrati se contiene dati sensibili.
- ContaMì non cifra autonomamente il workbook e non gestisce password del foglio.
- Non sincronizzare cartelle sensibili con servizi cloud se non accetti le loro condizioni.
- Il renderer usa una CSP rigorosa: in produzione accetta soltanto script e fogli di stile locali, rifiuta attributi di stile e connessioni e mantiene bloccata la rete.
- Le build non firmate possono produrre avvisi del sistema.
- La patch sorgente 1.27.1 elimina gli avvisi residui delle dipendenze: audit completo a zero vulnerabilità note, senza eccezioni né scadenze temporanee. I controlli di distribuzione tornano a bloccare qualsiasi advisory o errore dell’audit. Dati, formule e schema v16 restano invariati; per i pacchetti effettivamente pubblicati consulta Releases. Vedi il [modello di sicurezza](SECURITY_MODEL.md) e l’[inventario](documents/dependency-maintenance.md).
- La copia Numbers dipende dall’automazione di Apple Numbers e può richiedere un consenso macOS.

Vedi [SECURITY_MODEL.md](SECURITY_MODEL.md) per dettagli tecnici e rischi residui.

## 19. Aggiornamento e rimozione

Prima di aggiornare, chiudi ContaMì e conserva una copia del workbook. Installa la nuova release sopra la precedente.

La versione 1.23.0 aggiorna il runtime a Electron 44 e le dipendenze di sviluppo verificate, senza cambiare funzioni, dati o schema del workbook. Su macOS richiede almeno la versione 13; chi usa macOS 12 può continuare con `v1.22.2`. La versione 1.22.2 mostra il totale e le categorie che compongono il costo/km dell'Automobile, separa gli eventuali costi storici non dettagliati ed esclude le rate pianificate dai costi sostenuti. Non modifica automaticamente i dati storici né lo schema del workbook. La versione 1.22.1 corregge un avviso della configurazione di sviluppo Vite. La copia preventiva resta raccomandata come per ogni aggiornamento.

Per rimuovere l’app su macOS, chiudi ContaMì e sposta `Contami` da **Applicazioni** al Cestino. Su Windows apri **Impostazioni → App → App installate**, cerca `Contami` e scegli **Disinstalla**. La rimozione dell’app non elimina i workbook scelti né `.contami-backups`: restano nelle cartelle dell’utente e vanno eliminati solo manualmente dopo averne verificato il contenuto.


Schema workbook v15: aggiunge a `Vehicles` i campi facoltativi `purchasePaymentMode`, `purchaseDownPayment` e `purchaseCostRecorded`. Migrazione v14 con backup, senza inventare importi; rollover e round-trip conservano i campi. I template di importazione v1/v2/v3 restano compatibili e conservano questi metadati sugli aggiornamenti: compilali dal modulo Automobile.

La versione 1.24.0 aggiunge costo d’uso/km e costo complessivo/km e aggiorna il workbook a schema v15 con backup e migrazione conservativa. Include inoltre Km/l, colonne rettangolari, compatibilità con le costanti booleane LibreOffice e feedback di salvataggio nelle modali. Mantiene Electron 44 e il requisito macOS 13 della 1.23.0. La successiva manutenzione delle dipendenze, inclusi Lucide 1.57.0, i tipi Node 26.6.5 e typescript-eslint 8.71.2, non cambia le funzioni, lo schema workbook o la versione dell’app.

La sorgente 1.25.0 aggiunge i report stampabili degli investimenti; la 1.26.0 aggiunge quelli della pensione integrativa, usando lo stesso motore PDF locale. Entrambe mantengono lo schema workbook v15. Per pacchetti effettivamente pubblicati e checksum consulta la pagina [Releases](https://github.com/gloutchov/Contami/releases).

La manutenzione C42 prepara la release correttiva `1.26.1`, aggiornando React e gli strumenti di test, controllo del codice e creazione dei pacchetti. Non richiede migrazioni o modifiche ai workbook e non cambia i flussi dell'app. Prima di aggiornare, conserva una copia dei dati e verifica il checksum del pacchetto pubblicato nella pagina Releases. Restano i requisiti macOS 13+ e Windows x64 e gli avvisi per le build non firmate.

La versione **1.27.2** aggiorna il runtime a Electron 45.1.0 e integra le cinque proposte Dependabot #136–#140. Vitest e coverage sono allineati a 5.0.5. I flussi applicativi, i file e lo schema v16 restano invariati; l’audit completo mantiene i controlli senza eccezioni di C45. La versione distribuita è indicata in Releases.

La versione **1.27.3** aggiorna la sorgente già presente su main dopo `v1.27.2`: Electron 45.2.3, Lucide 1.68.0, ESLint 10.14.0, globals 17.14.0 e Vitest 5.1.0, con `@vitest/coverage-v8` dichiarato `^5.1.0`. Non cambia flussi, file o schema v16. È pubblicata come `v1.27.3`.

La versione **1.27.4** aggiorna Lucide a 1.77.0 e alcuni strumenti di sviluppo e di test. Electron resta 45.2.3. Non cambia flussi, file o schema v16. È pubblicata come `v1.27.4`.

La versione **1.27.5** aggiorna il runtime a Electron 45.4.1, fissato senza intervallo, al posto della 45.3.0 proposta dalla PR Dependabot #153. Il branch del bot non viene unito. Non cambia flussi, file o schema v16. È pubblicata come `v1.27.5`.

La versione **1.27.6** è [pubblicata](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.6) e raccoglie gli aggiornamenti delle dipendenze già integrati in main. Non aggiunge funzioni e non richiede migrazioni del workbook; conserva Electron 45.4.1 e schema v16. Prima dell'aggiornamento chiudi l'app, conserva una copia del workbook e verifica [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.27.6/SHA256SUMS.txt) del pacchetto ufficiale. Restano i requisiti macOS 13+ e Windows x64 e gli avvisi Gatekeeper/SmartScreen per le build non firmate.

La versione **1.28.0** aggiunge i controlli di visibilità per investimenti e comparti chiusi. La versione **1.28.1** protegge i file preesistenti durante la chiusura dell’anno, verifica la copia Numbers prima di attivare il nuovo anno e isola la rotazione dei backup per workbook. La **1.29.0** mostra gennaio successivo e conserva gli addebiti futuri al passaggio d’anno. La **1.30.0** aggiunge il riscaldamento condominiale e aggiorna i workbook allo schema v18 con backup. La **1.30.1** uniforma i colori dei grafici compatti di costi e consumi e delle spese per categoria, senza modificare lo schema. La **1.30.2** aggiorna le dipendenze di sicurezza e rende riproducibili i test a cavallo d’anno, senza modifiche alla logica finanziaria o allo schema. La **1.30.3** aggiorna Electron e le dipendenze di interfaccia e sviluppo senza modificare lo schema o la logica finanziaria. La **1.31.0** conserva gli storici degli investimenti aperti e dei veicoli dismessi al cambio d’anno, uniforma i grafici degli affitti e migra il workbook allo schema v19 con backup. Per ripetere una chiusura, conserva gli originali, usa una copia sorgente e un nome nuovo su un volume che supporta hard link; in modalità Numbers conserva insieme il file `.numbers` e il canonico `.contami.xlsx`. Verifica il checksum prima di installare il pacchetto. [Ultima release pubblicata](https://github.com/gloutchov/ContaMi/releases/latest).
