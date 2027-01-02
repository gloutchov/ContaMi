# Foreword

I am not an expert at writing code. At least, that is how I see myself. But neither am I someone who discovered that ChatGPT can build apps and immediately set out to have it create the must-have application everyone has wanted forever.

ContaMì grew out of a practical need. Until now, I kept track of my personal finances in a spreadsheet, which forced me to enter the same transaction repeatedly across several sheets so that I could also manage expenses shared with my family, as well as other activities that could affect more than one of the areas I monitor. To avoid all this, I decided to build an application.
I believe there are already many applications of this kind, but I wanted to be able to import my old data and, at any time, review everything in Excel or Numbers as well. So, instead of a database, I used an Excel file as the data store.

ContaMì does exactly that. It manages personal finances and minimizes data-entry time by automatically filling in all the required records.

ContaMì can manage multiple bank accounts and multiple cash registers. In addition to normal transactions, it can manage investments, pension funds, a primary residence, and any additional rental properties. It keeps track of recurring expenses as well as shared expenses, such as costs split with a partner. It also has a section that tracks vehicle expenses and, if desired, compares one vehicle with others, including previous ones, to provide useful benchmarks.

The application was built entirely with AI assistance. The interface is simple and, although it handles many different kinds of data, it offers a consistent approach to reading and entering information, reducing the time users need to learn how it works.

Is it perfect?
Let us say that it works, and I have not noticed any obvious bugs. At present, the project is maintained with builds verified locally on macOS and Windows, keeping declared support aligned with support that has actually been tested. A professional developer might find many flaws, and perhaps some vulnerability I have missed. I leave them the burden and the honor of fixing what my inexperienced eyes have failed to spot. It remains, in every sense, an app built through vibe coding.


# ContaMì — User manual

> This app was built through vibe coding with Codex CLI. It should currently be regarded as a functional alpha. It may need optimization, orphaned-code cleanup, security improvements, and much more...

## 1. What ContaMì is

ContaMì organizes detailed personal finances through a simple interface while keeping the data in a spreadsheet that remains readable without the app. It covers transactions, accounts, properties and consumption, investments and savings, recurring/installment payments, shared expenses, and yearly summaries.

The app is local-first: it requires no account, uses no cloud service, and sends no telemetry.

## 2. Requirements and installation

- for builds from version 1.23.0: 64-bit macOS 13 or later; the previous `v1.22.2` release with Electron 43 remains available for macOS 12;
- or 64-bit Windows (`x64`);
- enough space for the app, workbook, and backups;
- Apple Numbers only if you want a native `.numbers` mirror;
- Excel is not required: ContaMì reads and writes `.xlsx` directly.

Release builds are produced by GitHub Actions without certificates and without a bundle-level ad-hoc signature. Always verify the SHA-256 checksum shipped with the release. macOS Gatekeeper or Windows SmartScreen may warn: proceed only when the file comes from the official private release.

### Unsigned macOS installation

1. Download the DMG for your processor: `arm64` for Apple Silicon or `x64` for an Intel Mac.
2. Verify its checksum, open the DMG, and drag `Contami` to **Applications**.
3. Try to open `Contami`. If macOS says it cannot verify the developer, close the warning.
4. Open **System Settings → Privacy & Security**, scroll to Security, and choose **Open Anyway** beside `Contami`.
5. Confirm with your password or Touch ID. macOS remembers the exception for future launches.

