import {useContext} from 'react';
import {CurrenciesContext} from './currenciesContext.js';

export function useCurrContext() {
    const Currctx = useContext(CurrenciesContext);
    if (!Currctx) throw new Error('useCurrContext must be inside the provider tag');
    return Currctx;
}
