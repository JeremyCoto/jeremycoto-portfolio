"use client";

import { Component, type CSSProperties, type ErrorInfo, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface WebGLErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

/** Si el carrusel falla al dibujar, muestra el aviso en lugar de romper el panel. */
export class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Projects carousel failed", error, info.componentStack);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface WebGLFallbackProps {
  message: string;
  className?: string;
  style?: CSSProperties;
}

/** Aviso centrado cuando el navegador no tiene WebGL. */
export function WebGLFallback({ message, className, style }: WebGLFallbackProps) {
  return (
    <div
      className={cn("flex items-center justify-center p-6 text-center text-sm text-muted-foreground", className)}
      style={style}
    >
      <p className="max-w-xs">{message}</p>
    </div>
  );
}
