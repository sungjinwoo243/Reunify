
import React, { useState, useCallback } from 'react';
import { generateReunifyImage } from './services/geminiService';
import { UploadIcon, PhotoIcon, HeartIcon } from './components/icons';

// Helper Component: ImageUploader
// Defined outside the main App component to prevent re-creation on every render.
interface ImageUploaderProps {
  id: string;
  label: string;
  onImageUpload: (file: File) => void;
  imageUrl: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ id, label, onImageUpload, imageUrl }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onImageUpload(event.target.files[0]);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <label htmlFor={id} className="cursor-pointer w-full">
        <div className="relative border-2 border-dashed border-gray-300 rounded-lg h-64 flex flex-col justify-center items-center hover:border-indigo-400 transition-colors duration-300 bg-white shadow-sm overflow-hidden">
          {imageUrl ? (
            <img src={imageUrl} alt={label} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="text-center p-4">
              <UploadIcon />
              <p className="mt-2 text-sm text-gray-600 font-semibold">{label}</p>
              <p className="text-xs text-gray-500">Click or tap to upload</p>
            </div>
          )}
        </div>
      </label>
      <input id={id} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
    </div>
  );
};

// Helper Component: Spinner
const Spinner: React.FC = () => (
  <div className="flex flex-col items-center justify-center space-y-4">
    <div className="w-16 h-16 border-4 border-t-4 border-gray-200 border-t-indigo-500 rounded-full animate-spin"></div>
    <p className="text-indigo-600 font-medium text-center">Reuniting moments... <br/> This can take up to a minute.</p>
  </div>
);

// Main App Component
const App: React.FC = () => {
  const [childPhoto, setChildPhoto] = useState<string | null>(null);
  const [recentPhoto, setRecentPhoto] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File, setter: React.Dispatch<React.SetStateAction<string | null>>) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setter(reader.result as string);
    };
    reader.onerror = () => {
        setError("Failed to read the image file.");
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = useCallback(async () => {
    if (!childPhoto || !recentPhoto) {
      setError("Please upload both a childhood and a recent photo.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    
    try {
      const result = await generateReunifyImage(childPhoto, recentPhoto);
      setGeneratedImage(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred during image generation.");
    } finally {
      setIsLoading(false);
    }
  }, [childPhoto, recentPhoto]);

  const handleReset = () => {
    setChildPhoto(null);
    setRecentPhoto(null);
    setGeneratedImage(null);
    setError(null);
    setIsLoading(false);
  };

  const canGenerate = childPhoto && recentPhoto;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 sm:p-6 md:p-8 font-sans">
      <div className="w-full max-w-4xl mx-auto">
        
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800 tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-pink-500">Reunify</span>
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-lg text-gray-500">
            Upload a childhood photo and a recent one. Let AI create a heartwarming reunion.
          </p>
        </header>

        <main className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <ImageUploader
              id="child-photo"
              label="Childhood Photo"
              onImageUpload={(file) => handleImageUpload(file, setChildPhoto)}
              imageUrl={childPhoto}
            />
            <ImageUploader
              id="recent-photo"
              label="Recent Photo"
              onImageUpload={(file) => handleImageUpload(file, setRecentPhoto)}
              imageUrl={recentPhoto}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
             <button
              onClick={handleGenerate}
              disabled={!canGenerate || isLoading}
              className="w-full sm:w-auto flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 shadow-md"
            >
              <HeartIcon />
              {isLoading ? 'Generating...' : 'Reunify Photos'}
            </button>
            <button
              onClick={handleReset}
              className="w-full sm:w-auto px-8 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300"
            >
              Start Over
            </button>
          </div>

          <div className="w-full min-h-[300px] flex items-center justify-center bg-gray-100 rounded-lg p-4">
            {isLoading && <Spinner />}
            {error && <div className="text-center text-red-600 bg-red-100 p-4 rounded-md"><strong>Error:</strong> {error}</div>}
            {generatedImage && (
              <div className="w-full max-w-lg">
                <h3 className="text-2xl font-bold text-center text-gray-800 mb-4">Your Reunified Moment</h3>
                <img src={generatedImage} alt="Generated reunion" className="rounded-lg shadow-2xl w-full object-contain" />
              </div>
            )}
            {!isLoading && !error && !generatedImage && (
                <div className="text-center text-gray-500">
                    <PhotoIcon />
                    <p className="mt-2 font-medium">Your generated image will appear here.</p>
                </div>
            )}
          </div>

        </main>
        
        <footer className="text-center mt-8 text-sm text-gray-400">
            <p>Powered by Gemini. Create your own timeless memories.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
