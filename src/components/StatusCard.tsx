import type { FC, ReactNode } from 'react';

interface StatusCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    color?: string; // CSS variable name or hex
    icon?: ReactNode;
}

export const StatusCard: FC<StatusCardProps> = ({ title, value, subValue, color, icon }) => {
    return (
        <div className="card" style={{ borderTop: color ? `4px solid ${color}` : undefined }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>{title}</h3>
                {icon && <span style={{ fontSize: '1.2rem' }}>{icon}</span>}
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700 }}>
                {value}
            </div>
            {subValue && (
                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                    {subValue}
                </div>
            )}
        </div>
    );
};
