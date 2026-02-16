
import React, { type ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-base-200 border border-base-300 rounded-lg shadow-lg p-6 ${className}`}>
      {children}
    </div>
  );
};
