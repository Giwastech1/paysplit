import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { formatNairaFromKobo } from '../../../utils/currency'
import styles from './CashFlowChart.module.css'

/**
 * Interactive "Salary Allocation & Split Cash Flow" bar chart with empty grid state.
 */
export function CashFlowChart({
  cashFlowData = null,
  range = '9m',
  onRangeChange,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const buckets = Array.isArray(cashFlowData)
    ? cashFlowData
    : cashFlowData?.buckets || cashFlowData?.series || cashFlowData?.items || []

  const totalAmount =
    cashFlowData?.total ??
    buckets.reduce(
      (sum, b) =>
        sum +
        Number(b.wallets ?? b.walletAmount ?? 0) +
        Number(b.beneficiaries ?? b.beneficiaryAmount ?? 0),
      0,
    )

  const maxBucket = buckets.reduce((max, b) => {
    const val =
      Number(b.wallets ?? b.walletAmount ?? 0) +
      Number(b.beneficiaries ?? b.beneficiaryAmount ?? 0)
    return Math.max(max, val)
  }, 0)

  const hasData = buckets.length > 0 && maxBucket > 0

  return (
    <article className={styles.card}>
      <div className={styles.topRow}>
        <div>
          <h2 className={styles.title}>Salary Allocation &amp; Split Cash Flow</h2>
          <p className={`${styles.total} tabular-nums`}>
            {formatNairaFromKobo(totalAmount)}
          </p>
        </div>

        <div className={styles.controls}>
          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <span className={`${styles.dot} ${styles.dotWallet}`} /> Wallets
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.dot} ${styles.dotBeneficiary}`} /> Beneficiaries
            </span>
          </div>

          <div className={styles.selectWrap}>
            <select
              aria-label="Cash flow timeframe"
              value={range}
              onChange={(event) => onRangeChange(event.target.value)}
              className={styles.select}
            >
              <option value="9m">Last 9 Months</option>
              <option value="30d">Last 30 Days</option>
              <option value="60d">Last 60 Days</option>
            </select>
            <ChevronDown size={14} className={styles.selectIcon} aria-hidden="true" />
          </div>
        </div>
      </div>

      {hasData ? (
        <div className={styles.chartStage}>
          <div className={styles.gridLines} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>

          <div className={styles.barsRow}>
            {buckets.map((bucket, index) => {
              const walletVal = Number(bucket.wallets ?? bucket.walletAmount ?? 0)
              const beneficiaryVal = Number(
                bucket.beneficiaries ?? bucket.beneficiaryAmount ?? 0,
              )
              const combined = walletVal + beneficiaryVal
              const totalPct = maxBucket > 0 ? (combined / maxBucket) * 100 : 0
              const walletShare = combined > 0 ? (walletVal / combined) * 100 : 0
              const beneficiaryShare =
                combined > 0 ? (beneficiaryVal / combined) * 100 : 0

              const label = bucket.label || bucket.month || bucket.date || ''

              return (
                <div
                  key={label || index}
                  className={styles.barColumn}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {hoveredIndex === index && (
                    <div className={styles.tooltip} role="status">
                      <p className={styles.tooltipLabel}>{label}</p>
                      <p className="tabular-nums">
                        Wallets: {formatNairaFromKobo(walletVal)}
                      </p>
                      <p className="tabular-nums">
                        Beneficiaries: {formatNairaFromKobo(beneficiaryVal)}
                      </p>
                    </div>
                  )}

                  <div className={styles.barTrack}>
                    <div
                      className={styles.barStack}
                      style={{ height: `${Math.max(4, totalPct)}%` }}
                    >
                      {walletShare > 0 && (
                        <div
                          className={styles.barWallet}
                          style={{ height: `${walletShare}%` }}
                        />
                      )}
                      {beneficiaryShare > 0 && (
                        <div
                          className={styles.barBeneficiary}
                          style={{ height: `${beneficiaryShare}%` }}
                        />
                      )}
                    </div>
                  </div>

                  <span className={styles.barLabel}>{label}</span>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className={styles.emptyStage}>
          <div className={styles.gridLines} aria-hidden="true">
            <span />
            <span />
            <span className={styles.dashedLine} />
            <span />
          </div>
          <p className={styles.emptyText}>
            Cash flow history will appear once salary splits execute.
          </p>
        </div>
      )}
    </article>
  )
}
