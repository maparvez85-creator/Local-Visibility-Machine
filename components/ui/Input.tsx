
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input: React.FC<InputProps> = (props) => {
  return (
    <input
      {...props}
      className={`w-full px-3 py-2 bg-base-300 border border-base-300 rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-text-secondary ${props.className}`}
    />
  );
};
