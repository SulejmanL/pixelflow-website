import { Suspense, lazy } from 'react';

const Spline = lazy(() => import('@splinetool/react-spline'));

interface SplineSceneProps {
  scene: string;
  className?: string;
}

export const SplineScene = ({ scene, className }: SplineSceneProps) => {
  return (
    <div className={`relative ${className}`}>
      <Suspense
        fallback={
          <div className="absolute inset-0 flex items-center justify-center bg-surface/50 backdrop-blur-md">
            <div className="relative">
              <div className="w-12 h-12 border-2 border-primary/20 rounded-full animate-ping" />
              <div className="absolute inset-0 w-12 h-12 border-t-2 border-primary rounded-full animate-spin" />
            </div>
          </div>
        }
      >
        <Spline 
          scene={scene} 
          className="w-full h-full"
        />
      </Suspense>
    </div>
  );
};
