import { useState } from "react"



export default function MarketPanel({from, to}) {
    const TABS = ['HISTORY', 'COMPARE', 'FAVORITES', 'LOG']
    
    const [tab, setTab] = useState('HISTORY');

    return (
        <section>
            <div  role="tablist" className="tabs">
                {
                    TABS.map((t) => {
                        return(
                        <button     
                        key={t}
                        aria-selected={tab === t}
                        className={tab === t ? 'tab tab--active' : 'tab'}
                        role="tab"
                        onClick={setTab(t)}>
                            {t}
                        </button>  
                        )
                        
                    })
                }
                
            </div>
        </section>   
    )
}