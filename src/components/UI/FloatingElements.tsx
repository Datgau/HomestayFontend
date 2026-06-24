import React, { useMemo } from 'react';

const FloatingElements: React.FC = () => {
  // Generate random positions for floating elements
  const floatingElements = useMemo(() => {
    const elements = [];
    const emojis = ['🍄', '🌿', '🦋', '✨', '🌸', '🍃', '🐛', '🌺'];
    
    for (let i = 0; i < 15; i++) {
      elements.push({
        id: i,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        left: Math.random() * 100,
        top: Math.random() * 100,
        animationDelay: Math.random() * 10,
        animationDuration: 8 + Math.random() * 4, // 8-12 seconds
        size: 0.8 + Math.random() * 0.4, // 0.8-1.2em
      });
    }
    return elements;
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Floating mushrooms and nature elements */}
      {floatingElements.map((element) => (
        <div
          key={element.id}
          className="absolute animate-float opacity-20 hover:opacity-40 transition-opacity"
          style={{
            left: `${element.left}%`,
            top: `${element.top}%`,
            fontSize: `${element.size}em`,
            animationDelay: `${element.animationDelay}s`,
            animationDuration: `${element.animationDuration}s`,
          }}
        >
          {element.emoji}
        </div>
      ))}

      {/* Gradient overlays for depth */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent"></div>
      <div className="absolute inset-0 bg-gradient-to-tl from-mushroom-100/10 via-transparent to-forest-100/10"></div>
      
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 bg-mushroom-pattern opacity-5"></div>
    </div>
  );
};

export default React.memo(FloatingElements);