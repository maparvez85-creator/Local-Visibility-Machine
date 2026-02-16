
import React from 'react';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const TextArea: React.FC<TextAreaProps> = (props) => {
  return (
    <textarea
      {...props}
      className={`w-full px-3 py-2 bg-base-300 border border-base-300 rounded-md text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-text-secondary ${props.className}`}
      rows={5}
    />
  );
};
