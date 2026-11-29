import { useEffect, useState } from "react"
import { RANGES } from "../services/ranges"
import fetchHistory from "../services/useHistory";

const CHART = {
    width: 1000,
    height: 280,
    left: 52,
    right: 16,
    top: 16,
    bottom: 36,
};

function formatRate(rate) {
    return Number.isFinite(rate) ? rate.toFixed(4) : "—";
}

function formatDate(date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
}

function createChart(data) {
    if (!data.length) return null;

    const values = data.map((point) => point.rate);
    const minimum = Math.min(...values);
    const maximum = Math.max(...values);
    const padding = maximum === minimum
        ? Math.max(Math.abs(minimum) * 0.01, 0.0001)
        : (maximum - minimum) * 0.08;
    const minValue = minimum - padding;
    const maxValue = maximum + padding;
    const plotWidth = CHART.width - CHART.left - CHART.right;
    const plotHeight = CHART.height - CHART.top - CHART.bottom;
    const points = data.map((point, index) => {
        const x = data.length === 1
            ? CHART.left + plotWidth / 2
            : CHART.left + (index / (data.length - 1)) * plotWidth;
        const y = CHART.top + ((maxValue - point.rate) / (maxValue - minValue)) * plotHeight;

        return { ...point, x, y };
    });
    const linePath = points
        .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
        .join(" ");
    const areaPath = `${linePath} L ${points.at(-1).x} ${CHART.height - CHART.bottom} L ${points[0].x} ${CHART.height - CHART.bottom} Z`;
    const labelIndexes = [...new Set([0, Math.floor((data.length - 1) / 2), data.length - 1])];
    const ticks = [maxValue, (maxValue + minValue) / 2, minValue];

    return { points, linePath, areaPath, labelIndexes, ticks, minValue, maxValue, plotHeight };
}

export default function HistoryPanel({ from, to }) {
    const [range, setRange] = useState(RANGES[2]);
    const [result, setResult] = useState(null);
    const requestKey = JSON.stringify([from, to, range.key]);

    useEffect(() => {
        let active = true;

        fetchHistory(from, to, range)
            .then((rows) => {
                if (active) setResult({ key: requestKey, rows, error: "" });
            })
            .catch((err) => {
                if (active) {
                    setResult({
                        key: requestKey,
                        rows: [],
                        error: err.message || "Unable to load exchange-rate history.",
                    });
                }
            });

        return () => {
            active = false;
        };
    }, [from, to, range, requestKey]);

    const currentResult = result?.key === requestKey ? result : null;
    const data = currentResult?.rows ?? [];
    const loading = currentResult === null;
    const error = currentResult?.error;
    const open = data[0]?.rate;
    const latest = data.at(-1)?.rate;
    const change = open === undefined || latest === undefined ? undefined : latest - open;
    const changePercent = change === undefined || open === 0 ? undefined : (change / open) * 100;
    const chart = createChart(data);
    const latestPoint = data.at(-1);
    const changeClass = change >= 0 ? "is-positive" : "is-negative";

    return (
        <div className="history-panel">
            <div className="history-panel__summary">
                <div className="history-panel__metrics">
                    <div className="history-metric">
                        <span className="history-metric__label">Open</span>
                        <strong className="history-metric__value">{formatRate(open)}</strong>
                    </div>
                    <div className="history-metric">
                        <span className="history-metric__label">Last</span>
                        <strong className="history-metric__value">{formatRate(latest)}</strong>
                    </div>
                    <div className="history-metric">
                        <span className="history-metric__label">Change</span>
                        <strong className={`history-metric__value ${changeClass}`}>
                            {change === undefined ? "—" : `${change >= 0 ? "+" : ""}${change.toFixed(4)}`}
                        </strong>
                    </div>
                    <div className="history-metric">
                        <span className="history-metric__label">% Change</span>
                        <strong className={`history-metric__value ${changeClass}`}>
                            {changePercent === undefined
                                ? "—"
                                : `${changePercent >= 0 ? "▲ +" : "▼ "}${changePercent.toFixed(2)}%`}
                        </strong>
                    </div>
                </div>

                <div className="history-panel__ranges" role="group" aria-label="Chart date range">
                    {RANGES.map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            className={range.key === item.key ? "history-range is-active" : "history-range"}
                            aria-pressed={range.key === item.key}
                            onClick={() => setRange(item)}
                        >
                            {item.key}
                        </button>
                    ))}
                </div>
            </div>

            <section className="history-chart" aria-label={`${from} to ${to} exchange-rate history`}>
                <header className="history-chart__header">
                    <h2>{from}/{to}</h2>
                    {latestPoint && (
                        <p>{formatRate(latestPoint.rate)} <span>·</span> {latestPoint.date}</p>
                    )}
                </header>

                {error ? (
                    <p className="history-chart__message is-error">{error}</p>
                ) : loading && !data.length ? (
                    <p className="history-chart__message">Loading rate history…</p>
                ) : !chart ? (
                    <p className="history-chart__message">No rate history is available for this range.</p>
                ) : (
                    <svg
                        className="history-chart__svg"
                        viewBox={`0 0 ${CHART.width} ${CHART.height}`}
                        role="img"
                        aria-label={`${from} to ${to} exchange-rate chart`}
                        preserveAspectRatio="none"
                    >
                        <defs>
                            <linearGradient id="history-chart-fill" x1="0" x2="0" y1="0" y2="1">
                                <stop offset="0%" stopColor="#b5e52a" stopOpacity="0.68" />
                                <stop offset="100%" stopColor="#b5e52a" stopOpacity="0.02" />
                            </linearGradient>
                        </defs>

                        {chart.ticks.map((tick, index) => {
                            const y = CHART.top + index * (chart.plotHeight / 2);

                            return (
                                <g key={index}>
                                    <line
                                        className="history-chart__grid"
                                        x1={CHART.left}
                                        x2={CHART.width - CHART.right}
                                        y1={y}
                                        y2={y}
                                    />
                                    <text className="history-chart__axis-label" x="0" y={y + 4}>
                                        {tick.toFixed(4)}
                                    </text>
                                </g>
                            );
                        })}

                        <path className="history-chart__area" d={chart.areaPath} />
                        <path className="history-chart__line" d={chart.linePath} />
                        {chart.points.length === 1 && (
                            <circle
                                className="history-chart__point"
                                cx={chart.points[0].x}
                                cy={chart.points[0].y}
                                r="4"
                            />
                        )}

                        {chart.labelIndexes.map((index) => {
                            const point = chart.points[index];

                            return (
                                <text
                                    key={point.date}
                                    className="history-chart__axis-label history-chart__date-label"
                                    x={point.x}
                                    y={CHART.height - 8}
                                    textAnchor={index === 0 ? "start" : index === chart.points.length - 1 ? "end" : "middle"}
                                >
                                    {formatDate(point.date)}
                                </text>
                            );
                        })}
                    </svg>
                )}
            </section>
        </div>
    );
}
