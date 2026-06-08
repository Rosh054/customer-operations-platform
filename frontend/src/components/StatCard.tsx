interface StatCardProps {
  title: string;
  value: number | string;
  icon?: string;
  color?: string;
}

export default function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      {icon && (
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 'var(--radius)',
            background: color || '#dbeafe',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
          }}
        >
          {icon}
        </div>
      )}
      <div>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>{title}</p>
        <p style={{ fontSize: '1.75rem', fontWeight: 700 }}>{value}</p>
      </div>
    </div>
  );
}
