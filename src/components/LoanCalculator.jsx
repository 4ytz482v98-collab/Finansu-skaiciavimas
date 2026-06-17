import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import SliderField from './SliderField';
import NumberTicker from './NumberTicker';
import useChartReady from '../hooks/useChartReady';

function fmtEUR(n) {
  return Math.round(n).toLocaleString('lt-LT');
}

// Standard annuity payment formula
function monthlyPayment(principal, annualRate, months) {
  const r = annualRate / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

// Solve for number of months given a fixed payment
function monthsToPayOff(principal, annualRate, payment) {
  const r = annualRate / 100 / 12;
  if (r === 0) return Math.ceil(principal / payment);
  const minPayment = principal * r;
  if (payment <= minPayment) return Infinity; // never pays off
  const n = -Math.log(1 - (principal * r) / payment) / Math.log(1 + r);
  return Math.ceil(n);
}

function buildSchedule(principal, annualRate, months, payment) {
  const r = annualRate / 100 / 12;
  let balance = principal;
  const yearly = [];
  let yearPrincipalPaid = 0;
  let yearInterestPaid = 0;

  for (let m = 1; m <= months && balance > 0.01; m++) {
    const interest = balance * r;
    let principalPaid = payment - interest;
    if (principalPaid > balance) principalPaid = balance;
    balance -= principalPaid;
    yearPrincipalPaid += principalPaid;
    yearInterestPaid += interest;

    if (m % 12 === 0 || balance <= 0.01) {
      yearly.push({
        year: `${Math.ceil(m / 12)} m.`,
        Likutis: Math.round(Math.max(0, balance)),
        Sumokėtos_palūkanos: Math.round(yearInterestPaid),
      });
      yearPrincipalPaid = 0;
      yearInterestPaid = 0;
    }
  }
  return yearly;
}

export default function LoanCalculator() {
  const chartReady = useChartReady();
  const [mode, setMode] = useState('payment'); // 'payment' = find monthly payment, 'term' = find duration
  const [principal, setPrincipal] = useState(200000);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(25);
  const [payment, setPayment] = useState(500);

  const result = useMemo(() => {
    if (mode === 'payment') {
      const months = years * 12;
      const pay = monthlyPayment(principal, rate, months);
      const totalPaid = pay * months;
      const totalInterest = totalPaid - principal;
      const schedule = buildSchedule(principal, rate, months, pay);
      return { payment: pay, months, totalPaid, totalInterest, schedule, feasible: true };
    } else {
      const months = monthsToPayOff(principal, rate, payment);
      if (!isFinite(months)) {
        return { feasible: false };
      }
      const totalPaid = payment * months;
      const totalInterest = totalPaid - principal;
      const schedule = buildSchedule(principal, rate, months, payment);
      return { payment, months, totalPaid, totalInterest, schedule, feasible: true };
    }
  }, [mode, principal, rate, years, payment]);

  const minPaymentForPrincipal = (principal * (rate / 100 / 12)) + 1;

  return (
    <div className="calc">
      <div className="mode-toggle" role="tablist" aria-label="Skaičiavimo režimas">
        <button
          role="tab"
          aria-selected={mode === 'payment'}
          className={mode === 'payment' ? 'mode-toggle__btn mode-toggle__btn--active' : 'mode-toggle__btn'}
          onClick={() => setMode('payment')}
        >
          Skaičiuoti įmoką
        </button>
        <button
          role="tab"
          aria-selected={mode === 'term'}
          className={mode === 'term' ? 'mode-toggle__btn mode-toggle__btn--active' : 'mode-toggle__btn'}
          onClick={() => setMode('term')}
        >
          Skaičiuoti trukmę
        </button>
      </div>

      {!result.feasible ? (
        <div className="result-card result-card--warning">
          <span className="result-card__label">Įmoka per maža</span>
          <span className="result-card__value result-card__value--warning">Paskola niekada nebus padengta</span>
          <span className="result-card__sub">
            Minimali įmoka turi būti didesnė nei <NumberTicker value={Math.ceil(minPaymentForPrincipal)} suffix=" €" /> (vien palūkanos)
          </span>
        </div>
      ) : (
        <div className="calc__results">
          {mode === 'payment' ? (
            <div className="result-card result-card--hero">
              <span className="result-card__label">Mėnesinė įmoka</span>
              <span className="result-card__value">
                <NumberTicker value={result.payment} suffix=" €" decimals={2} />
              </span>
            </div>
          ) : (
            <div className="result-card result-card--hero">
              <span className="result-card__label">Trukmė</span>
              <span className="result-card__value">
                <NumberTicker value={Math.floor(result.months / 12)} suffix=" m." /> <NumberTicker value={result.months % 12} suffix=" mėn." />
              </span>
            </div>
          )}
          <div className="result-card result-card--ghost">
            <span className="result-card__label">Iš viso sumokėsite</span>
            <span className="result-card__value result-card__value--dim">
              <NumberTicker value={result.totalPaid} suffix=" €" />
            </span>
            <span className="result-card__sub result-card__sub--red">
              iš jų <NumberTicker value={result.totalInterest} suffix=" € palūkanos" />
            </span>
          </div>
        </div>
      )}

      <div className="calc__inputs">
        <SliderField
          label="Paskolos suma"
          value={principal}
          min={1000}
          max={2000000}
          step={1000}
          suffix=" €"
          onChange={setPrincipal}
        />
        <SliderField
          label="Metinė palūkanų norma"
          value={rate}
          min={0.1}
          max={25}
          step={0.1}
          suffix=" %"
          decimals={1}
          onChange={setRate}
        />
        {mode === 'payment' ? (
          <SliderField
            label="Paskolos trukmė"
            value={years}
            min={1}
            max={40}
            step={1}
            suffix=" m."
            onChange={setYears}
          />
        ) : (
          <SliderField
            label="Mėnesinė įmoka"
            value={payment}
            min={25}
            max={20000}
            step={25}
            suffix=" €"
            onChange={setPayment}
          />
        )}
      </div>

      {result.feasible && result.schedule && result.schedule.length > 0 && (
        <>
          <div className="calc__chart">
            {chartReady ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={result.schedule} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="year" tick={{ fill: 'var(--text-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} interval={result.schedule.length > 12 ? Math.ceil(result.schedule.length / 10) : 0} />
                  <YAxis tick={{ fill: 'var(--text-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? `${Math.round(v/1000)}k` : v} width={36} />
                  <Tooltip
                    formatter={(v) => `${fmtEUR(v)} €`}
                    contentStyle={{ background: 'var(--surface-raised)', border: '1px solid var(--border-strong)', borderRadius: 8, fontFamily: 'var(--font-mono)', fontSize: 12 }}
                    labelStyle={{ color: 'var(--text)' }}
                    cursor={{ fill: 'var(--green-wash)' }}
                  />
                  <Bar dataKey="Likutis" fill="var(--green)" radius={[3, 3, 0, 0]} name="Likutis" isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 220 }} />
            )}
            <div className="calc__legend">
              <span><i style={{ background: 'var(--green)' }} />Likutinė skola</span>
            </div>
          </div>

          <details className="schedule-table">
            <summary>Metinė grąžinimo lentelė</summary>
            <div className="schedule-table__scroll">
              <table>
                <thead>
                  <tr>
                    <th>Metai</th>
                    <th>Likutis</th>
                    <th>Palūkanos (m.)</th>
                  </tr>
                </thead>
                <tbody>
                  {result.schedule.map((row) => (
                    <tr key={row.year}>
                      <td>{row.year}</td>
                      <td className="mono-num">{fmtEUR(row.Likutis)} €</td>
                      <td className="mono-num">{fmtEUR(row.Sumokėtos_palūkanos)} €</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}

      <p className="calc__note">
        Skaičiavimas paremtas anuiteto formule su fiksuota palūkanų norma. Realios sąlygos gali skirtis.
      </p>
    </div>
  );
}
