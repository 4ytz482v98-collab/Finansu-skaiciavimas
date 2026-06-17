import { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import SliderField from './SliderField';
import NumberTicker from './NumberTicker';
import useChartReady from '../hooks/useChartReady';

function fmtEUR(n) {
  return Math.round(n).toLocaleString('lt-LT');
}

export default function InflationCalculator() {
  const chartReady = useChartReady();
  const [amount, setAmount] = useState(10000);
  const [years, setYears] = useState(20);
  const [inflation, setInflation] = useState(3);

  const { futureNominal, realValue, lostValue, chartData } = useMemo(() => {
    const factor = Math.pow(1 + inflation / 100, years);
    const realValue = amount / factor;
    const lostValue = amount - realValue;

    const chartData = [];
    const step = years <= 20 ? 1 : Math.ceil(years / 20);
    for (let y = 0; y < years; y += step) {
      const f = Math.pow(1 + inflation / 100, y);
      chartData.push({
        year: `${y}`,
        'Perkamoji galia': Math.round(amount / f),
      });
    }
    chartData.push({ year: `${years}`, 'Perkamoji galia': Math.round(realValue) });

    return { futureNominal: amount, realValue, lostValue, chartData };
  }, [amount, years, inflation]);

  return (
    <div className="calc">
      <div className="calc__results">
        <div className="result-card result-card--ghost">
          <span className="result-card__label">Suma šiandien</span>
          <span className="result-card__value result-card__value--dim">
            <NumberTicker value={amount} suffix=" €" />
          </span>
        </div>
        <div className="result-card result-card--hero">
          <span className="result-card__label">Perkamoji galia po {years} m.</span>
          <span className="result-card__value">
            <NumberTicker value={realValue} suffix=" €" />
          </span>
          <span className="result-card__sub result-card__sub--red">
            − <NumberTicker value={lostValue} suffix=" € vertės" />
          </span>
        </div>
      </div>

      <div className="calc__inputs">
        <SliderField
          label="Suma"
          value={amount}
          min={500}
          max={1000000}
          step={500}
          suffix=" €"
          onChange={setAmount}
        />
        <SliderField
          label="Laikotarpis"
          value={years}
          min={1}
          max={60}
          step={1}
          suffix=" m."
          onChange={setYears}
        />
        <SliderField
          label="Vidutinė infliacija"
          value={inflation}
          min={0}
          max={20}
          step={0.5}
          suffix=" %"
          decimals={1}
          onChange={setInflation}
        />
      </div>

      <div className="calc__chart">
        {chartReady ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: 'var(--text-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? `${Math.round(v/1000)}k` : v} width={36} />
              <Tooltip
                formatter={(v) => `${fmtEUR(v)} €`}
                labelFormatter={(l) => `${l} m.`}
                contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--border-strong)', borderRadius: 8, fontFamily: 'var(--font-mono)', fontSize: 12 }}
                labelStyle={{ color: 'var(--text)' }}
                cursor={{ stroke: 'var(--green)', strokeWidth: 1 }}
              />
              <Line type="monotone" dataKey="Perkamoji galia" stroke="var(--green)" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 220 }} />
        )}
      </div>

      <p className="calc__note">
        Modelis paremtas pastovia metine infliacija. Tikra infliacija svyruoja metai iš metų.
      </p>
    </div>
  );
}
