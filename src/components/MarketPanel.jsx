import { useState } from "react"
import HistoryPanel from "./HistoryPanel";
import ComparePanel from "./ComparePanel";


export default function MarketPanel({from, to}) {
    const TABS = [
        { label: 'HISTORY' },
        { label: 'COMPARE' }
    ]
    
    const [tab, setTab] = useState('HISTORY');

    return (
        <section className="market-panel">
            <div role="tablist" aria-label="Market views" className="tabs">
                {
                    TABS.map(({ label, count }) => {
                        return(
                        <button     
                        key={label}
                        aria-selected={tab === label}
                        className={tab === label ? 'tab tab--active' : 'tab'}
                        role="tab"
                        type="button"
                        onClick={() => setTab(label)}>
                            {label}
                        </button>
                        )  
                    })
                }
            </div>
            {tab === 'HISTORY' && <HistoryPanel from={from} to={to}/>}
            {tab === 'COMPARE' && <ComparePanel from={from} to={to}/>}
        </section>   
    )
}