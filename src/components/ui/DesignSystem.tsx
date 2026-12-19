import React, { useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  FileEdit,
  Eye,
  Archive,
  XCircle,
  X,
  ChevronRight,
  Info,
  AlertTriangle,
} from 'lucide-react';
import type { DocumentStatus, ReviewerDecision, WorkflowStatus, ToastMessage } from '../../types/dms';

/* ─── BUTTON ─────────────────────────────────────────────────────────────── */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger' | 'brass';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  children,
  disabled,
  ...props
}) => {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#193D35] text-white border border-[#193D35] hover:bg-[#244A40] hover:border-[#244A40] active:scale-[0.99]',
    secondary:
      'bg-white text-[#252D2A] border border-[#D4DCD2] hover:bg-[#F7F7F2] hover:border-[#A8B9A8] active:scale-[0.99]',
    subtle:
      'bg-[#E8EEE7] text-[#193D35] border border-transparent hover:bg-[#DCE6DA] active:scale-[0.99]',
    ghost:
      'bg-transparent text-[#252D2A] border border-transparent hover:bg-[#E8EEE7]/70 active:scale-[0.99]',
    danger:
      'bg-[#A95752] text-white border border-[#A95752] hover:bg-[#934945] active:scale-[0.99]',
    brass:
      'bg-[#B39A6A] text-white border border-[#B39A6A] hover:bg-[#9D8456] active:scale-[0.99]',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    xs: 'px-2.5 py-1 text-xs gap-1.5 rounded-[5px]',
    sm: 'px-3 py-1.5 text-xs font-medium gap-1.5 rounded-[6px]',
    md: 'px-4 py-2 text-[13px] font-medium gap-2 rounded-[6px]',
    lg: 'px-5 py-2.5 text-sm font-medium gap-2 rounded-[7px]',
  };

  return (
    <button
      type={props.type ?? 'button'}
      disabled={disabled}
      className={`inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="shrink-0 flex items-center">{rightIcon}</span>}
    </button>
  );
};

/* ─── STATUS BADGE ───────────────────────────────────────────────────────── */
type AnyStatus = DocumentStatus | WorkflowStatus | ReviewerDecision | 'Active' | 'Inactive' | 'Completed';

const STATUS_STYLES: Record<
  string,
  { bg: string; text: string; border: string; icon: React.ReactNode }
> = {
  Effective: {
    bg: 'bg-[#42785B]/10',
    text: 'text-[#2F5D44]',
    border: 'border-[#42785B]/25',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#42785B]" />,
  },
  Approved: {
    bg: 'bg-[#42785B]/10',
    text: 'text-[#2F5D44]',
    border: 'border-[#42785B]/25',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#42785B]" />,
  },
  Completed: {
    bg: 'bg-[#42785B]/10',
    text: 'text-[#2F5D44]',
    border: 'border-[#42785B]/25',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#42785B]" />,
  },
  Active: {
    bg: 'bg-[#42785B]/10',
    text: 'text-[#2F5D44]',
    border: 'border-[#42785B]/25',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#42785B]" />,
  },
  Pending: {
    bg: 'bg-[#B18A43]/12',
    text: 'text-[#87672C]',
    border: 'border-[#B18A43]/30',
    icon: <Clock className="w-3.5 h-3.5 text-[#B18A43]" />,
  },
  'Awaiting Approval': {
    bg: 'bg-[#B18A43]/12',
    text: 'text-[#87672C]',
    border: 'border-[#B18A43]/30',
    icon: <Clock className="w-3.5 h-3.5 text-[#B18A43]" />,
  },
  'Awaiting Final Approval': {
    bg: 'bg-[#B18A43]/12',
    text: 'text-[#87672C]',
    border: 'border-[#B18A43]/30',
    icon: <Clock className="w-3.5 h-3.5 text-[#B18A43]" />,
  },
  'Under Review': {
    bg: 'bg-[#66869B]/12',
    text: 'text-[#446175]',
    border: 'border-[#66869B]/30',
    icon: <Eye className="w-3.5 h-3.5 text-[#66869B]" />,
  },
  'In Progress': {
    bg: 'bg-[#66869B]/12',
    text: 'text-[#446175]',
    border: 'border-[#66869B]/30',
    icon: <Eye className="w-3.5 h-3.5 text-[#66869B]" />,
  },
  Draft: {
    bg: 'bg-[#718078]/12',
    text: 'text-[#525E57]',
    border: 'border-[#718078]/25',
    icon: <FileEdit className="w-3.5 h-3.5 text-[#718078]" />,
  },
  Rejected: {
    bg: 'bg-[#A95752]/10',
    text: 'text-[#87413D]',
    border: 'border-[#A95752]/25',
    icon: <XCircle className="w-3.5 h-3.5 text-[#A95752]" />,
  },
  Expired: {
    bg: 'bg-[#A95752]/10',
    text: 'text-[#87413D]',
    border: 'border-[#A95752]/25',
    icon: <AlertCircle className="w-3.5 h-3.5 text-[#A95752]" />,
  },
  Archived: {
    bg: 'bg-[#69736E]/10',
    text: 'text-[#57605C]',
    border: 'border-[#69736E]/25',
    icon: <Archive className="w-3.5 h-3.5 text-[#69736E]" />,
  },
  Inactive: {
    bg: 'bg-[#69736E]/10',
    text: 'text-[#57605C]',
    border: 'border-[#69736E]/25',
    icon: <Archive className="w-3.5 h-3.5 text-[#69736E]" />,
  },
};

export const StatusBadge: React.FC<{ status: AnyStatus; size?: 'sm' | 'md'; className?: string }> = ({
  status,
  size = 'sm',
  className = '',
}) => {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.Draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 border font-medium whitespace-nowrap rounded-full ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${style.bg} ${style.text} ${style.border} ${className}`}
    >
      {style.icon}
      <span>{status}</span>
    </span>
  );
};

