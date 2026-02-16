
import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({ children, ...props }) => {
  return (
    <select
      {...props}
      className={`w-full px-3 py-2 bg-base-300 border border-base-300 rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-text-secondary ${props.className}`}
    >
      {children}
    </select>
  );
};
