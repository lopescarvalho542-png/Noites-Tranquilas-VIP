
import React from 'react';

const Avatar: React.FC = () => {
  return (
    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0 shadow-sm">
      <img 
        src="https://picsum.photos/id/1011/100/100" 
        alt="Ninho & Sono Avatar" 
        className="w-full h-full object-cover"
      />
    </div>
  );
};

export default Avatar;
