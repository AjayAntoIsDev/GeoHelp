import { motion } from 'framer-motion';

export default function DataCard({ 
  icon, 
  title, 
  value, 
  subtitle, 
  color = 'primary',
  trend,
  onClick,
  className = '',
  children 
}) {
  const colorClasses = {
    primary: 'bg-primary/10 text-primary',
    secondary: 'bg-secondary/10 text-secondary',
    accent: 'bg-accent/10 text-accent',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    error: 'bg-error/10 text-error',
    info: 'bg-info/10 text-info',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      className={`bg-base-100 rounded-2xl p-4 shadow-sm card-hover ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl ${colorClasses[color]}`}>
          {icon}
        </div>
        
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${
            trend > 0 ? 'text-error' : 'text-success'
          }`}>
            <span>{trend > 0 ? '↑' : '↓'}</span>
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>

      <div className="mt-3">
        <p className="text-base-content/60 text-sm">{title}</p>
        <p className="text-2xl font-bold text-base-content mt-1">{value}</p>
        {subtitle && (
          <p className="text-base-content/50 text-xs mt-1">{subtitle}</p>
        )}
      </div>

      {children}
    </motion.div>
  );
}

export function StatusBadge({ status, size = 'sm' }) {
  const statusConfig = {
    good: { icon: '✓', color: 'bg-success text-success-content' },
    moderate: { icon: '~', color: 'bg-warning text-warning-content' },
    poor: { icon: '!', color: 'bg-error text-error-content' },
    low: { icon: '✓', color: 'bg-success text-success-content' },
    medium: { icon: '~', color: 'bg-warning text-warning-content' },
    high: { icon: '!', color: 'bg-error text-error-content' },
    very_high: { icon: '!!', color: 'bg-error text-error-content' },
  };

  const config = statusConfig[status?.toLowerCase()] || statusConfig.moderate;
  const sizeClasses = size === 'sm' ? 'text-xs w-5 h-5' : 'text-sm w-6 h-6';

  return (
    <span className={`rounded-full font-bold flex items-center justify-center ${config.color} ${sizeClasses}`}>
      {config.icon}
    </span>
  );
}
