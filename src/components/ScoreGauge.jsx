export default function ScoreGauge({ score = 0, tone = 'good' }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const colorMap = {
    excellent: '#059669',
    good: '#2563eb',
    fair: '#d97706',
    poor: '#e11d48'
  };
  const strokeColor = colorMap[tone] || colorMap.good;

  return (
    <div className="gauge-wrap" role="img" aria-label={`Overall ResumeScore ${clamped} out of 100`}>
      <svg width="144" height="144" viewBox="0 0 144 144">
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="11"
        />
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 72 72)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="gauge-center">
        <div className="gauge-number" style={{ color: strokeColor }}>{clamped}</div>
        <div className="gauge-label">ResumeScore</div>
      </div>
    </div>
  );
}
