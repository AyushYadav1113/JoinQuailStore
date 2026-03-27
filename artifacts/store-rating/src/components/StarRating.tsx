import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function StarRating({ value, onChange, readonly = false, size = 'md' }: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const handleMouseEnter = (index: number) => {
    if (!readonly) setHoverValue(index);
  };

  const handleMouseLeave = () => {
    if (!readonly) setHoverValue(null);
  };

  const handleClick = (index: number) => {
    if (!readonly && onChange) onChange(index);
  };

  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div className={cn("flex items-center space-x-1", readonly ? "" : "cursor-pointer")}>
      {[1, 2, 3, 4, 5].map((index) => {
        const filled = index <= Math.round(displayValue);
        return (
          <Star
            key={index}
            className={cn(
              sizes[size],
              "transition-all duration-200",
              filled ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted-foreground/30",
              !readonly && "hover:scale-110 active:scale-95"
            )}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={handleMouseLeave}
            onClick={() => handleClick(index)}
          />
        );
      })}
    </div>
  );
}
