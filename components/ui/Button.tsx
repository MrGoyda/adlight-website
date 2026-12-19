"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface ButtonProps {
  children: React.ReactNode;
  className?: string;
  variant?: "solid" | "secondary" | "outline" | "ghost" | "glass" | "lightOutline" | "lightGlass";
  size?: "sm" | "md" | "lg" | "xl";
  href?: string;
  target?: string;
  rel?: string;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  type?: "button" | "submit" | "reset";
  title?: string;
}

export default function Button({
  children,
  className,
  variant = "solid",
  size = "md",
  href,
  target,
  rel,
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled = false,
  onClick,
  type = "button",
  title,
  ...props
}: ButtonProps) {
  const isBtnDisabled = disabled || isLoading;

  // WHY: Replaced framer-motion motion.button/motion.div with native CSS transitions.
  // GPU-accelerated CSS transforms have zero JS overhead, removing ~270KB framer-motion
  // from the critical initial JS bundle — directly improves mobile Time-to-Interactive.
  const baseStyles = "relative overflow-hidden group inline-flex items-center justify-center font-sans rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 disabled:opacity-50 disabled:cursor-not-allowed select-none transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out hover:-translate-y-[2px] hover:scale-[1.02] active:scale-[0.97] active:translate-y-0";

  const variants = {
    solid: "bg-orange-600 bg-gradient-to-r from-orange-600 to-red-600 hover:bg-orange-500 hover:from-orange-500 hover:to-red-500 text-white font-extrabold shadow-lg shadow-orange-950/15 border border-orange-500/20",
    secondary: "bg-slate-800 hover:bg-slate-700 text-white font-bold border border-slate-700 hover:border-slate-600",
    outline: "bg-transparent hover:bg-slate-800 text-slate-300 hover:text-white font-bold border border-slate-700 hover:border-slate-500",
    ghost: "bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white font-bold border border-transparent",
    glass: "bg-slate-900/40 border border-slate-700/50 text-slate-200 hover:text-white font-bold backdrop-blur-apple hover:border-slate-500/50",
    lightOutline: "bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-medium border border-slate-200 hover:border-slate-300 shadow-sm shadow-slate-100/40",
    lightGlass: "bg-slate-100/90 hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-medium border border-slate-200/80 hover:border-slate-300/80 shadow-sm",
  };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-5 py-3 text-sm",
    lg: "px-6 py-4 text-base",
    xl: "px-8 py-5 text-lg rounded-2xl",
  };

  const componentStyles = cn(baseStyles, variants[variant], sizes[size], className);

  const innerContent = (
    <>
      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin shrink-0" />}
      {!isLoading && leftIcon && <span className="mr-2 shrink-0 relative z-10">{leftIcon}</span>}
      <span className={cn("relative z-10", className?.includes("flex") && "flex flex-col items-center justify-center w-full h-full")}>{children}</span>
      {!isLoading && rightIcon && <span className="ml-2 shrink-0 relative z-10">{rightIcon}</span>}

      {/* Shimmer effect */}
      <span className="absolute inset-y-0 -left-[100%] w-[50%] bg-gradient-to-r from-transparent via-white/[0.22] to-transparent -skew-x-[25deg] group-hover:left-[150%] transition-all duration-1000 ease-in-out pointer-events-none" />
    </>
  );

  if (href) {
    const isFullWidth = className?.includes("w-full");
    return (
      <div className={cn(isFullWidth ? "w-full sm:w-auto sm:inline-block" : "inline-block")}>
        <Link
          href={href}
          className={componentStyles}
          onClick={onClick as any}
          title={title}
          target={target}
          rel={rel || (target === "_blank" ? "noopener noreferrer" : undefined)}
        >
          {innerContent}
        </Link>
      </div>
    );
  }

  return (
    <button
      type={type}
      className={componentStyles}
      disabled={isBtnDisabled}
      onClick={onClick}
      title={title}
      {...(props as any)}
    >
      {innerContent}
    </button>
  );
}
