"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
  as?: keyof JSX.IntrinsicElements;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, glow, as: As = "div", ...rest },
  ref
) {
  const Component = As as React.ElementType;
  return (
    <Component
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-3xl",
        "bg-white/[0.03] border border-white/10",
        "backdrop-blur-xl shadow-glass",
        glow && "shadow-glow",
        className
      )}
      {...rest}
    />
  );
});

export function CardHeader({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("px-6 pt-6 pb-3 flex flex-col gap-1", className)}
      {...rest}
    />
  );
}

export function CardTitle({
  className,
  ...rest
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "font-display text-xl tracking-tight text-white",
        className
      )}
      {...rest}
    />
  );
}

export function CardDescription({
  className,
  ...rest
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-white/60", className)} {...rest} />
  );
}

export function CardBody({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-6 py-4", className)} {...rest} />;
}

export function CardFooter({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "px-6 pb-6 pt-3 flex items-center justify-end gap-2",
        className
      )}
      {...rest}
    />
  );
}
