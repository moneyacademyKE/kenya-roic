# NSE Institutional-Grade Financial Taxonomy (400+ Keys)

This taxonomy is designed for maximum data fidelity, mirroring professional financial terminals like roic.ai and Bloomberg.

## 1. Income Statement (IS)
| Category | Standard Keys |
| :--- | :--- |
| **Top Line** | `Revenue`, `Service Revenue`, `Turnover`, `Other Income`, `Dividend Income`, `Investment Income`, `Rental Income`, `Commission Income`, `Underwriting Profit`, `M-PESA Revenue`, `Data Revenue`, `Voice Revenue`, `Messenging Revenue`, `Finance Income`, `Other Operating Income` |
| **Interest (Banks)**| `Interest Income`, `Interest on Loans`, `Interest on Govt Securities`, `Interest on Placements`, `Total Interest Income`, `Discount Income`, `Interest on Deposits`, `Fees and Commissions Income` |
| **Costs/Margins** | `COGS`, `Direct Costs`, `Direct Labor`, `Direct Overheads`, `Interest Expense`, `Contribution Margin`, `Claims Paid`, `Reinsurance Ceded`, `Net Earned Premium`, `Gross Profit`, `Operating Income`, `EBITDA`, `EBIT` |
| **OpEx Details** | `Staff Costs`, `Wages & Salaries`, `Pension Costs`, `Social Security Costs`, `Bonus & Incentives`, `Training Expenses`, `Directors Emoluments`, `Audit Fees`, `Legal Fees`, `Consultancy Fees`, `Marketing Expenses`, `Advertisement`, `Travel & Accommodation`, `IT & Communication`, `Electricity & Water`, `Repairs & Maintenance`, `Insurance Expense`, `Postage & Stationery`, `License Fees`, `Security Costs`, `Cleaning & Sanitation`, `Subscription Fees` |
| **Provisions/ECL** | `Loan Loss Provision`, `Expected Credit Loss (ECL)`, `Asset Impairment`, `Impairment of Financial Assets`, `Claims Incurred`, `Policyholder Benefits`, `Bad Debts Recovered` |
| **Taxes & Bottom** | `Finance Costs`, `Profit Before Tax (PBT)`, `Income Tax Expense`, `Current Tax`, `Deferred Tax Expense`, `Profit After Tax (PAT)`, `Net Income`, `Exceptional Items`, `Gain/Loss on Disposal`, `Fair Value Gain/Loss` |
| **Per Share** | `Basic EPS`, `Diluted EPS`, `DPS`, `Proposed Dividend`, `Interim Dividend`, `Final Dividend`, `Dividend Payout Ratio %`, `Dividend Yield %` |