Do not disable Gatekeeper globally or run commands that broadly remove security attributes. If the checksum differs or the alert says the file is damaged, do not launch it: download it again from the official release. See [Apple’s procedure](https://support.apple.com/guide/mac-help/mh40616/mac).

The bundle and executable use the ASCII technical name `Contami` for unsigned macOS-build compatibility. The logo, window title, and UI display the **ContaMì** product name.

### Unsigned Windows installation

1. Download `Contami-…-win-x64.exe` and verify its checksum.
2. Run the installer. If SmartScreen displays **Windows protected your PC**, choose **More info**.
3. Confirm that the named file is `Contami`, then choose **Run anyway**.

Smart App Control can block an app without offering a per-app exception. In that case, do not disable it to install ContaMì: run from source with Node.js 24 LTS from 24.15.0 onward, or wait for a signed build. Keep Microsoft Defender enabled. See Microsoft guidance on [unrecognized apps](https://support.microsoft.com/en-us/office/protect-my-pc-from-viruses) and [Smart App Control](https://support.microsoft.com/windows/smart-app-control-frequently-asked-questions-285ea03d-fa88-4d56-882e-6698afdb7003).

## 3. First launch

1. Launch ContaMì: it uses Italian when the system language is Italian, otherwise English.
2. Light/dark mode follows the system.
3. From Overview choose **Create new workbook** or **Open existing workbook**.
4. Under **Settings → Account**, add the bank account; if you use cash, create one or more **Cash registers** and optionally associate each with its default funding account.
5. Review categories, payment methods, and investment types; add or adapt them to your habits.

### Excel or Numbers

- **Excel (.xlsx)**: recommended and portable across macOS and Windows.
- **Numbers (.numbers)**: macOS only and requires Numbers, including the version installed through **Apple Creator Studio**. ContaMì also keeps a `.contami.xlsx` file beside the Numbers copy; do not delete it, because it is the interoperable copy used by the app.

The format preference applies to the next workbook you create. Opening an existing `.xlsx` makes that file active.

## 4. Overview

The home page shows:

- net worth: liquidity + active property value + active investments + private pensions; beneath the total, **Excluding properties** shows the same net worth minus the property share;
- liquidity: opening balances for accounts and cash registers plus confirmed linked movements posted no later than December 31 of the active year; internal transfers move value between two balances without changing the total, and movements before opening or after closure do not affect it;
- cash-register balance: the share of liquidity held across cash registers, calculated from their opening balances and confirmed movements;
- property value: latest valuation, or purchase price, multiplied by ownership share;
- investment value: latest valuation for active non-pension investments;
- pension value: latest active-compartment valuations, without double-counting their pension collector;
- current-year income and expenses;
- monthly equivalent of active recurring commitments;
- outstanding shared balance;
- monthly trend and spending categories;
- recent transactions and recent recurring expenses, limited to confirmed records through today (future or planned rows are excluded);
- three yearly comparisons: asset composition, income/expenses, and monthly commitments;
- total property-related income and expenses.

Closed-year points come from `Annual Summaries`; the current-year point is recalculated from live records. Year rollover preserves the totals required for these comparisons.

Transfers do not count as current income or expense. They may be internal and neutral for total liquidity, or carry an inflow/outflow from liquid assets. An ATM withdrawal, for example, is one Transaction from the source account to the destination cash register: the bank balance decreases and the cash-register balance increases by the same amount. Investment contributions, purchases, liquidations, and sales use their applicable cash-flow direction. Currency is recorded, but the initial version does not convert currencies automatically.

## 5. Transactions

Choose **New transaction** and enter:

- income, expense, or transfer;
- for a transfer, its cash effect (outflow, inflow, or neutral between accounts);
- date and description;
- category and payment method;
- a matching account or cash register is required for income, expenses, and cash-directed transfers; internal transfers require distinct source and destination accounts in the same currency; property, investment, and recurring-item links remain optional;
- whether an expense is shared and who paid it;
- amount, EUR currency, and optional notes.

Filter by text, type, category, payment method, and month. **Reset filters** clears every criterion together and restores the complete list. The first card row shows inflows, outflows, and balance for non-cash accounts; the second shows the same three values for cash registers only. With no active filters, each balance includes its group’s opening balances. When any filter is active, opening balances are excluded and the card shows the pure net of matching rows only; an internal account→cash-register transfer is therefore an account outflow and a cash-register inflow while remaining neutral for total liquidity. **Totals as of today** contains separate Account and Cash register rows: both always use every confirmed record from the beginning of the year through today, ignore the filters, and show inflows, outflows, and balance including their respective opening balances. A persistent notice reports current-year movements without an account or cash register. On loading an older workbook, ContaMì fills a missing reference only when exactly one compatible choice exists and never automatically reclassifies historical cash movements. Recurring rows are highlighted and unconfirmed occurrences are marked as planned. A manual transaction with a future date retains its own status. **Confirm** records non-rent movements directly while keeping their planned date. Rent installments instead ask for the actual receipt date and preserve the original due date separately.

Example: for groceries paid in cash, choose **Expense**, category **Groceries**, payment method **Cash**, and the affected cash register. The bank account is not changed.

**Across year-end:** the Month selector always includes January of the next year and any later months with stored postings. With All months, later postings remain visible with the Later year badge and a separate summary; the KPIs refer only to the active year. Selecting a later month shows its movements without the opening balance. For a December card purchase charged on January 15, enter January 15 as the Date and optionally record the purchase date in the description. ContaMì does not interpret descriptions as posting dates. Totals as of today include confirmed movements through today, capped at December 31 of the active year.

Linking a transaction to a property, investment, or shared expense creates/updates the corresponding record automatically. For investments and pension compartments, an outflow transfer becomes a Contribution and an inflow transfer becomes a Liquidation. Editing, confirmation, and deletion stay synchronized to prevent double counting.

## 6. Properties

Use **New property** for name, type, use (residence, rental, or other), address, area, ownership share, cadastral value, purchase date/price, and notes. A rental can also define expected rent and due day.

Open a property and choose **New entry** for income, expense, valuation, or consumption. A valuation accepts either the total value or a per-square-metre value calculated against the property floor area. Monetary entries use the same categories and payment methods as Transactions and are mirrored there automatically; the reverse direction works too. For an Expense, select **Split automatically in half** and choose who paid to create the linked Shared Expense without re-entering the movement. This is separate from **Common expense**, which includes an item in the common property-expense summary.

Use **Utilities** for Electricity, Gas, Water, and Phone/Internet. Electricity accepts F1, F2, F3, or combined F2+F3 readings; gas and water accept cubic metres. The **Taxes** catalog starts with TV licence, IMU, and TARI but can be changed under Settings. Each tax can apply to all properties, the residence only, or rental properties only and can define 1–24 instalments. A tax can be included in the common property-expense summary through its dedicated checkbox. Separately, every cost is mirrored to Transactions and can optionally create a Shared expense between people with payer and split details.

For a **Residence** supplied with condominium water, choose **Water reading** in the property details. Enter the period, reading date, cold and hot cubic metres, total cost, and an optional explicit cost split. Values can be period consumption or progressive meter readings; mark a new cycle for a first reading or a replaced meter. Without a compatible baseline ContaMì shows consumption as unavailable and does not invent a value. The cost is informational because it is already included in condominium instalments: it creates no Transaction and changes no account, Cash register, income, expense, or Shared expense. **Water** entered under **Utilities** remains the accounted autonomous utility and is shown as cold water.

When the condominium annual statement arrives, open **Properties**, select the **Residence**, and choose **Heating reading**. Confirm the **Property**, choose the **Measurement type**, and enter **Period start**, **Period end**, **Reading date**, and **Total cost**. For a full-year statement, use 1 January and 31 December of the reference year. The reading date can fall in the following year.

If the statement includes the breakdown, select **Enter the cost split** and enter the **Involuntary share** and **Voluntary share**. Both shares must add up to the total to the cent. For example, an €800.00 cost may include a €250.00 involuntary share and a €550.00 voluntary share.

You can record past periods in the active workbook. As with water readings, each period stays within one calendar year and periods for the same property must be distinct. Use the reading history to correct or delete a reading. The chart adds up costs by year. The report lists informational costs by period, already included in condominium charges.

Details can be filtered across all twelve months of the active year and by description, with matching subtotals. The **Common property expenses** summary provides the same combinable filters and recalculates its total from visible rows only. A residence shows electricity, gas, and water quantities and costs, condominium, Phone/Internet, and TV licence, plus separate yearly consumption and spending charts. Every property plots commercial values on the actual valuation dates; rentals plot income and expenses on actual receipt dates. Their **Rent instalments** table instead follows the due date/period and distinguishes Paid, Paid late, Overdue, and Awaiting payment: a June rent received in July remains assigned to June and does not settle July. Planned rent rows stay out of ordinary property entries and subtotals; if still overdue at year rollover, they retain their original due period. When adding a new rental-property income entry with the Rent category, you can also create the monthly recurring rent and link the current instalment to it.

For a rental property, the card also shows an **annual return** chart and the detail adds the **monthly percentage return** below commercial value. Monthly yield is `(confirmed rent income for the due period − confirmed property expenses) / reference commercial value`; it is not annualized. Late rent therefore remains in its due month. Planned rows and missing or zero property values do not create points. The tooltip exposes income, expenses, and the value used by the calculation; applying the same ownership share to numerator and denominator does not change the percentage.

Compact single-series cost and consumption bar charts and Overview spending-by-category bars use the same colours as the cost-per-km comparison: green for the minimum, orange for intermediate values, red for the maximum; ties share a colour and a constant series is green. Colours compare the recorded values in each individual chart, not a budget or an efficiency judgement. Rental property income/expense charts use paired compact columns with a common scale: teal for income, relative colours for expenses, separate values and legend labels. Dates remain available through horizontal scrolling. Return and asset value charts retain their own legends.

### Owner reports

Open the property details and choose **Property report**. Select **Current year** or **Full history**, enter the two owners’ names, and choose **Print** or **Save PDF**. Names are used only in the document and are not saved to the workbook; percentages come from the property’s ownership share and its complement.

The report separates actual income and expenses, forecast expenses, projected total, and cent-reconciled owner shares. It includes annual cost trends, condominium movements and totals, electricity/gas/autonomous cold-water costs and consumption, Phone/Internet cost, and market value. Condominium cold and hot water readings and their informational cost appear in a separate statistical section and are not added to expenses. The condominium heating table shows the periods and shares recorded within the report scope. The other tables are monthly for the current year and yearly for the full history. Closed years use the aggregate actuals preserved by rollover, while the active year also shows the individual records still available. Forecasts include only planned expenses linked to the property from today through 31 December.

Printing uses the system dialog. **Save PDF** opens a native dialog and does not add the document to the workbook or its backups. The report contains financial data; store and share it with the same care as the ContaMì workbook.

## 7. Vehicles

Use **New vehicle** to record its name, make, model, fuel type, and purchase/sale dates and prices. Disposed vehicles remain available for historical comparisons after rollover, with names, UUIDs and metadata retained; they are not reactivated and do not generate new instalments. If a previous-version rollover already lost a vehicle record, ContaMì does not invent a vehicle name.

In the same form, enable **Manage financing** and enter installment amount, frequency, next due date, remaining installments or an end date, category, payment method, and account/cash register. The vehicle and plan are saved together: ContaMì creates one linked Recurring Item and one Transaction↔Vehicle record pair classified as **Installment** for each occurrence. Repeated edits do not duplicate the plan. Use **Change rate** in the same section for future amount changes; the base rate and confirmed installments remain unchanged.

**Close** and **Reopen** act on both the vehicle and its plan, removing or regenerating planned occurrences only. A vehicle with confirmed records cannot be permanently deleted: close it to preserve its history. Disabling financing removes an unused plan or closes it while retaining confirmed installments.

**New cost / reading** records fuel, installments, road tax, insurance, tyres, routine maintenance, repairs/extraordinary maintenance, valuations, and other costs. Every cost requires date, description, category, and payment method and is mirrored to Transactions. For every non-valuation entry, select **Split automatically in half** and choose who paid: ContaMì keeps exactly one linked Vehicle entry, Transaction, and Shared Expense.

When you enter the **Odometer**, ContaMì suggests **Distance travelled** by subtracting the latest certain earlier reading for the same vehicle; at the start of a year it can use the closing odometer retained in history. The suggestion remains editable, for example after an odometer replacement. For fuel records, entering the amount and **Price per litre** automatically calculates **Litres**, which you can still adjust. **Fuel type** offers Petrol, Diesel, LPG, Methane, Electricity, and Hydrogen; choosing `—` leaves the field empty.

The dashboard shows confirmed current-year costs, fuel, and distance; each vehicle card shows recorded lifetime costs. Details show the categories, Other costs, Total vehicle costs, **Operating cost/km**, **Overall cost/km**, Distance travelled, and Kilometres / Litre, plus yearly figures. The recorded total in the boxes differs from the overall-cost numerator, which may include informational purchase or down-payment amounts.

**Operating cost/km** is `(recorded costs − confirmed instalments − acquisition already included in costs) / recorded distance`. The chart compares this value, including closed vehicles. **Overall cost/km** adds the single-payment purchase price or the down payment plus confirmed instalments to operating costs. It never adds the full financed price to instalments; planned instalments and sale price are excluded. This measures recorded payments, not depreciation.

In **Edit vehicle**, **Purchase payment** offers Automatic, Single payment, or Financed. Automatic detects financing from linked plans or historical instalments; otherwise it uses Single payment. For financing, enter **Down payment already paid**, including `0` when none was made; empty means unknown. **Acquisition already included in costs (excluding instalments)** identifies acquisition/down-payment amounts already entered as expenses or included in historical totals: it is excluded from operating costs and not added twice to overall costs. Empty means `0`. These fields are informational and create no Transactions or changes to balances or instalments.

Without a purchase price or down payment, overall cost shows known payments with **Incomplete purchase data**, not a definitive total. Recorded acquisition exceeding costs or known acquisition, instalments with Single payment selected, or totals below instalments produce **Inconsistent purchase data** and `—` for unavailable ratios. Without distance both ratios show `—`. Manually check acquisition included in old summaries: the app cannot identify it from descriptions. Coverage reflects available data and does not certify historical completeness.

Km/l divides total recorded lifetime kilometres by total litres, rather than averaging annual ratios; without recorded litres it shows `—`. Comparison columns are rectangular: minimum costs green, intermediate costs orange, maximum costs red, with ties sharing a colour. A single vehicle or equal costs appear green; zero operating cost remains zero. Planned instalments stay labelled in the list but are excluded from incurred costs and the filtered confirmed total.

LibreOffice may resave boolean cells as `TRUE()` and `FALSE()`: ContaMì recognizes these two constants even when the cached `FALSE()` result is missing, without executing formulas. Manual edits must still preserve the expected sheet names, columns, and data types.

When saving an edit, the window closes only after success. If saving fails, the error remains visible inside the window and entered fields are preserved; Save is disabled while the operation is pending. If another app changed the workbook, reopen it before repeating the edit. Editing only the vehicle price, manufacturer, model, or notes does not regenerate or revalidate its existing financing plan.

## 8. Investments and savings

**New investment** supports stocks, funds, savings sheets, ETFs, bonds, and other non-pension savings. Enter type, provider, opening date, optional parent/group, and an optional initial contribution with its affected account. You can also enter an optional ISIN: ContaMì trims surrounding spaces, converts it to uppercase, and checks its format and check digit without contacting external services. The initial contribution immediately establishes countervalue and creates its linked Transaction. Investments are grouped by customizable type, with a subtotal for each group.

In **New investment** and **Edit investment**, the optional **Units/Quantity** field records units held on the selected **Unit date**. When creating an investment with an initial contribution, use its opening date if the quantity belongs to that purchase. A later change to the quantity adds a dated observation and retains earlier observations. Contributions and Liquidations can record units bought or sold, to eight decimal places; their euro amounts stay separate. The detail shows the unit balance, change by date, and a separate chart below the capital/countervalue chart. If the first confirmed Contribution records units bought and there is no earlier position history, the chart starts there: 75 opening units plus 25 bought later equals 100 held. If a movement omits units, the later balance remains unknown until another observation. Units of different instruments are not added together in groups.

Open an investment for its detail. Movements can be filtered together by description and month, with Contribution and Liquidation subtotals following the visible rows. **New movement** records only **Contribution** or **Liquidation**; **Update value**, also available beside **Edit investment** in the detail dialog, adds a valuation used by dashboards and net worth. Investments and movements can be edited or deleted with confirmation.

The investment card displays its countervalue in red when it is below net invested capital, calculated as confirmed Contributions minus confirmed Liquidations. **Overall result** also shows countervalue minus net capital, with a percentage only when net capital is positive. It differs from the monthly/yearly return: a period can be positive while the position remains at a loss since opening. A new Contribution raises both capital and countervalue and is not itself a gain. Valuations and planned operations do not change that comparison capital.

The Investments page, every card, and its detail expose four lifetime values: **Initial invested capital**, **Subsequent contributions**, **Total liquidations**, and **Invested/liquidated balance**. The balance is initial capital + subsequent contributions − liquidations. ContaMì uses confirmed movements only and does not count valuations; for years closed by rollover it uses the `Investment History` annual aggregates without adding any overlapping detailed row a second time. New year rollover also keeps the available dated detail with its actual dates, without re-posting cash movements. Contributions and withdrawals already covered by annual summaries are not counted twice. When aggregate-only or partial history cannot identify the first contribution separately from later ones, both figures are undetermined; net capital still uses known totals. Manual corrections always count as subsequent contributions or liquidations instead.

Investment details support full-history, current-year or past-years scope together with month and description filters for the available history. Rows archived by rollover are read-only; Corrections remain editable. Missing detailed history does not mean zero, and does not imply recovery of a former archive.

Every leaf-position card offers **Correction**. Enter a date, choose whether to increase Contributions or Liquidations, and provide amount, description, and notes; the same dialog can add, change, or remove the position’s ISIN. The Correction and ISIN are saved together: cancellation, validation failure, or an external conflict applies neither change. The record aligns inherited data, creates no Transaction, and changes no account/cash register, liquidity, or current value. It remains visible and editable in the detail and survives year rollover. An up/down arrow beside current value compares the latest available valuation with the previous one; equal values or fewer than two observations show no arrow.

During its opening calendar year, each card contains a compact **monthly return** chart; from later years it shows the **annual return** chart. In the detail, the monthly percentage return always remains below the invested-amount/countervalue chart. Below the Investments-page summaries, a global annual chart compares **Securities**, **Funds**, and **Savings plans**: for each type, ContaMì first aggregates leaf-position values and flows and then applies the formula, without averaging individual returns. Each monthly point compares the month’s latest confirmed valuation with the previous observation and applies Modified Dietz over the actual interval between those dates. The first Contribution at opening is initial capital and is not treated as a gain or as a mid-period flow; later Contributions and Liquidations are separated from performance, while Corrections and planned rows are excluded. A month without a valuation keeps no point, but the line reaches the next available observation, whose multi-month interval is marked partial. The dashed line shows the arithmetic mean of visible returns; the tooltip stays above the plot and shows observation dates, opening value, ending value, net flows, and weighted base. Complete years geometrically link twelve covered intervals; summaries from two consecutive years instead produce a labelled **estimate** from prior and current closing values, assuming only later flows occur halfway through the period. A first year without a prior summary is calculable only when opening capital can be derived from the opening Contribution.

A Contribution/Liquidation requires the affected account and creates exactly one linked cash-outflow/inflow transfer; a Transaction assigned to an investment creates or updates that same movement and account. Editing it from Transactions shows the standard **Expense** and **Income** types and never exposes the technical **Neutral between accounts** option. The rule applies to one-off operations, initial contributions, imports, and recurring plans; confirming a planned occurrence and every later edit preserve the existing pair and its UUIDs without duplicating it. If an imported historical movement predates the opening interval of the account/cash register now carried by the workbook, its amount, description, category, or type can be corrected while retaining the original date, method, and account/cash register: capital uses the corrected value while the movement remains outside current-year liquidity. Moving it to another invalid date or association is still rejected. Countervalue starts from contributions, resets at each valuation, and then incorporates later confirmed movements; planned Transactions and Corrections change neither countervalue nor current liquidity. The **Recurring** badge appears only on Transactions explicitly linked to a recurring item. Declaring a periodic contribution requires the account and also creates or updates the Recurring Item and the year’s planned transactions.

When an existing workbook is opened, ContaMì automatically reconciles asset movements that lack a link. It uses only explicit references or exact unique matches, keeps a recoverable backup, and reports ambiguous cases without changing them.

ContaMì is a record-keeping tool. It does not provide financial advice or market prices.

Turn off **Show closed investments** to hide closed cards. Turn it back on to see their dark backgrounds and use **Reopen**. Your choice stays in effect as you navigate the app. Closed cards are visible at launch.

### Investment reports

On the **Investments** page, choose **Investment report** for all non-pension positions; in a position’s details, use the same action for that position alone. Select **Current year** (the months of the workbook's active year) or **Full history** (years), then **Print** or **Save PDF**. Printing uses the system dialog, while PDF export uses a native destination dialog. If you cancel the dialog, you can retry from the same modal. The report does not change the workbook or join its backups.

For each currency, the document shows opening capital, later contributions, withdrawals, net invested capital, current value, overall result, and its percentage when net capital is positive. One chart compares capital with value; another shows monthly or yearly period returns. Tables include periods, the date of the latest available valuation, coverage, positions, and retained individual entries. Groups include leaf positions only, and different currencies are neither converted nor added together.

**Overall result** means current value minus net invested capital. **Period return** follows Modified Dietz or the declared historical estimate: a Contribution or Withdrawal is not a gain or loss. Corrections change book capital but not period return. Archived years may have annual summaries only; missing valuations and partial periods remain marked, with no invented future values. The detailed table is limited to 2,000 entries per currency while totals use all validated data. The PDF contains personal financial information, so store and share it carefully.

## 9. Private pension

The **Private pension** section is separate from other investments and uses two levels:

- **Create pension** adds the main collector, such as **Fondo Pensione Fideuram**;
- **Create compartment** adds a position associated with an existing pension, such as **Linea Equilibrio**, **Linea Crescita**, or **Linea Valore**, with an optional ISIN; the pension collector does not require one.

The pension card totals its active compartments without duplication. The page, collector, compartment cards, and their details also show Initial invested capital, Subsequent contributions, Total liquidations, and Invested/liquidated balance; collectors sum active compartments only. Its value turns red when it is below the total net capital invested in active compartments. Every compartment card also offers Correction, which creates no Transaction and changes only those summaries, plus an arrow comparing its latest two valuations. Each compartment dialog filters records together by description and month and shows the matching subtotals. One-off and recurring real Contributions and Liquidations each keep exactly one linked Transaction with the correct cash effect. Countervalue includes confirmed movements, with each valuation establishing a new reference value; the collector aggregates those compartment series without duplication.

Monthly and annual return charts follow the same rules as investments. Each compartment and collector also shows an **Overall result** separately from the period return. For a pension collector, ContaMì aggregates the values and flows of compartments applicable to each period before calculating the percentage; it never adds or arithmetically averages child returns. If compartments use different currencies and no conversion rate exists, the aggregate return is hidden while individual returns remain available.

Turn off **Show closed compartments** to hide closed compartments from the page and from each fund’s detail table. Turn it back on to see them with a darker background. Your choice stays in effect as you navigate the app. Closed compartments are visible at launch.

### Private pension reports

On the **Private pension** page, choose **Private pension report** for all pensions. The same button on a collector card or in its details prepares a report of its compartments; on a compartment card or in its details it prepares a report of that position alone, even when closed. Choose **Current year** (the months of the workbook's active year) or **Full history** (years), then **Print** or **Save PDF**. Printing uses the system dialog; PDF export uses a native destination dialog. Cancellation leaves the modal open so you can retry. If there are no compartments, the document shows an empty state rather than invented values.

For each currency, the report shows initial capital, later contributions, withdrawals, net capital, value, overall result, and its percentage when net capital is positive. The compartment table repeats these flows and results for each position so you can reconcile the total; one chart compares capital with value and another shows monthly or yearly returns. The period table gives valuation dates, coverage, and partial periods. Collector and all-pension totals include active final compartments only, never the collector itself. Currencies are separated without conversion, and aggregate returns are calculated from combined values and flows rather than averaging compartment percentages.

Overall result and period return have different meanings, as in [Investment reports](#investment-reports): contributions and withdrawals are flows, not gains or losses, and Corrections do not enter the return. Missing valuations, partial periods, and archived annual summaries are marked; future annuities, tax benefits, and unrecorded costs are not estimated. Details are capped at 2,000 rows per currency without truncating totals. Generation is local and read-only: the PDF is not added to the workbook or backups and should be protected like other personal financial data.

In the workbook, pensions and compartments remain in the `Investments` table, identified by the reserved pension type and parent/child relationship. Corrections use explicit kinds in `Investment Entries`; older files migrate deterministically without changing existing columns.

## 10. Recurring items and installments

**New recurring item** covers subscriptions, services, standalone installments, rental income, and periodic investments. Enter direction, amount, frequency (including monthly or yearly one-off), category, payment method, matching account or cash register, next due date, and optional end date/installments left. A periodic investment can link to an existing investment or pension compartment, and rental income can link to its property. Vehicle financing is created from the **New/Edit vehicle** form instead.

The view shows monthly equivalent, active item count, and **Installments left**: payments still due on active installment plans, including Vehicle plans, over their full duration beyond the workbook year. It uses the explicit remaining count or, when absent, derives it from next due date, frequency, and end date; an end date always caps the count, and confirmed scheduled dates are excluded. For example, a synthetic monthly plan from 2 December 2026 through November 2028 has 24 payments left. Separate plans contribute separately to the total. If both the count and end date are missing, the card indicates an unavailable value instead of zero. Hover or keyboard-focus the **Installments left** card to see each plan name, remaining count, and next due date. Filters by name, type, and month update both totals and card details. **Reset filters** clears search, restores all types and all months, and updates the summaries. Editing, deletion, close, and reopen are available; a vehicle-managed plan has no **Close** action and deletion is disabled: its Vehicle card controls status and deletion. In **Edit vehicle**, disabling **Manage financing** ends the plan while preserving confirmed payments; schedule editing and **Change rate** remain available in Recurring. Hovering **managed by Vehicles** also explains this rule.

To change an amount without rewriting history, open **Edit recurring item** and choose **Change rate**. Enter the new amount and effective month: ContaMì normalizes it to the first day of that month and previews how many planned occurrences will change before confirmation. You can add multiple changes and edit or cancel them until they are part of confirmed operations. For example, a synthetic base rate of €50 with a €65 change effective in October remains €50 through September and becomes €65 only for unconfirmed occurrences from October onward. The base amount, confirmed operations, UUIDs, and links remain unchanged; installment plans also retain their remaining count, next due date, and end date. The history is applied deterministically after close/reopen, schedule regeneration, and year rollover.

If an installment plan began before the current workbook, enter the first unpaid installment under **Next due date** and only the payments still due under **Installments left**, not the plan’s original total. For example, for a 12-payment plan started last year with 4 payments still due, enter the actual next due date and `4`.

For non-installment recurring items, ContaMì generates **planned** transactions through the end date or year end. For installment plans, it generates only the remaining number of payments, always within the optional end date. Confirming an installment makes it effective, reduces the remaining count, and automatically closes the recurring item after the final payment while retaining confirmed rows in history. Loading also closes any installment plan that is still active after already reaching zero, removing only its obsolete planned rows. During year rollover, the new workbook keeps the updated balance and regenerates only the installments still due in the new year. The app never executes payments.

### Recurrence and sharing on the same expense

In expense **New/Edit recurring item** forms, select **Share every occurrence**, choose **Paid by** and **Your share (%)** (50 for equal halves). The partner receives the complementary share; rounding reconciles to the cent. Changing the plan's payer, percentage, or sharing updates planned occurrences only, preserving confirmed payments and settlements. Future rate changes scale shares using the configured ratio. Income and investment plans do not offer sharing.

In expense **New/Edit transaction** and **New/Edit shared expense** forms, enable **Make this expense recurring**. Choose **Create a new recurring plan**, frequency, **First due date**, and an optional end date, or link the record to an existing plan and enter its **Due date**. The record's date remains the actual payment date and may differ from its due date. An already linked record can change plans or be detached; save the detachment first before creating a separate plan. Another confirmed record for the same occurrence blocks linking.

The entered expense becomes the first occurrence without creating another payment for that due date. The plan takes its description, amount, category, payment method, and account from the expense, preserving the payer and custom share ratio when shared. Later occurrences are generated as **planned** until the end date or year-end. Shared occurrences also appear immediately under **Shared expenses**, marked **Planned**. When paid, choose **Confirm** there or under **Transactions** and check the actual payment date; only then do they affect the balance to settle. Confirming payment does not mean the partner has reimbursed their share; **Mark settled** remains a separate step. Use **Recurring** to edit or close the plan and retain it across year rollover.

Disabling recurrence on a Transaction or Shared expense detaches that record only; it does not close the plan. Changing one record's sharing or shares does not change the series; edit the plan for future occurrences. Links use explicit identifiers: similar descriptions never automatically reattach a detached expense. For example, a synthetic €100.01 expense with a €30 personal share retains the initial €30/€70.01 ratio in its plan.

**Schema v16**, introduced in 1.27.0 with a backup, is unchanged in version **1.27.6**. Migration leaves existing schedules without series sharing and preserves individually shared expenses. Schema v16 requires 1.27.0 or later; keep the backup if returning to an older app.

## 11. Shared expenses

The view opens on **All months**, making future occurrences visible. Filter by month or description, or use **Reset filters** to restore the complete list. **Planned** rows display the plan's payer and shares and offer **Confirm**; their future shares are not yet actual debts.

All three summaries use the current filters:

- **Shared balance:** shares of confirmed, unsettled expenses only. Planned occurrences are excluded.
- **Filtered total:** full amount of all visible rows, including settled, pending, and planned expenses; **Including planned** identifies the forecast portion separately.
- **Settled expenses:** full euro amount of confirmed, settled expenses, with their count displayed underneath. Planned rows are excluded from both values.

**Confirm** records payment using the actual payment date without duplicating the occurrence. **Mark settled** records the separate reimbursement of a confirmed expense. Whole-month settlement includes the selected month's confirmed expenses even when search hides some; printing pending items includes only visible, confirmed, unsettled expenses. Planned rows are excluded from both actions.

Create a shared expense in its dedicated view, select **Shared expense** on a Transaction, or choose **Split automatically in half** while entering a Property or Vehicle expense. Every route keeps exactly one record in each linked view. The default split is 50/50; the dedicated form can adjust the two shares.

- When you paid, a positive balance is owed to you by the partner.
- When the partner paid, a negative balance is what you owe.
- **Mark settled** closes one balance; **Reopen balance** makes it pending again.
- Combinable description and month filters show subtotals for visible rows only; when a month is selected it can be settled with one action.
- **Print unsettled** prepares a printable list of pending rows for the selected month.
- Editing or deleting updates the linked Transaction automatically.

## 12. Accounts, categories, methods, and taxes

Under **Settings** you can add bank or other accounts; create one or more personal, family, or business cash registers with an optional default funding account; inspect each current balance; and close or reopen them independently. You can also create, edit, and delete bilingual categories with distinct income/expense/both badges; create, edit, and delete payment methods; manage custom investment types; and create or edit property taxes with their scope and number of instalments. A usage counter is shown for catalogs. Referenced taxes can be archived and reopened but can be permanently deleted only when their usage count is zero. Other catalog items already referenced by financial history cannot be deleted, preventing orphaned records.

## 13. Excel templates for previous data

Under **Settings → Data import** you can generate and import eight `.xlsx` templates: residence, rental properties, transactions, investments, pension fund, shared expenses, recurring items, and vehicles.

Each v3 file has one visible `Dati - Data` sheet, stable technical headers, bilingual descriptions, colors distinguishing required, conditional, and optional fields, and up to 5,000 rows. Dates and amounts remain real Excel values. Closed fields provide drop-down lists; when a workbook is open, active categories, methods, accounts, cash registers, investment types, and taxes are embedded with unambiguous UUIDs. Every monetary row identifies its account or cash register; an internal transfer also identifies its destination. The Investments and Pension fund templates include an optional `isin` column; the importer continues to recognize v1 and v2 templates without inventing a missing value.

Templates can also be generated without a workbook: available system values are included without temporary UUIDs. During import, a textual reference is accepted only when it exactly and uniquely matches an active workbook item.

To import, first open the destination workbook, choose **Skip**, **Create new copies**, or **Update** for exact matches only, then select **Import completed file**. The preview shows valid and rejected rows, conflicts, planned actions, aggregate amounts, and row/column errors. No data is written until you choose **Confirm import**; closing the preview leaves the workbook unchanged. Confirmation performs one save with external-change detection and a recoverable backup.

Do not rename sheets or headers and do not add formulas, macros, external links, embedded objects, or extra sheets: these are rejected. Correct the file and preview it again when a row reports a missing or ambiguous reference. See [documents/import-template-spec.md](documents/import-template-spec.md) for the contract and [documents/import-guide.md](documents/import-guide.md) for error recovery.

## 14. Language, theme, and preferences

- **Language → Automatic**: Italian only on an Italian system, English otherwise.
- **Theme → Automatic**: follows system theme changes in real time.
- Manual Italian/English and Light/Dark overrides are immediate and persistent.
- User-authored content is never translated.

## 15. Year rollover

1. Ensure another application is not editing the workbook.
2. In **Settings**, select **Close year** and confirm.
3. Choose an unused name for the new year. In Numbers mode, both the `.numbers` name and its `.contami.xlsx` sidecar name must be free. If either name is taken, select **Close year** again and choose another path.
4. Verify that the new year is active. Keep and archive the prior workbook, which remains intact at its original path.

ContaMì reopens the new workbook and, in Numbers mode, also reopens and verifies the Numbers copy before activating the year. If mirror preparation fails, the current year remains active and you can retry with the same name. If rollover stops after creating a file in the selected folder, the current year remains active and any new copies already created are retained. Choose a different name to retry. To inspect a recovered copy, use **Open existing workbook** on the new `.xlsx` or the `.contami.xlsx` sidecar.

The selected folder must support hard links to create the files exclusively. If the volume lacks support, choose a folder on a compatible volume, such as APFS on macOS or NTFS on Windows. A crash or cleanup error may also leave a hidden `.contami-rollover-*` temporary folder beside the files.

The new workbook contains categories, methods, investment types, the complete tax catalog including archived taxes needed by history, active accounts and cash registers with closing balance as opening balance and still-valid funding associations, active properties/investments, vehicle records including retired vehicles, latest property valuations and available investment history, valid active recurring items with the next applicable due date and their rate histories (including changes effective in the new year), and unsettled shared expenses from the closed year. All postings dated from January 1 of the new year onward retain their UUIDs, amounts, notes and linked records (including settled or unsettled future shared entries); closing balances and the previous year’s summary stop at December 31. A vehicle-financing recurrence is carried only together with its active vehicle. It also carries aggregate yearly history plus detailed annual actuals for each property (income, expenses, value, and utilities), investment/compartment (value, contributions, and withdrawals), and vehicle (cost categories, distance, and consumption), plus manual investment Corrections kept separately because annual actuals exclude them. Heating readings follow the properties carried into the new workbook.

It does not contain prior-year individual accounting transactions, but preserves available detailed history for retained investment positions without cash-posting links that could create a second Transaction. Retired vehicles remain in history; closed investments stay excluded unless needed for retained future postings. Inconsistent future links stop rollover before the new file is written; check the transactions and retry. Do not manually re-enter January postings already present in the new workbook. The prior workbook remains byte-for-byte intact, including its original future entries, which do not enter its balances in ContaMì. If its static Excel Overview was generated by an older version, it may show outdated figures until a normal save: rollover does not change it. The annual summary in the new workbook is recalculated. To repeat a rollover already completed: retain both original files, open a copy of the previous year first (opening may migrate its schema), and choose a new, unused filename for the next year. Check balances, January postings and historical data before entering only genuinely new postings. ContaMì does not reconstruct missing history in an already-rolled workbook from a previous version.

## 16. Workbook and backups

Main sheets are `Overview`, `Schema`, `Categories`, `Payment Methods`, `Investment Types`, `Tax Types`, `Accounts`, `Transactions`, `Properties`, `Property Entries`, `Property Water Readings`, `Property Heating Readings`, `Investments`, `Investment Entries`, `Investment Detail History`, `Recurring Items`, `Recurring Rate Changes`, `Shared Expenses`, `Vehicles`, `Vehicle Entries`, `Annual Summaries`, `Property History`, `Investment History`, and `Vehicle History`. Hidden `_Meta` stores schema version and active year. The current schema is v19. Workbooks from v1 to v18 migrate on opening with a backup. Version 19 adds `Investment Detail History`, separate from `Investment History` annual aggregates, retaining available historical UUIDs, dates, amounts and quantities without account or transaction links. Migration creates an empty new table and does not invent detail already lost. Version 18 stores the period, reading date, and measurement type. Annual readings from the first v17 preview retain their amounts and cover 1 January through 31 December. The date and measurement type remain blank until entered. Version 7 stores each cash register’s default funding account, internal-transfer source and destination, and the account/cash-register reference of linked records; version 8 adds `dueDate` to Transactions and Property Entries so due period and actual date remain separate. Migration assigns due dates automatically only to still-planned rows, whose former date is unambiguous; it does not guess the period of confirmed historical receipts. Version 9 adds rate history by recurring-item UUID, amount, and first day of the effective month. Version 10 adds explicit Contribution/Liquidation correction kinds without adding workbook columns. Version 11 adds the last observed closing date and annual return, method, coverage, and partial-period status to `Investment History`; migration leaves non-reconstructible historical results absent rather than inventing percentages. Version 12 adds the optional `isin` column to `Investments`. Version 13 adds `quantity` to `Investment Entries` and a zero-amount `unit_snapshot` kind without assigning unknown units to older records. Unit observations create no Transactions; rollover and the Numbers copy retain known balances. Existing v3 import templates remain supported and leave quantities unknown until an observation is recorded in Edit investment. `Property History` also keeps yearly aggregated Phone/Internet and Condominium costs. Version 14 adds `Property Water Readings` and separate `Property History` aggregates for condominium cold/hot water, coverage, informational cost, and optional closing progressive readings. Migration does not reinterpret history: `waterCubicMeters` and `waterCost` remain autonomous cold water, while the new condominium values start unknown.

Version 15 adds informational Vehicle purchase metadata: migration does not invent down payments or payments and creates no financial movements. Version 16 adds shared recurring schedules, retaining payer and share proportions. Future occurrences remain planned and do not affect shared balances or settled expenses; Filtered total distinguishes the planned portion.

Do not rename sheets or columns if you want ContaMì to reopen the file. You may freely read, copy, and archive it.

Before passing a file to the Excel parser, ContaMì checks its ZIP structure without expanding its contents. A workbook may contain at most 4,096 entries; its central directory may not exceed 4 MiB, one expanded entry 128 MiB, or all expanded entries 256 MiB; the maximum expanded-to-compressed ratio is 200:1. Entry names are limited to 1,024 bytes, extra fields to 16 KiB, and comments to 4 KiB. The 250 MiB file limit and post-open schema limits also remain in force.

Truncated, encrypted, or ZIP64 archives, duplicate or overlapping entries, abnormal paths, inconsistent local/central metadata, unsupported compression, nested archives, macros, ActiveX, embedded objects, and external links are rejected before parsing. Rejection does not modify the file, and its message contains no path or financial content.

Before replacing an existing workbook, ContaMì creates a backup in the adjacent `.contami-backups/by-workbook/<identifier>/<workbook-name.xlsx>` folder and retains the latest 10 in that folder. The identifier derives from the full workbook filename. Older-format backups remain at the root of `.contami-backups` and are excluded from rotation. It first writes and verifies a temporary file, then replaces the active file. A backup is accepted only when its SHA-256 fingerprint matches the loaded revision.

On opening and after every save, ContaMì captures the workbook’s size, modification time, and SHA-256 fingerprint. It checks them twice before commit, with the final check immediately after backup; even an external edit that preserves size and timestamp blocks the save. During this phase, a small cooperative lock with random identifiers and a five-minute expiry is created beside the workbook; it contains no path or financial data. Two overlapping ContaMì saves therefore cannot both replace the same revision. Excel and Numbers do not honor this lock, so continue to avoid concurrent edits.

If a manual edit creates duplicate UUIDs in workbook tables, ContaMì keeps the first occurrence and assigns new UUIDs to later occurrences when the file is reopened. No row or financial information is deleted, and unambiguous links are realigned. The repair changes only the required cells, is verified before replacement, and preserves the previous version in `.contami-backups`. The app displays a notice after performing this repair.

## 17. Troubleshooting

### The configured file was moved or deleted

ContaMì still opens and returns to the **Not configured** state without creating a replacement automatically. Use **Open existing workbook** to select its new location or **Create new workbook**. The stale path is removed from preferences; existing backups are not deleted.

### “Another app changed the workbook”

Close Excel/Numbers and use **Open existing workbook** to reload the on-disk version. ContaMì blocks the save instead of overwriting external changes.

### Active or expired save lock

An active lock means another ContaMì operation is completing its commit; wait and try again. If a crash leaves the lock expired, ContaMì asks for confirmation on the next attempt before removing only the lock file and retrying the operation. Confirm only after closing other instances or copies of the app; the workbook and backups are not deleted. Do not manually remove an active lock.

### Numbers mirror is not updating

The `.xlsx` sidecar is already safe. Close Numbers windows and confirm Numbers is installed, including as `/Applications/Numbers Creator Studio.app`; ContaMì identifies it through Apple bundle id `com.apple.Numbers`. Retry without deleting the sidecar.

### Invalid or oversized file

ContaMì accepts only ContaMì-schema `.xlsx` files up to 250 MiB whose ZIP structure stays within the limits above. If the message reports an unsafe structure, verify the file’s source and do not bypass the check; if it reports an opening limit, use a smaller valid copy. In both cases the file remains unchanged and the app returns to **Not configured** without saving empty data over the rejected file. The remembered path stays in preferences for diagnosis: select the correct workbook or restore a copy from `.contami-backups`.

### Preferences reset to Automatic

The local settings file may be missing or invalid. Financial data remains in the workbook; reopen it and choose preferences again.

### Unexpected dashboard value

Check transaction account links, recent valuations, active/closed state, workbook year, and consistent currency usage.

### Empty report or unavailable return

Check the workbook's active year, the selected position, and compartment status: the all-pension and collector reports sum active final compartments, while a report for one compartment can also show a closed one. A collector without compartments shows an empty state. Period returns need sufficient valuations and flows; gaps and partial periods are shown rather than estimated. If PDF export is canceled or fails, the workbook stays unchanged: retry from the modal and check that the destination folder is writable.

## 18. Security and limitations

- Protect workbooks with operating-system permissions, FileVault/BitLocker, and encrypted backups when appropriate.
- ContaMì does not encrypt workbooks or manage spreadsheet passwords.
- Do not place sensitive workbooks in cloud-synced folders unless you accept that provider’s terms.
- The renderer uses a strict CSP: production accepts only local scripts and stylesheets, rejects style attributes and connections, and keeps network access blocked.
- Unsigned builds can trigger operating-system warnings.
- Source patch 1.27.1 removes the remaining dependency findings: the full audit reports zero known vulnerabilities, without exceptions or temporary expiry. Distribution checks again block any advisory or audit error. Data, formulas and schema v16 are unchanged; see Releases for packages actually published. See the [security model](SECURITY_MODEL.md) and [inventory](documents/dependency-maintenance.md).
- Native Numbers mirroring depends on Apple automation and may require macOS consent.

See [SECURITY_MODEL.md](SECURITY_MODEL.md) for technical controls and residual risks.

## 19. Updates and removal

Close ContaMì and keep a workbook copy before updating, then install the new release over the old one.

Version 1.23.0 updates the runtime to Electron 44 and the verified development dependencies without changing features, data, or the workbook schema. It requires macOS 13 or later; macOS 12 users can continue with `v1.22.2`. Version 1.22.2 shows the total and categories behind Vehicle cost/km, separates any unitemized historical costs, and excludes planned instalments from incurred costs. It does not automatically change historical data or the workbook schema. Version 1.22.1 fixes a Vite development-configuration warning. Keeping a copy first remains recommended for every update.

To remove the app on macOS, close ContaMì and move `Contami` from **Applications** to the Trash. On Windows open **Settings → Apps → Installed apps**, find `Contami`, and choose **Uninstall**. Removing the app does not delete user-selected workbooks or `.contami-backups`; they stay in their folders and should be removed only manually after reviewing their contents.


Workbook schema v15 adds optional `purchasePaymentMode`, `purchaseDownPayment`, and `purchaseCostRecorded` fields to `Vehicles`. Migration from v14 uses a backup without inventing amounts; rollover and round-trip preserve them. Import templates v1/v2/v3 remain compatible and preserve existing metadata on updates; enter these fields in the Vehicle form.

Version 1.24.0 adds operating and overall cost/km and upgrades the workbook to schema v15 with backup and conservative migration. It also includes Km/l, rectangular columns, LibreOffice boolean constant compatibility and save feedback inside dialogs. It retains Electron 44 and the macOS 13 minimum from 1.23.0. The following dependency maintenance, including Lucide 1.57.0, Node types 26.6.5, and typescript-eslint 8.71.2, does not change features, the workbook schema, or the app version.

Source version 1.25.0 adds printable investment reports; 1.26.0 adds private pension reports using the same local PDF engine. Both keep workbook schema v15. For published packages and checksums, see [Releases](https://github.com/gloutchov/Contami/releases).

C42 maintenance prepares patch release `1.26.1`, updating React and the tools used for testing, static checks, and packaging. It requires no workbook migration or changes and keeps application workflows unchanged. Before updating, retain a copy of your data and verify the checksum of the package published on the Releases page. macOS 13+ and Windows x64 requirements and unsigned-build warnings still apply.

Version **1.27.2** updates the runtime to Electron 45.1.0 and integrates the five Dependabot proposals #136–#140. Vitest and coverage are aligned at 5.0.5. Workflows, files and schema v16 are unchanged; the full audit retains C45’s unconditional checks. Releases lists the distributed version.

Version **1.27.3** updates the source already on main after `v1.27.2`: Electron 45.2.3, Lucide 1.68.0, ESLint 10.14.0, globals 17.14.0, and Vitest 5.1.0, with `@vitest/coverage-v8` declared `^5.1.0`. Workflows, files, and schema v16 are unchanged. It is published as `v1.27.3`.

Version **1.27.4** updates Lucide to 1.77.0 and some development and test tools. Electron stays 45.2.3. Application flows, files, and schema v16 are unchanged. The release workflow pins `softprops/action-gh-release` to the v3.0.4 commit. It is published as `v1.27.4`.

Version **1.27.5** updates the runtime to Electron 45.4.1, pinned exactly, instead of the 45.3.0 proposed by Dependabot PR #153. The bot branch is not merged. Application flows, files, and schema v16 are unchanged. It is published as `v1.27.5`.

Version **1.27.6** is [published](https://github.com/gloutchov/ContaMi/releases/tag/v1.27.6) and collects the dependency maintenance already integrated into main. It adds no features and needs no workbook migration; Electron stays 45.4.1 and schema stays v16. Before updating, close the app, keep a workbook copy, and verify the official package against [SHA256SUMS.txt](https://github.com/gloutchov/ContaMi/releases/download/v1.27.6/SHA256SUMS.txt). macOS 13+ and Windows x64 requirements and unsigned-build Gatekeeper/SmartScreen warnings still apply.

Version **1.28.0** adds visibility controls for closed investments and pension compartments. Version **1.28.1** protects existing files during year rollover, verifies the Numbers copy before activating the next year, and rotates backups per workbook. Version **1.29.0** shows next January and carries future postings across rollover. Version **1.30.0** adds condominium heating and upgrades workbooks to schema v18 with a backup. Version **1.30.1** unifies the colours of compact cost and consumption charts and spending by category, without changing the schema. Version **1.30.2** updates security dependencies and makes tests reproducible across year boundaries, without changing financial logic or workbook schema. Version **1.30.3** updates Electron and UI/build dependencies without changing financial logic or workbook schema. Version **1.31.0** preserves the histories of open investments and retired vehicles across rollover, aligns rental charts and migrates workbooks to schema v19 with a backup. To repeat a rollover, preserve the originals, use a source copy and a new filename on a volume supporting hard links; in Numbers mode keep the `.numbers` file and canonical `.contami.xlsx` together. Verify the checksum before installing the package. [Latest published release](https://github.com/gloutchov/ContaMi/releases/latest).
