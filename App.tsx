import React, { useState, useCallback, useMemo } from 'react';
import type { GeneratedImage } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import ImageUploader from './components/ImageUploader';
import LoadingOverlay from './components/LoadingOverlay';
import { generateMidAutumnImage } from './services/geminiService';
import {
  CONTEXT_OPTIONS,
  OUTFIT_OPTIONS,
  POSE_OPTIONS,
} from './constants';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [selectedContext, setSelectedContext] = useState<string>(CONTEXT_OPTIONS[0].value);
  const [selectedOutfit, setSelectedOutfit] = useState<string>(OUTFIT_OPTIONS[0].value);
  const [selectedPose, setSelectedPose] = useState<string>(POSE_OPTIONS[0].value);
  
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    setUploadedImage(file);
    setError(null);
  };

  const isFormValid = useMemo(() => {
    return uploadedImage && selectedContext && selectedOutfit && selectedPose;
  }, [uploadedImage, selectedContext, selectedOutfit, selectedPose]);

  const handleGenerateClick = async () => {
    if (!isFormValid) {
      setError("Vui lòng hoàn thành tất cả các bước: tải ảnh lên, chọn bối cảnh, trang phục và tư thế.");
      return;
    }
    setError(null);
    setIsLoading(true);
    
    try {
      const image = await generateMidAutumnImage(
        uploadedImage!,
        selectedContext,
        selectedOutfit,
        selectedPose,
        '1:1', // Default to 1:1 aspect ratio
        POSE_OPTIONS,
        setProgressMessage
      );
      setGeneratedImages(prevImages => [...prevImages, { src: image, id: Date.now() }]);
    } catch (e) {
      const err = e as Error;
      setError(err.message || "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
      setProgressMessage('');
    }
  };

  const downloadImage = (src: string, filename: string) => {
    const link = document.createElement('a');
    link.href = src;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const downloadAllImages = () => {
    generatedImages.forEach((image, index) => {
      setTimeout(() => {
        downloadImage(image.src, `bestnest-trungthu-${index + 1}.png`);
      }, index * 200); // Stagger downloads to avoid browser blocking
    });
  };

  const renderSectionTitle = (title: string, subtitle?: string) => (
    <div>
      <h3 className="text-lg font-semibold text-stone-800">{title}</h3>
      {subtitle && <p className="text-sm text-stone-500">{subtitle}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-rose-50 text-stone-800 font-sans">
      {isLoading && <LoadingOverlay progressMessage={progressMessage} />}
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Column */}
          <div className="lg:col-span-4 space-y-8">
            <ImageUploader onImageUpload={handleImageUpload} />
            
            <div className="bg-white rounded-xl p-6 shadow-lg border border-rose-100">
              {renderSectionTitle(`2. Chọn bối cảnh Trung Thu`)}
              <div className="mt-4 grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-2">
                {CONTEXT_OPTIONS.map(ctx => (
                  <label key={ctx.id} className={`flex items-center space-x-2 p-2 rounded-md cursor-pointer transition-colors ${selectedContext === ctx.value ? 'bg-rose-200 ring-2 ring-rose-400' : 'bg-rose-50 hover:bg-rose-100'}`}>
                    <input
                      type="radio"
                      name="context"
                      value={ctx.value}
                      checked={selectedContext === ctx.value}
                      onChange={e => setSelectedContext(e.target.value)}
                      className="h-4 w-4 bg-white border-rose-300 text-rose-500 focus:ring-rose-500 focus:ring-offset-rose-50"
                    />
                    <span className="text-sm text-stone-700">{ctx.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border border-rose-100">
              {renderSectionTitle("3. Chọn trang phục")}
              <div className="mt-4 flex flex-wrap gap-2">
                {OUTFIT_OPTIONS.map(outfit => (
                  <button key={outfit.id} onClick={() => setSelectedOutfit(outfit.value)} className={`px-4 py-2 text-sm rounded-full transition-colors duration-200 ${selectedOutfit === outfit.value ? 'bg-rose-500 text-white font-semibold' : 'bg-rose-100 hover:bg-rose-200 text-rose-800'}`}>
                    {outfit.label}
                  </button>
                ))}
              </div>
            </div>

             <div className="bg-white rounded-xl p-6 shadow-lg border border-rose-100">
              {renderSectionTitle("4. Chọn tư thế")}
              <div className="mt-4 grid grid-cols-2 gap-2">
                {POSE_OPTIONS.map(pose => (
                  <button key={pose.id} onClick={() => setSelectedPose(pose.value)} className={`px-3 py-2 text-sm rounded-md text-left transition-colors duration-200 ${selectedPose === pose.value ? 'bg-rose-500 text-white font-semibold' : 'bg-rose-100 hover:bg-rose-200 text-rose-800'}`}>
                    {pose.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sticky bottom-4">
              <button
                onClick={handleGenerateClick}
                disabled={!isFormValid || isLoading}
                className="w-full bg-rose-500 text-white font-bold text-lg py-4 px-6 rounded-xl shadow-lg hover:bg-rose-600 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed transform transition-transform hover:scale-105"
              >
                {isLoading ? 'Đang tạo ảnh...' : 'Tạo ảnh ngay!'}
              </button>
              {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-xl p-6 shadow-lg min-h-[50vh] border border-rose-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-stone-800">Kết quả ({generatedImages.length} ảnh)</h3>
                {generatedImages.length > 0 && (
                  <button onClick={downloadAllImages} className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Tải tất cả
                  </button>
                )}
              </div>
              
              {generatedImages.length === 0 && !isLoading && (
                  <div className="flex flex-col items-center justify-center h-full text-center text-stone-400 py-20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <p className="mt-4">Ảnh của bạn sẽ xuất hiện ở đây.</p>
                    <p>Hãy hoàn tất các bước bên trái để bắt đầu.</p>
                  </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {generatedImages.map((image) => (
                  <div key={image.id} className="group relative aspect-square">
                    <img src={image.src} alt={`Generated image ${image.id + 1}`} className="w-full h-full object-cover rounded-lg shadow-md" />
                     <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center rounded-lg">
                        <button onClick={() => downloadImage(image.src, `bestnest-trungthu-${image.id + 1}.png`)} className="opacity-0 group-hover:opacity-100 transition-opacity bg-white text-black rounded-full p-2 shadow-lg">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        </button>
                     </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
