import React from 'react';

interface LoadingOverlayProps {
  progressMessage: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ progressMessage }) => {
  return (
    <div className="fixed inset-0 bg-white bg-opacity-80 flex flex-col justify-center items-center z-50 backdrop-blur-sm">
      <div className="w-16 h-16 border-4 border-t-rose-500 border-rose-100 rounded-full animate-spin"></div>
      <p className="text-stone-800 text-lg mt-6 font-semibold">Đang xử lý, vui lòng chờ trong giây lát...</p>
      <p className="text-rose-500 mt-2 animate-pulse">{progressMessage}</p>
    </div>
  );
};

export default LoadingOverlay;