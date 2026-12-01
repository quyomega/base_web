import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './Buttons.css';

export type ButtonVariant = 'primary' | 'secondary' | 'success';
export type ButtonSize = 'small' | 'medium';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = 'secondary',
  size = 'medium',
  className = '',
  ...props
}: ButtonProps) {
  return <button className={`button button-${variant} button-${size} ${className}`.trim()} {...props} />;
}

export function DownloadButton({
  children = 'Tải xuống',
  ...props
}: Omit<ButtonProps, 'variant' | 'children'> & { children?: ReactNode }) {
  return (
    <Button variant="primary" {...props}>
      <i className="fa-regular fa-download" aria-hidden="true" />
      {children}
    </Button>
  );
}

export function IconButton({
  icon,
  label,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string; className?: string }) {
  return (
    <button className={`button-icon ${className}`.trim()} aria-label={label} title={label} type="button" {...props}>
      <i className={icon} aria-hidden="true" />
    </button>
  );
}
