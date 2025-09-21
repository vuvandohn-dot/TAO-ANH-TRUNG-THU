import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center py-6 md:py-8">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-rose-500 tracking-tight">
        HÃY CÙNG ĐỘ 
      </h1>
      <h2 className="mt-2 text-xl sm:text-2xl lg:text-3xl font-bold text-stone-800">
        TẠO ẢNH TRUNG THU TỪ CHÂN DUNG PRO
      </h2>
      <p className="text-sm text-stone-500 mt-3">
        <a 
          href="https://zaloapp.com/qr/p/jreeq5g0wf66" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-rose-500 hover:text-rose-600 underline"
        >
          Ứng dụng được phát triển bởi Anh Độ 0945136800
        </a>
      </p>
    </header>
  );
};

export default Header;