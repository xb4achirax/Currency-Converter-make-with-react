import {useEffect, useState} from 'react';
import api from '../services/api';
import {CurrenciesContext} from './currenciesContext';

export function CurrenciesProvider({children}) {
    const [currencies, setCurrencies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const data = await api.fetchCurrencies();
                if (!cancelled) setCurrencies(data);
            } catch (err) {
                if (!cancelled) setError(err.message || 'An error occurred');
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();
        return () => { cancelled = true; };
    }, []);


    const value = {currencies, loading, error};

    return (
        <CurrenciesContext.Provider value={value}>
            {children}
        </CurrenciesContext.Provider>
    )
}