/* ─── AVATAR ─────────────────────────────────────────────────────────────── */
export const Avatar: React.FC<{
  initials: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  tone?: 'forest' | 'sage' | 'brass' | 'slate';
  className?: string;
}> = ({ initials, name, size = 'sm', tone = 'forest', className = '' }) => {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-7 h-7 text-[11px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm',
  };
  const tones = {
    forest: 'bg-[#193D35] text-[#F7F7F2]',
    sage: 'bg-[#E8EEE7] text-[#193D35] border border-[#C8D6C7]',
    brass: 'bg-[#B39A6A]/20 text-[#6F5A31] border border-[#B39A6A]/35',
    slate: 'bg-[#69736E]/15 text-[#252D2A]',
  };
  return (
    <span
      title={name}
      aria-label={name ?? initials}
      className={`inline-flex items-center justify-center rounded-full font-semibold shrink-0 select-none ${sizes[size]} ${tones[tone]} ${className}`}
    >
      {initials}
    </span>
  );
};

/* ─── CARD ───────────────────────────────────────────────────────────────── */
export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}> = ({ children, className = '', interactive = false, onClick }) => (
  <div
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={
      onClick
        ? (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onClick();
            }
          }
        : undefined
    }
    className={`bg-white border border-[#E4E8E1] rounded-[8px] ${
      interactive
        ? 'transition-all duration-150 hover:border-[#A8B9A8] hover:shadow-[0_2px_10px_rgba(25,61,53,0.06)] cursor-pointer'
        : ''
    } ${className}`}
  >
    {children}
  </div>
);

