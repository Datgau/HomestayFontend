import React, { memo } from 'react';

const DecorativeElements: React.FC = () => {
  return (
    <>
      <div 
        className="absolute top-10 left-10 text-4xl animate-bounce-slow opacity-30" 
        role="img" 
        aria-label="Butterfly"
        aria-hidden="true"
      >
        🦋
      </div>
      <div 
        className="absolute top-20 right-20 text-3xl animate-float opacity-30" 
        role="img" 
        aria-label="Leaf"
        aria-hidden="true"
      >
        🌿
      </div>
      <div 
        className="absolute bottom-20 left-20 text-5xl animate-wiggle opacity-30" 
        role="img" 
        aria-label="Flower"
        aria-hidden="true"
      >
        🌸
      </div>
    </>
  );
};

export default memo(DecorativeElements);
