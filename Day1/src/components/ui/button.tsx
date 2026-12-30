import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'btn-tactile inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-display font-extrabold text-sm transition-colors disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        default:
          'bg-blue-600 text-white border-2 border-blue-700 border-b-4 hover:bg-blue-500 active:border-b-2',
        success:
          'bg-emerald-600 text-white border-2 border-emerald-700 border-b-4 hover:bg-emerald-500 active:border-b-2',
        warning:
          'bg-amber-500 text-slate-950 border-2 border-amber-600 border-b-4 hover:bg-amber-400 active:border-b-2',
        danger:
          'bg-red-600 text-white border-2 border-red-700 border-b-4 hover:bg-red-500 active:border-b-2',
        secondary:
          'bg-white text-slate-800 border-2 border-slate-200 border-b-4 hover:bg-slate-50 active:border-b-2 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700',
        ghost:
          'bg-transparent text-slate-700 border-2 border-transparent hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
        outline:
          'bg-transparent text-blue-700 border-2 border-blue-200 border-b-4 hover:bg-blue-50 active:border-b-2 dark:text-blue-300 dark:border-blue-800 dark:hover:bg-blue-950/50',
      },
      size: {
        default: 'h-11 px-5 py-2',
        sm: 'h-9 px-3.5 text-xs rounded-xl',
        lg: 'h-12 px-7 text-base rounded-2xl',
        icon: 'h-10 w-10 rounded-xl p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';

export { buttonVariants };
