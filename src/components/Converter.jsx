import { useEffect, useState } from "react";
import api from "../services/api";
import { useCurrContext } from "../contexts/useCurrContext";
import CurrencySelect from "./currencySelect";

export default function Converter({ from, to, setFrom, setTo }) {
    const { currencies } = useCurrContext();
    const [amount, setAmount] = useState("1000");
    const [result, setResult] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function convert() {
            try {
                const rate = await api.fetchRate(from, to);
                if (!cancelled) setResult(rate);
            } catch {
                if (!cancelled) setResult(null);
            }
        }

        convert();
        return () => {
            cancelled = true;
        };
    }, [from, to]);

    const convertedAmount = amount * result;

    const swapCurrencies = () => {
        setFrom(to);
        setTo(from);
    };

    return (
        <section className="converter">
            <h2 className="converter__title">CHECK THE RATE</h2>

            <div className="converter__panel">
                <div className="converter__side">
                    <span className="converter__label">SEND</span>
                    <input
                        className="converter__amount"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        inputMode="decimal"
                        aria-label="Amount to send"
                    />
                    <CurrencySelect
                        label="Source currency"
                        value={from}
                        onChange={setFrom}
                        currencies={currencies}
                    />
                </div>

                <button
                    className="converter__swap"
                    onClick={swapCurrencies}
                    aria-label="Swap currencies"
                    type="button"
                >
                    ⇅
                </button>

                <div className="converter__side">
                    <span className="converter__label">RECEIVE</span>
                    <strong className="converter__amount converter__result">
                        {convertedAmount.toFixed(2)}
                    </strong>
                    <CurrencySelect
                        label="Target currency"
                        value={to}
                        onChange={setTo}
                        currencies={currencies}
                    />
                </div>
            </div>
        </section>
    );
}