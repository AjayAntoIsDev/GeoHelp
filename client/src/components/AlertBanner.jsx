import { motion } from 'framer-motion';
import { ExclamationTriangleIcon, XMarkIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

export default function AlertBanner({ alerts = [], onDismiss }) {
  if (!alerts || alerts.length === 0) return null;

  const severityStyles = {
    high: {
      container: 'bg-red-100 border-red-400 dark:bg-red-800 dark:border-red-600',
      text: 'text-red-900 dark:text-white',
      subtext: 'text-red-800 dark:text-red-100',
      icon: 'text-red-700 dark:text-red-200'
    },
    moderate: {
      container: 'bg-amber-100 border-amber-400 dark:bg-amber-800 dark:border-amber-600',
      text: 'text-amber-900 dark:text-white',
      subtext: 'text-amber-800 dark:text-amber-100',
      icon: 'text-amber-700 dark:text-amber-200'
    },
    medium: {
      container: 'bg-amber-100 border-amber-400 dark:bg-amber-800 dark:border-amber-600',
      text: 'text-amber-900 dark:text-white',
      subtext: 'text-amber-800 dark:text-amber-100',
      icon: 'text-amber-700 dark:text-amber-200'
    },
    low: {
      container: 'bg-blue-100 border-blue-400 dark:bg-blue-800 dark:border-blue-600',
      text: 'text-blue-900 dark:text-white',
      subtext: 'text-blue-800 dark:text-blue-100',
      icon: 'text-blue-700 dark:text-blue-200'
    },
  };

  const getIcon = (severity) => {
    if (severity === 'high') {
      return <ExclamationTriangleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />;
    }
    return <InformationCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2"
    >
      {alerts.map((alert, index) => {
        const styles = severityStyles[alert.severity] || severityStyles.medium;
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex items-start gap-3 p-4 rounded-xl border-2 shadow-sm ${styles.container}`}
          >
            <div className={styles.icon}>
              {getIcon(alert.severity)}
            </div>
            <div className="flex-1">
              <p className={`font-semibold text-sm ${styles.text}`}>
                {alert.title || alert.type}
              </p>
              <p className={`text-sm mt-1 ${styles.subtext}`}>
                {alert.message}
              </p>
            </div>
            {onDismiss && (
              <button
                onClick={() => onDismiss(index)}
                className={`p-1.5 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg transition-colors ${styles.icon}`}
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        );
      })}
    </motion.div>
  );
}
