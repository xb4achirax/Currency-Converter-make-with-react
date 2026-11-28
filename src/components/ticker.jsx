import fetches from '../services/api.js';
import { useEffect, useState } from 'react';

const PAIRS = [
  ['EUR', 'USD'],
  ['GBP', 'USD'],
  ['USD', 'JPY'],
  ['USD', 'MAD'],
  ['EUR', 'MAD'],
  ['USD', 'CAD'],
  ['AUD', 'USD'],
  ['USD', 'CHF'],
  ['EUR', 'GBP'],
  ['EUR', 'JPY'],
  ['GBP', 'JPY'],
  ['NZD', 'USD'],
];

export default function Ticker () {

    const [items, setItems] = useState([]);

    useEffect(() => {

        const Loadticker = async () => {
        const results = await Promise.allSettled(PAIRS.map(fetches.fetchPair))
        const data = results
            .filter(r => r.status === 'fulfilled')
            .map(r => r.value)
        
        setItems(data);
    }
    Loadticker();

    }, [])

    return (
        <div className="market-bar">
        <div className="market-bar__label"><span className="market-bar__dot"></span>Live markets</div>

        <div className="ticker" aria-label="Currency rates">
        <div className="ticker__track">
          {[0, 1].map((copy) => (
            <ul className="ticker__group" aria-hidden={copy === 1} key={copy}>
              {items.map((item, index) => {
                const up = item.change >= 0;
                return (
                  <li className="ticker__item" key={`${item.base}-${item.quote}-${index}`}>
                    <span className="ticker__pair">{item.base}/{item.quote}</span>
                    <span className="ticker__value">{item.rate.toFixed(4)}</span>
                    <span className={`ticker__change ${up ? "is-up" : "is-down"}`}>
                      {up ? '+ ▲' : '- ▼'} {Math.abs(item.change).toFixed(2)}%
                    </span>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
        </div>
        </div>
    )
}