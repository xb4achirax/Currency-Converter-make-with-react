import { useEffect, useState } from "react"
import { RANGES } from "../services/ranges"
import useHistory from "../services/useHistory";


export default function HistoryPanel ({from, to}) {

    const [range, setRange] = useState(RANGES[2]);
    console.log(range)
    const {data} = useHistory(from, to , range);

    useEffect(() => {
        
    }, [])
    return (
        <h1>This is the HistoryPanel</h1>
    )
}