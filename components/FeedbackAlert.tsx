"use client";

import { CircleAlert, CircleCheck, Info, X } from "lucide-react";

type FeedbackAlertProps = {
  variant: "error" | "success" | "info";
  message: string;
  onDismiss?: () => void;
};

const VARIANTS = {
  error: {
    className: "alert-error",
    Icon: CircleAlert,
  },
  success: {
    className: "alert-success",
    Icon: CircleCheck,
  },
  info: {
    className: "alert-info",
    Icon: Info,
  },
} as const;

export function FeedbackAlert({
  variant,
  message,
  onDismiss,
}: FeedbackAlertProps) {
  const { className, Icon } = VARIANTS[variant];

  return (
    <div
      role="alert"
      className={`alert ${className} animate-fade-in-up text-sm shadow-sm`}
    >
      <Icon className="size-5 shrink-0" aria-hidden />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          type="button"
          className="btn btn-ghost btn-xs btn-circle"
          onClick={onDismiss}
          aria-label="Dismiss"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
