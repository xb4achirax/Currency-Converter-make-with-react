import fetches from './api'

export default async function useHistory(base, quote, range) {
    return fetches.fetchSeries(base, quote, range);
}