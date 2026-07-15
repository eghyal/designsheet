import React from 'react';

export default function PavingShapeSvg({ shape, className = "" }: { shape: string, className?: string }) {
  // A generic wrapper for SVG viewbox 0 0 100 100
  const renderShape = () => {
    switch (shape) {
      case 'Bata':
        return <rect x="5" y="25" width="90" height="50" rx="2" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />;
      case 'Ubin':
      case 'GrassBlock':
        return (
          <>
            <rect x="10" y="10" width="80" height="80" rx="2" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />
            {shape === 'GrassBlock' && (
              <>
                <circle cx="30" cy="30" r="12" className="fill-neutral-200 stroke-neutral-600 stroke-[1.5px]" />
                <circle cx="70" cy="30" r="12" className="fill-neutral-200 stroke-neutral-600 stroke-[1.5px]" />
                <circle cx="30" cy="70" r="12" className="fill-neutral-200 stroke-neutral-600 stroke-[1.5px]" />
                <circle cx="70" cy="70" r="12" className="fill-neutral-200 stroke-neutral-600 stroke-[1.5px]" />
                <circle cx="50" cy="50" r="12" className="fill-neutral-200 stroke-neutral-600 stroke-[1.5px]" />
              </>
            )}
          </>
        );
      case 'Kubus':
        return <rect x="25" y="25" width="50" height="50" rx="2" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />;
      case 'SegiEnam':
        // Hexagon pointed at the top/bottom matching the physical 200x230 mm regular pointed-top-and-bottom geometry.
        return <polygon points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5" strokeLinejoin="round" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />;
      case 'Trihex':
        // 3 hexagons arranged in a triangle. 
        return (
           <path d="M 35,5 L 65,5 L 80,30 L 95,55 L 80,80 L 50,80 L 35,55 L 20,80 L -5,80 L -20,55 L -5,30 L 20,30 L 35,5 Z" transform="translate(10, 5) scale(0.8)" strokeLinejoin="round" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />
        );
      case 'TopiUskup':
        // Bishop's hat. 
        return (
          <polygon points="10,50 50,10 90,50 90,90 10,90" strokeLinejoin="round" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />
        );
      case 'U-Ditch':
        return (
           <path d="M 10,10 L 30,10 L 30,70 L 70,70 L 70,10 L 90,10 L 90,90 L 10,90 Z" strokeLinejoin="round" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />
        );
      case 'Zigzag':
        // Zigzag (Truepave)
        return (
           <path d="M 10,30 L 30,30 L 30,10 L 70,10 L 70,30 L 90,30 L 90,70 L 70,70 L 70,90 L 30,90 L 30,70 L 10,70 Z" strokeLinejoin="round" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />
        );
      case 'Cacing':
        // Uni/Interlock
        return (
           <path d="M 20,40 Q 30,20 50,30 Q 70,40 80,20 L 90,20 Q 80,50 70,70 Q 50,90 30,80 Q 10,70 20,50 Z" strokeLinejoin="round" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />
        );
      default:
        return <rect x="5" y="25" width="90" height="50" rx="2" className="fill-neutral-400 stroke-neutral-600 stroke-[2px]" />;
    }
  };

  return (
    <svg viewBox="0 0 100 100" className={className} preserveAspectRatio="xMidYMid meet">
      {renderShape()}
    </svg>
  );
}
