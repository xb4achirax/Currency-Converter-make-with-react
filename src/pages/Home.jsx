import { useState } from "react";
import NavBar from "../components/NavBar"
import Ticker from "../components/ticker"
import Converter from "../components/Converter"
import MarketPanel from "../components/MarketPanel";

export default function Home (){

    const [from, setFrom] = useState("USD");
    const [to, setTo] = useState("EUR");

    return (
        <div className="main-home">
            <NavBar />
            <Ticker />
            <Converter from={from} to={to} setFrom={setFrom} setTo={setTo} />
            <MarketPanel from={from} to={to} />
        </div>
    )
}
