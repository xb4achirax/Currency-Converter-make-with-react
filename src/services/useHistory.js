import fetches from './api'

export default async function fetchHistory(base, quote, range) {
    return await fetches.fetchSeries(base, quote, range);
}