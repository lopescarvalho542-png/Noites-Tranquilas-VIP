
import React, { useState, useRef, useEffect } from 'react';

interface InputBarProps {
  onSendMessage: (content: string) => void;
  disabled?: boolean;
}

const InputBar: React.FC<InputBarProps> = ({ onSendMessage, disabled }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (text.trim() && !disabled) {
      onSendMessage(text.trim());
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  return (
    <div className="bg-white border-t p-3 md:p-4">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex items-end space-x-2">
        <div className="flex-1 bg-gray-100 rounded-2xl px-4 py-2 flex items-center">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Mensagem..."
            disabled={disabled}
            className="flex-1 bg-transparent border-none focus:ring-0 text-gray-800 placeholder-gray-500 resize-none max-h-[120px] py-1"
          />
        </div>
        <button
          type="submit"
          disabled={!text.trim() || disabled}
          className={`p-3 rounded-full transition-colors flex-shrink-0 ${
            text.trim() && !disabled
              ? 'bg-[#3390ec] text-white hover:bg-[#2c7cd1]'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default InputBar;
