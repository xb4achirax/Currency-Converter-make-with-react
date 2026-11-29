import { useEffect, useMemo, useRef, useState } from "react";
import fetches from "../services/api";
import { useCurrContext } from "../contexts/useCurrContext";

const INITIAL_TARGETS = ["EUR", "GBP", "CAD", "MAD", "JPY"];

function getFlag(code) {
    const countryCode = code === "EUR" ? "EU" : code.slice(0, 2);
    return String.fromCodePoint(
        ...[...countryCode].map((letter) => letter.charCodeAt(0) + 127397),
    );
}

function formatAmount(value, currency) {
    if (!Number.isFinite(value)) return "—";

    return new Intl.NumberFormat("en-US", {
        maximumFractionDigits: currency === "JPY" ? 0 : 2,
        minimumFractionDigits: currency === "JPY" ? 0 : 2,
    }).format(value);
}

export default function ComparePanel({ from }) {
    const { currencies, loading: currenciesLoading, error: currenciesError } = useCurrContext();
    const [amount, setAmount] = useState("1,000");
    const [baseCurrency, setBaseCurrency] = useState(from || "USD");
    const [targets, setTargets] = useState(INITIAL_TARGETS);
    const [rateResult, setRateResult] = useState(null);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [basePickerOpen, setBasePickerOpen] = useState(false);
    const [baseSearch, setBaseSearch] = useState("");
    const basePickerRef = useRef(null);
    const baseSearchRef = useRef(null);
    const requestKey = JSON.stringify([baseCurrency, targets]);

    useEffect(() => {
        if (!basePickerOpen) return undefined;

        baseSearchRef.current?.focus();
        const handlePointerDown = (event) => {
            if (!basePickerRef.current?.contains(event.target)) setBasePickerOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setBasePickerOpen(false);
                setBaseSearch("");
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [basePickerOpen]);

    useEffect(() => {
            let active = true;
            const quotes = targets.filter((code) => code !== baseCurrency);

            if (!quotes.length) {
                return () => {
                    active = false;
                };
            }

            fetches.fetchRates(baseCurrency, quotes)
                .then((rows) => {
                    if (active) setRateResult({ key: requestKey, rows, error: "" });
                })
                .catch((error) => {
                    if (active) {
                        setRateResult({
                            key: requestKey,
                            rows: [],
                            error: error.message || "Unable to load comparison rates.",
                        });
                    }
                });

            return () => {
                active = false;
            };
    }, [baseCurrency, requestKey, targets]);

    const hasQuotes = targets.some((code) => code !== baseCurrency);
    const currentResult = !hasQuotes
            ? { key: requestKey, rows: [], error: "" }
            : rateResult?.key === requestKey ? rateResult : null;

    const rows = useMemo(() => {
        const numericAmount = Number(amount.replace(/,/g, ""));
            const currencyNames = new Map(currencies.map((currency) => [currency.code, currency.name]));

            return (currentResult?.rows ?? []).map(({ quote, rate, change }) => ({
                code: quote,
                name: currencyNames.get(quote) || quote,
                flag: getFlag(quote),
                rate,
                change,
                converted: numericAmount * rate,
            }));
    }, [amount, currencies, currentResult]);

    const bestCode = rows.reduce(
        (best, currency) => currency.converted > best.converted ? currency : best,
        rows[0],
    )?.code;
    const availableCurrencies = currencies.filter(
        (currency) => currency.code !== baseCurrency && !targets.includes(currency.code),
    );
    const filteredBaseCurrencies = currencies.filter((currency) =>
        `${currency.code} ${currency.name}`.toLowerCase().includes(baseSearch.trim().toLowerCase()),
    );

    const updateAmount = (value) => {
        if (/^[\d,]*(\.\d*)?$/.test(value)) setAmount(value);
    };

    const addCurrency = (code) => {
        setTargets((current) => [...current, code]);      
        setPickerOpen(false);
    };

    const removeCurrency = (code) => {
        setTargets((current) => current.filter((target) => target !== code));
    };

    return (
        <div className="compare-panel">
            <div className="compare-panel__controls">
                <label className="compare-panel__field compare-panel__amount-field">
                    <span className="compare-panel__label">Amount</span>
                    <input
                        type="text"
                        inputMode="decimal"
                        value={amount}
                        onChange={(event) => updateAmount(event.target.value)}
                        aria-label="Amount to compare"
                    />
                </label>

                <div className="compare-panel__field compare-panel__base-field">
                    <span className="compare-panel__label">From</span>
                    <div className="compare-panel__base-control" ref={basePickerRef}>
                        <button
                            className="compare-panel__base-trigger"
                            type="button"
                            aria-label={`Base currency: ${baseCurrency}. Choose currency`}
                            aria-haspopup="listbox"
                            aria-expanded={basePickerOpen}
                            onClick={() => setBasePickerOpen((open) => !open)}
                        >
                            <span className="compare-panel__base-flag" aria-hidden="true">
                                {getFlag(baseCurrency)}
                            </span>
                            <strong>{baseCurrency}</strong>
                            <span className="compare-panel__base-chevron" aria-hidden="true" />
                        </button>
                        {basePickerOpen && (
                            <div className="compare-panel__base-menu">
                                <label className="compare-panel__base-search">
                                    <span aria-hidden="true">⌕</span>
                                    <input
                                        ref={baseSearchRef}
                                        type="search"
                                        value={baseSearch}
                                        onChange={(event) => setBaseSearch(event.target.value)}
                                        placeholder="Search name or code"
                                        aria-label="Search base currencies"
                                    />
                                </label>
                                <div role="listbox" aria-label="Base currencies">
                                    {currenciesLoading ? (
                                        <p>Loading currencies…</p>
                                    ) : currenciesError ? (
                                        <p className="is-error">{currenciesError}</p>
                                    ) : filteredBaseCurrencies.length ? filteredBaseCurrencies.map((currency) => (
                                        <button
                                            key={currency.code}
                                            type="button"
                                            role="option"
                                            aria-selected={currency.code === baseCurrency}
                                            onClick={() => {
                                                setBaseCurrency(currency.code);
                                                setBasePickerOpen(false);
                                                setBaseSearch("");
                                            }}
                                        >
                                            <span aria-hidden="true">{getFlag(currency.code)}</span>
                                            <strong>{currency.code}</strong>
                                            <span>{currency.name}</span>
                                            {currency.code === baseCurrency && <span aria-hidden="true">✓</span>}
                                        </button>
                                    )) : (
                                        <p>No matching currencies</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="compare-panel__add-wrap">
                    <button
                        className="compare-panel__add"
                        type="button"
                        aria-expanded={pickerOpen}
                        aria-haspopup="listbox"
                        onClick={() => setPickerOpen((open) => !open)}
                    >
                        <span aria-hidden="true">+</span> Add currency
                    </button>
                    {pickerOpen && (
                        <div className="compare-panel__picker" role="listbox" aria-label="Add a currency">
                            {currenciesLoading ? (
                                <p>Loading currencies…</p>
                            ) : currenciesError ? (
                                <p>{currenciesError}</p>
                            ) : availableCurrencies.length ? availableCurrencies.map((currency) => (
                                <button
                                    key={currency.code}
                                    type="button"
                                    role="option"
                                    aria-selected="false"
                                    onClick={() => addCurrency(currency.code)}
                                >
                                    <span aria-hidden="true">{getFlag(currency.code)}</span>
                                    <strong>{currency.code}</strong>
                                    <span>{currency.name}</span>
                                </button>
                            )) : (
                                <p>All available currencies are added.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="compare-table" role="table" aria-label="Currency comparison">
                <div className="compare-table__head" role="row">
                    <span role="columnheader">Currency</span>
                    <span role="columnheader">Converted</span>
                    <span role="columnheader">Rate</span>
                    <span role="columnheader">24h</span>
                    <span className="compare-table__remove-heading" aria-hidden="true" />
                </div>

                {currentResult === null ? (
                    <p className="compare-table__empty">Loading comparison rates…</p>
                ) : currentResult.error ? (
                    <p className="compare-table__empty is-error">{currentResult.error}</p>
                ) : rows.length ? rows.map((currency) => (
                    <div
                        className={`compare-row${currency.code === bestCode ? " is-best" : ""}`}
                        key={currency.code}
                        role="row"
                    >
                        <div className="compare-row__currency" role="cell">
                            <span className="compare-row__flag" aria-hidden="true">{currency.flag}</span>
                            <span className="compare-row__identity">
                                <strong>
                                    {currency.code}
                                    {currency.code === bestCode && (
                                        <span className="compare-row__badge">Best</span>
                                    )}
                                </strong>
                                <span>{currency.name}</span>
                            </span>
                        </div>
                        <strong className="compare-row__converted" role="cell">
                            {formatAmount(currency.converted, currency.code)}
                        </strong>
                        <span className="compare-row__rate" role="cell">
                            1 {baseCurrency} = {new Intl.NumberFormat("en-US", {
                                maximumSignificantDigits: 6,
                            }).format(currency.rate)}
                        </span>
                        <span
                            className={`compare-row__change${currency.change >= 0 ? " is-up" : " is-down"}`}
                            role="cell"
                        >
                            <span aria-hidden="true">{currency.change >= 0 ? "▲" : "▼"}</span>
                            {Math.abs(currency.change).toFixed(2)}%
                        </span>
                        <button
                            className="compare-row__remove"
                            type="button"
                            aria-label={`Remove ${currency.code}`}
                            onClick={() => removeCurrency(currency.code)}
                        >
                            ×
                        </button>
                    </div>
                )) : (
                    <p className="compare-table__empty">Add a currency to compare rates.</p>
                )}
            </div>
        </div>
    );
}
