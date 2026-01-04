
import React from 'react';
import { Message } from '../types';
import Avatar from './Avatar';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isBot = message.role === 'assistant';

  return (
    <div className={`flex w-full mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && <Avatar />}
      <div 
        className={`max-w-[75%] md:max-w-[60%] px-4 py-2 rounded-2xl relative shadow-sm ${
          isBot 
            ? 'ml-2 bg-white text-gray-800 rounded-tl-none' 
            : 'mr-2 bg-[#dcf8c6] text-gray-800 rounded-tr-none border border-green-100'
        }`}
      >
        <div className="text-[15px] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>
        <div className="flex justify-end items-center mt-1 space-x-1">
          <span className="text-[10px] text-gray-400">
            {message.timestamp}
          </span>
          {!isBot && (
            <span className="text-blue-500 flex">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
                <polyline points="14 6 9 11"></polyline>
              </svg>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
