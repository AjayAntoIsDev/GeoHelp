import { motion } from 'framer-motion';

export default function SkeletonCard({ className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`bg-base-100 rounded-2xl p-4 ${className}`}
    >
      <div className="animate-pulse">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-base-300 rounded-xl"></div>
          <div className="flex-1">
            <div className="h-4 bg-base-300 rounded w-24 mb-2"></div>
            <div className="h-3 bg-base-300 rounded w-16"></div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-base-300 rounded w-full"></div>
          <div className="h-3 bg-base-300 rounded w-3/4"></div>
        </div>
      </div>
    </motion.div>
  );
}

export function SkeletonList({ count = 3, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-base-100 rounded-xl p-4 animate-pulse"
        >
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 bg-base-300 rounded"></div>
            <div className="flex-1">
              <div className="h-4 bg-base-300 rounded w-3/4"></div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function SkeletonHeader() {
  return (
    <div className="animate-pulse p-4">
      <div className="h-6 bg-base-300 rounded w-32 mb-2"></div>
      <div className="h-4 bg-base-300 rounded w-48"></div>
    </div>
  );
}
