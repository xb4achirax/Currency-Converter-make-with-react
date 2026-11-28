import { useEffect, useRef, useState } from "react";

function getFlagCode(code = "") {
    return code === "EUR" ? "eu" : code.slice(0, 2).toLowerCase();
}

export default function CurrencySelect({label, value, onChange, currencies = []}) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const rootRef = useRef(null);
    const triggerRef = useRef(null);
    const searchRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        searchRef.current?.focus();

        const handlePointerDown = (event) => {
            if (!rootRef.current?.contains(event.target)) setIsOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const selectedCurrency = currencies.find((currency) => currency.code === value);
    const filteredCurrencies = currencies.filter((currency) => {
        const searchText = `${currency.code} ${currency.name}`.toLowerCase();
        return searchText.includes(search.trim().toLowerCase());
    });

    const selectCurrency = (code) => {
        onChange(code);
        setIsOpen(false);
        setSearch("");
        triggerRef.current?.focus();
    };

    return (
        <div className={`currency-select${isOpen ? " is-open" : ""}`} ref={rootRef}>
            <button
                ref={triggerRef}
                className={`currency-select__trigger${isOpen ? " is-open" : ""}`}
                type="button"
                aria-label={`${label}: ${value}. Choose currency`}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((open) => !open)}
            >
                <img
                    className="currency-select__flag"
                    src={`https://flagcdn.com/w40/${getFlagCode(value)}.png`}
                    alt=""
                    width="20"
                    height="14"
                    onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
                />
                <span className="currency-select__code">{value}</span>
                <span className="currency-select__chevron" aria-hidden="true" />
            </button>

            {isOpen && (
                <div className="currency-select__menu">
                    <div className="currency-select__menu-heading">
                        <span>Choose currency</span>
                        <span className="currency-select__count">{currencies.length} available</span>
                    </div>

                    <label className="currency-select__search">
                        <span aria-hidden="true">⌕</span>
                        <input
                            ref={searchRef}
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search name or code"
                            aria-label="Search currencies"
                        />
                    </label>

                    <div className="currency-select__options" role="listbox" aria-label={label}>
                        {filteredCurrencies.length > 0 ? (
                            filteredCurrencies.map((currency) => (
                                <button
                                    key={currency.code}
                                    className={`currency-select__option${currency.code === value ? " is-selected" : ""}`}
                                    type="button"
                                    role="option"
                                    aria-selected={currency.code === value}
                                    onClick={() => selectCurrency(currency.code)}
                                >
                                    <img
                                        className="currency-select__option-flag"
                                        src={`https://flagcdn.com/w40/${getFlagCode(currency.code)}.png`}
                                        alt=""
                                        width="20"
                                        height="14"
                                        onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
                                    />
                                    <span className="currency-select__option-code">{currency.code}</span>
                                    <span className="currency-select__option-name">{currency.name}</span>
                                    {currency.code === value && (
                                        <span className="currency-select__check" aria-hidden="true">✓</span>
                                    )}
                                </button>
                            ))
                        ) : (
                            <p className="currency-select__empty">No matching currencies</p>
                        )}
                    </div>

                    {selectedCurrency && (
                        <div className="currency-select__footer">
                            Selected <strong>{selectedCurrency.code}</strong>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
