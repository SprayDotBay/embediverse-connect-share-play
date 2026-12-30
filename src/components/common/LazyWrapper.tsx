import React, { Suspense, ComponentType } from 'react';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { LoadingCard } from '@/components/ui/loading-card';

interface LazyWrapperProps {
  fallback?: React.ReactNode;
  errorFallback?: ComponentType<{ error: Error; resetError: () => void }>;
  children: React.ReactNode;
}

export const LazyWrapper: React.FC<LazyWrapperProps> = ({ 
  children, 
  fallback = <LoadingCard lines={5} />,
  errorFallback 
}) => {
  return (
    <ErrorBoundary fallback={errorFallback}>
      <Suspense fallback={fallback}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
};

// HOC for lazy loading components with error boundaries
export const withLazyLoading = <P extends object>(
  Component: ComponentType<P>,
  loadingFallback?: React.ReactNode,
  errorFallback?: ComponentType<{ error: Error; resetError: () => void }>
) => {
  return (props: P) => (
    <LazyWrapper 
      fallback={loadingFallback} 
      errorFallback={errorFallback}
    >
      <Component {...props} />
    </LazyWrapper>
  );
};

// Lazy loading for heavy components
export const createLazyComponent = <P extends Record<string, unknown>>(
  importFn: () => Promise<{ default: ComponentType<P> }>,
  fallback?: React.ReactNode
) => {
  const LazyComponent = React.lazy(importFn);
  
  return React.forwardRef<unknown, P>((props, ref) => (
    <LazyWrapper fallback={fallback}>
      <LazyComponent {...props} ref={ref} />
    </LazyWrapper>
  ));
};