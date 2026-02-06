import React from 'react';
import { clsx } from 'clsx';

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'info';
}

export function StatsCard({
  title,
  value,
  change,
  changeLabel = 'from last month',
  icon,
  variant = 'default',
}: StatsCardProps) {
  const variants = {
    default: {
      bg: 'bg-white',
      icon: 'bg-gray-100 text-gray-600',
      value: 'text-gray-900',
    },
    primary: {
      bg: 'bg-gradient-to-br from-red-500 to-red-600',
      icon: 'bg-white/20 text-white',
      value: 'text-white',
    },
    success: {
      bg: 'bg-gradient-to-br from-green-500 to-emerald-600',
      icon: 'bg-white/20 text-white',
      value: 'text-white',
    },
    warning: {
      bg: 'bg-gradient-to-br from-amber-500 to-orange-600',
      icon: 'bg-white/20 text-white',
      value: 'text-white',
    },
    info: {
      bg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
      icon: 'bg-white/20 text-white',
      value: 'text-white',
    },
  };

  const style = variants[variant];

  return (
    <div className={clsx(
      'rounded-xl p-6 shadow-sm transition-all duration-300 hover:shadow-lg',
      style.bg
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className={clsx(
            'text-sm font-medium',
            variant === 'default' ? 'text-gray-500' : 'text-white/80'
          )}>
            {title}
          </p>
          <p className={clsx('text-3xl font-bold mt-2', style.value)}>
            {value}
          </p>
          {change !== undefined && (
            <div className={clsx(
              'flex items-center gap-1 mt-2 text-sm font-medium',
              variant === 'default'
                ? change >= 0 ? 'text-green-600' : 'text-red-600'
                : 'text-white/90'
            )}>
              {change >= 0 ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V7H7" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 7l-9.2 9.2M7 7v10h10" />
                </svg>
              )}
              {Math.abs(change)}% {changeLabel}
            </div>
          )}
        </div>
        {icon && (
          <div className={clsx('p-3 rounded-xl', style.icon)}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
