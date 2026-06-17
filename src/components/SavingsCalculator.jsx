import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import SliderField from './SliderField';
import NumberTicker from './NumberTicker';
import useChartReady from '../hooks/useChartReady';

function calcFV(monthly, years, annualRate) {
  const r = annualRate / 12;
  const n = years * 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

function fmtEUR(n) {
  return Math.round(n).toLocaleString('lt-LT');
}

export default function SavingsCalculator() {
  const chartReady = useChartReady();
  const [monthly, setMonthly] = useState(100);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState(8);

  const { invested, total, gain, chartData } = useMemo(() => {
    const invested = monthly * years * 12;
    const total = calcFV(monthly, years, rate / 100);
    const gain = total - invested;

    const chartData = [];
    const step = years <= 15 ? 1 : Math.ceil(years / 15);
    for (let y = step; y <= years; y += step) {
      const inv = monthly * y * 12;
      const fv = calcFV(monthly, y, rate / 100);
      chartData.push({
        year: `${y} m.`,
        Įmokos: Math.round(inv),
        Grąža: Math.round(Math.max(0, fv - inv)),
      });
    }
    if (chartData.length === 0 || chartData[chartData.length - 1].year !== `${years} m.`) {
      chartData.push({
        year: `${years} m.`,
        Įmokos: Math.round(invested),
        Grąža: Math.round(Math.max(0, gain)),
      });
    }

    return { invested, total, gain, chartData };
  }, [monthly, years, rate]);

  return (
    <div className="calc">
      <div className="calc__results">
        <div className="result-card result-card--ghost">
          <span className="result-card__label">Įmokėta iš viso</span>
          <span className="result-card__value result-card__value--dim">
            <NumberTicker value={invested} suffix=" €" />
          </span>
        </div>
        <div className="result-card result-card--hero">
          <span className="result-card__label">Galutinė suma</span>
          <span className="result-card__value">
            <NumberTicker value={total} suffix=" €" />
          </span>
          <span className="result-card__sub">
            + <NumberTicker value={gain} suffix=" € grąžos" />
          </span>
        </div>
      </div>

      <div className="calc__inputs">
        <SliderField
          label="Mėnesinė įmoka"
          value={monthly}
          min={25}
          max={5000}
          step={25}
          suffix=" €"
          onChange={setMonthly}
        />
        <SliderField
          label="Laikotarpis"
          value={years}
          min={1}
          max={50}
          step={1}
          suffix=" m."
          onChange={setYears}
        />
        <SliderField
          label="Metinė grąža"
          value={rate}
          min={0}
          max={25}
          step={0.5}
          suffix=" %"
          decimals={1}
          onChange={setRate}
        />
      </div>

      <div className="calc__chart">
        {chartReady ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: 'var(--text-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? `${Math.round(v/1000)}k` : v} width={36} />
              <Tooltip
                formatter={(v) => `${fmtEUR(v)} €`}
                contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--border-strong)', borderRadius: 8, fontFamily: 'var(--font-mono)', fontSize: 12 }}
                labelStyle={{ color: 'var(--text)' }}
                cursor={{ fill: 'var(--green-wash)' }}
              />
              <Bar dataKey="Įmokos" stackId="s" fill="#2C4536" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Grąža" stackId="s" fill="var(--green)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 220 }} />
        )}
        <div className="calc__legend">
          <span><i style={{ background: '#2C4536' }} />Įmokos</span>
          <span><i style={{ background: 'var(--green)' }} />Grąža</span>
        </div>
      </div>

      <p className="calc__note">
        Skaičiavimas neatsižvelgia į mokesčius ir infliaciją. Praeities grąža negarantuoja būsimų rezultatų.
      </p>
    </div>
  );
}
