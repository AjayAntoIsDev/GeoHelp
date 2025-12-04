import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  HomeIcon, 
  HeartIcon, 
  GlobeAltIcon, 
  ClipboardDocumentCheckIcon,
  UserIcon 
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolid,
  HeartIcon as HeartSolid,
  GlobeAltIcon as GlobeSolid,
  ClipboardDocumentCheckIcon as ClipboardSolid,
  UserIcon as UserSolid
} from '@heroicons/react/24/solid';

const navItems = [
  { path: '/', label: 'Home', Icon: HomeIcon, ActiveIcon: HomeSolid },
  { path: '/health', label: 'Health', Icon: HeartIcon, ActiveIcon: HeartSolid },
  { path: '/eco', label: 'Eco', Icon: GlobeAltIcon, ActiveIcon: GlobeSolid },
  { path: '/checklist', label: 'Tasks', Icon: ClipboardDocumentCheckIcon, ActiveIcon: ClipboardSolid },
  { path: '/profile', label: 'Profile', Icon: UserIcon, ActiveIcon: UserSolid },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-base-100 border-t border-base-300 safe-bottom z-50">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ path, label, Icon, ActiveIcon }) => {
          const isActive = location.pathname === path;
          
          return (
            <NavLink
              key={path}
              to={path}
              className="flex flex-col items-center justify-center w-16 h-full relative"
            >
              {isActive && (
                <motion.div
                  layoutId="navIndicator"
                  className="absolute -top-0.5 w-8 h-1 bg-primary rounded-full"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              
              <motion.div
                whileTap={{ scale: 0.9 }}
                className={`p-1.5 rounded-xl transition-colors ${
                  isActive ? 'text-primary' : 'text-base-content/50'
                }`}
              >
                {isActive ? (
                  <ActiveIcon className="w-6 h-6" />
                ) : (
                  <Icon className="w-6 h-6" />
                )}
              </motion.div>
              
              <span className={`text-xs mt-0.5 transition-colors ${
                isActive ? 'text-primary font-medium' : 'text-base-content/50'
              }`}>
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