/* ─── MODAL ──────────────────────────────────────────────────────────────── */
export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'md', children, footer }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#193D35]/40 backdrop-blur-[1px] animate-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="veridian-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${widths[size]} bg-white border border-[#E4E8E1] rounded-[10px] shadow-[0_18px_48px_rgba(25,61,53,0.16)] flex flex-col max-h-[90vh]`}
      >
        <div className="flex items-start justify-between px-6 py-4 border-b border-[#E4E8E1]">
          <div>
            <h2 id="veridian-modal-title" className="text-base font-semibold text-[#193D35]">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-[#69736E] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-[6px] text-[#69736E] hover:text-[#252D2A] hover:bg-[#F7F7F2] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-6 py-3.5 border-t border-[#E4E8E1] bg-[#F7F7F2]/70 rounded-b-[10px] flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── SIDE DRAWER ────────────────────────────────────────────────────────── */
export const Drawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  widthClass?: string;
}> = ({ open, onClose, title, subtitle, children, footer, widthClass = 'max-w-lg' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#193D35]/30"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${widthClass} bg-white h-full border-l border-[#E4E8E1] shadow-[0_0_32px_rgba(25,61,53,0.14)] flex flex-col animate-enter`}
      >
        <div className="flex items-start justify-between px-6 py-4 border-b border-[#E4E8E1] bg-[#F7F7F2]/60">
          <div className="pr-4">
            <h2 className="text-base font-semibold text-[#193D35]">{title}</h2>
            {subtitle && <p className="text-xs text-[#69736E] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-1.5 rounded-[6px] text-[#69736E] hover:text-[#252D2A] hover:bg-[#E8EEE7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="px-6 py-3.5 border-t border-[#E4E8E1] bg-[#F7F7F2]/60 flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── TABS ───────────────────────────────────────────────────────────────── */
export const Tabs: React.FC<{
  tabs: { id: string; label: string; count?: number; icon?: React.ReactNode }[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}> = ({ tabs, activeTab, onChange, className = '' }) => (
  <div
    className={`flex items-center gap-1 border-b border-[#E4E8E1] overflow-x-auto ${className}`}
    role="tablist"
  >
    {tabs.map((tab) => {
      const active = tab.id === activeTab;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(tab.id)}
          className={`relative inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
            active ? 'text-[#193D35]' : 'text-[#69736E] hover:text-[#252D2A]'
          }`}
        >
          {tab.icon}
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span
              className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                active ? 'bg-[#E8EEE7] text-[#193D35]' : 'bg-[#F7F7F2] text-[#69736E]'
              }`}
            >
              {tab.count}
            </span>
          )}
          <span
            className={`absolute left-0 right-0 bottom-0 h-[2px] transition-all duration-200 ${
              active ? 'bg-[#193D35]' : 'bg-transparent'
            }`}
          />
        </button>
      );
    })}
  </div>
);

/* ─── BREADCRUMBS ────────────────────────────────────────────────────────── */
export const Breadcrumbs: React.FC<{
  items: { label: string; onClick?: () => void }[];
}> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#69736E]">
    {items.map((item, idx) => {
      const isLast = idx === items.length - 1;
      return (
        <React.Fragment key={idx}>
          {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#A8B9A8]" />}
          {item.onClick && !isLast ? (
            <button
              type="button"
              onClick={item.onClick}
              className="hover:text-[#193D35] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ) : (
            <span className={isLast ? 'font-medium text-[#252D2A]' : ''}>{item.label}</span>
          )}
        </React.Fragment>
      );
    })}
  </nav>
);

/* ─── EMPTY STATE ────────────────────────────────────────────────────────── */
export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[#D4DCD2] rounded-[8px] bg-[#F7F7F2]/50">
    <div className="w-11 h-11 rounded-full bg-[#E8EEE7] text-[#193D35] flex items-center justify-center mb-3">
      {icon}
    </div>
    <h3 className="text-sm font-semibold text-[#252D2A]">{title}</h3>
    <p className="text-xs text-[#69736E] mt-1 max-w-sm">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

/* ─── TOAST CONTAINER ────────────────────────────────────────────────────── */
export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  const iconFor = (variant: ToastMessage['variant']) => {
    switch (variant) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-[#42785B] shrink-0 mt-0.5" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-[#B18A43] shrink-0 mt-0.5" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-[#A95752] shrink-0 mt-0.5" />;
      default:
        return <Info className="w-4 h-4 text-[#66869B] shrink-0 mt-0.5" />;
    }
  };

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 w-[340px] max-w-[calc(100vw-2rem)]"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-white border border-[#D4DCD2] rounded-[8px] shadow-[0_8px_24px_rgba(25,61,53,0.12)] px-4 py-3 flex items-start gap-3 animate-enter"
        >
          {iconFor(t.variant)}
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-[#252D2A]">{t.title}</p>
            {t.description && (
              <p className="text-xs text-[#69736E] mt-0.5 leading-relaxed">{t.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="text-[#69736E] hover:text-[#252D2A] p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
