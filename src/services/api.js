const BASEURL = "https://api.frankfurter.dev/v2";
import { startDays } from "./ranges";

async function GetJSON (url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return await res.json();
}

function isoDaysAgo (n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
}

async function fetchPair([base, quote]) {
    const PairsUrl = `${BASEURL}/rates?from=${isoDaysAgo(7)}&base=${base}&quotes=${quote}`;
    const data = await GetJSON(PairsUrl);


    const rows = data.sort((a, b) => a.date.localeCompare(b.date));
    const latest = rows.at(-1)?.rate;
    const prev = rows.at(-2)?.rate ?? latest;
    return { base, quote, rate: latest, change: ((latest - prev) / prev) * 100 };
}

async function fetchRate (base, quote) {
    const RateUrl = `${BASEURL}/rate/${base}/${quote}`;
    const data = await GetJSON(RateUrl);
    return data.rate;
}

async function fetchCurrencies() {
  const res = await fetch(`${BASEURL}/currencies`);
  if (!res.ok) throw new Error(`Currencies request failed: ${res.status}`);
  const raw = await res.json();

  return raw
    .map((c) => ({
      code: c.iso_code,
      name: c.name,
    }))
    .filter((c) => c.code)
    .sort((a, b) => a.code.localeCompare(b.code));
}

async function fetchSeries(base,quote, {days, group}) {
    const params = new URLSearchParams({
        from: startDays(days),
        base,
        quotes  : quote
    });

    if (group) params.set('group', group);
    const seriesUrl = `${BASEURL}/rates?${params}`    
    const data = await GetJSON(seriesUrl);
    
    return data
    .map((r) => ({date:r.date, rate:r.rate}))
    .sort((a,b) => a.date.localeCompare(b.date))
}

async function fetchRates(base, quotes, daysback = 7) {

    const isodate = startDays(daysback);

    const params = new URLSearchParams({
        base,
        quotes : quotes.join(","),
        from: isodate
    })
    const RatesUrl = `${BASEURL}/rates?${params}`;
    const rawData = await GetJSON(RatesUrl);
    console.log(rawData)

    function buildCompareRows(rows) {
        const groups = {};

        for (const r of rows) {
            groups[r.quote] ??= [];
            groups[r.quote].push(r);
        }
        return Object.entries(groups).map(([quote, list]) => {
            list.sort((a, b) => a.date.localeCompare(b.date));
            const latest = list.at(-1).rate;
            const prev = list.at(-2)?.rate ?? latest;
            const change = ((latest - prev) / prev) * 100;
            return { quote, rate: latest, change };
        });
    };
    return buildCompareRows(rawData);
}

export default {fetchPair, fetchCurrencies, fetchRate, fetchSeries, fetchRates}