## 2. Balance Sheet (BS)
| Category | Standard Keys |
| :--- | :--- |
| **Cash/Liquid** | `Cash & Bank`, `Balances with CBK`, `Deposits with Local Banks`, `Deposits with Foreign Banks`, `Short-term Investments`, `Cash Equivalents`, `Cash in Hand`, `Call Deposits` |
| **Securities** | `Govt Securities (Dealing)`, `Govt Securities (HTM)`, `Govt Securities (OCI)`, `Govt Securities (Current)`, `FVTPL Assets`, `FVTOCI Assets`, `Derivative Financial Instruments` |
| **Lending/Receiv** | `Loans to Customers (Net)`, `Gross Loans`, `NPL Raw Amount`, `Interest in Suspense`, `Loan Loss Reserve`, `Net NPL Exposure`, `Accounts Receivable`, `Inventories`, `Biological Assets`, `Due from Group` |
| **Fixed/Intange** | `Net PP&E`, `Gross PP&E`, `Investment Property`, `Goodwill`, `Intangible Assets`, `Right of Use Assets`, `Leasehold Land`, `Prepaid Lease Rentals`, `Software Costs` |
| **Investment/Subs**| `Investment in Subsidiaries`, `Investment in Associates`, `Investment in Joint Ventures`, `Long-term Investments`, `Financial Assets at Amortized Cost` |
| **Other Assets** | `Deferred Tax Asset`, `Tax Recoverable`, `Retirement Benefit Asset`, `Other Assets`, `Prepaid Expenses`, `Current Tax Asset`, `Non-current Assets held for sale` |
| **Current Liabs** | `Accounts Payable`, `Customer Deposits`, `Current Tax Liability`, `Short-term Borrowings`, `Current Lease Liabilities`, `Dividends Payable`, `Due to Group`, `Accrued Expenses`, `Provisions` |
| **Long-term Liabs** | `Long-term Borrowings`, `Deferred Tax Liability`, `Insurance Contract Liabilities`, `Investment Contract Liabilities`, `Lease Liabilities (Long-term)`, `Retirement Benefit Obligation` |
| **Equity** | `Share Capital`, `Share Premium`, `Retained Earnings`, `Other Reserves`, `Statutory Loan Loss Reserve`, `Revaluation Reserves`, `Capital Grants`, `Translation Reserve`, `FVTOCI Reserve` |
| **Totals** | `Total Assets`, `Total Liabilities`, `Total Equity`, `Minority Interest`, `Total Shareholders Funds`, `Total Equity & Liabilities` |

## 3. Cash Flow (CF)
| Category | Standard Keys |
| :--- | :--- |
| **Operating Flows**| `Cash generated from Operations`, `Net Interest Paid`, `Tax Paid`, `Net Cash from Operating Activities`, `Changes in Working Capital`, `Changes in Inventories`, `Changes in Receivables`, `Changes in Payables`, `Operating Cash before working capital changes` |
| **Investing Flows**| `CapEx (PP&E Additions)`, `Investment Purchases`, `Investment Sales`, `Acquisitions`, `Purchase of Intangibles`, `Purchase of Investment Property`, `Interest Received`, `Dividends Received`, `Proceeds from disposal of PP&E` |
| **Financing Flows**| `Dividends Paid`, `Repayment of Debt`, `Issuance of Debt`, `Principal Lease Repayments`, `Net Proceeds from Borrowings`, `Share Buybacks`, `Interest Paid on Borrowings` |
| **Summary CF** | `Net Change in Cash`, `Free Cash Flow (FCF)`, `Cash at Start of Period`, `Cash at End of Period`, `Exchange differences on Cash` |

## 4. Ratios & Disclosures (Calculated/Extracted)
| Category | Standard Keys |
| :--- | :--- |
| **Profit Margins** | `Gross Margin %`, `Operating Margin %`, `Net Margin %`, `EBITDA Margin %`, `ROE`, `ROA`, `ROIC`, `Cost to Income Ratio %` |
| **Bank Solvency** | `Core Capital`, `Total Capital`, `Total Risk Weighted Assets`, `Core Capital to RWA %`, `Total Capital to RWA %`, `Tier 1 Capital`, `Supplementary Capital` |
| **Bank Disclosure**| `Liquidity Ratio %`, `Loan to Deposit Ratio %`, `NPL Ratio %`, `NPL Provision Coverage %`, `Gross NPL Ratio %` |
| **Financial Health**| `Current Ratio`, `Quick Ratio`, `Debt to Equity Ratio`, `Interest Coverage Ratio` |
| **Market/Valuation**| `Book Value per Share (BVPS)`, `P/E Ratio`, `P/S Ratio`, `P/B Ratio`, `Dividend Yield %`, `Earnings Yield %` |
| **Off-Balance** | `Letters of Credit & Guarantees`, `Forwards & Swaps`, `Total Contingent Liabilities` |

## 5. Metadata
- `Auditor Name`
- `Audit Opinion (Unqualified/Qualified)`
- `Reporting Standard (IFRS/IAS)`
- `Restated Flags`
- `Reporting Currency`
- `Unit Suffix (Kshs '000 / Millions)`
