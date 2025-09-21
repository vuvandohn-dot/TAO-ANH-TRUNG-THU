import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="text-center py-6 mt-12 border-t border-rose-200">
      <p className="text-sm text-stone-500">
         <a 
          href="https://zaloapp.com/qr/p/jreeq5g0wf66" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-rose-500 hover:text-rose-600 underline"
        >
          Ứng dụng được phát triển bởi Anh Độ - 0945136800
        </a>
      </p>
    </footer>
  );
};

export default Footer;