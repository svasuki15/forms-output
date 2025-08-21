import React from 'react';
import { cn } from '../../utils/cn';

interface CardTileProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function CardTile({ title, children, className, onClick }: CardTileProps) {
  const Component = onClick ? 'button' : 'div';
  
  return (
    <Component
      className={cn(
        'bg-white rounded-lg border border-gray-200 p-6 shadow-sm',
        onClick && 'hover:shadow-md transition-shadow cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        className
      )}
      onClick={onClick}
    >
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {title}
        </h3>
      )}
      {children}
    </Component>
  );
}
