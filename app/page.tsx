'use client';
import { useState, useRef } from 'react';

export default function Home() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    const files = target.files;
    
    console.log('=== DEBUG START ===');
    console.log('e.target:', e.target);
    console.log('files:', files);
    console.log('files type:', typeof files);
    console.log('files length:', files?.length);
    
    if (!files || files.length === 0) {
      console.log('No files');
      return;
    }

    // Get the first file properly
    const file = files.item(0); // Use .item(0) instead of 
    
    console.log('file:', file);
    console.log('file type:', typeof file);
    
    if (!file) {
      console.error('File is null');
      setError('Could not read file. Please try again.');
      return;
    }

    console.log('File name:', file.name);
    console.log('File type:', file.type);
    console.log('File size:', file.size);
    console.log('=== DEBUG END ===');

    // Basic validation
    if (!file.name) {
      setError('Invalid file object.');
      return;
    }

    const fileName = file.name.toLowerCase();
    const validExtensions = ['.mp4', '.mov', '.webm', '.avi', '.mkv', '.wmv'];
    const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));

    const isVideoType = file.type && file.type.startsWith('video/');

    if (!hasValidExtension && !isVideoType) {
      setError('Please select a valid video file (MP4, MOV, WebM, MKV, AVI).');
      return;
    }

    setIsUploading(true);
    setError(null);
    setVideoUrl(null);

    const formData = new FormData();
    formData.append('video', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setVideoUrl(data.url);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('Network error. Is the server running?');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 font-sans">
      <div className="text-center mb-10">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-4 tracking-tight">
          FREE VIDEO <span className="text-blue-500">HOSTING</span>
        </h1>
      </div>

      <div
        onClick={handleButtonClick}
        className={`w-full max-w-3xl p-12 border-2 border-dashed rounded-2xl text-center transition-all duration-300 cursor-pointer ${
          isUploading 
            ? 'border-blue-500 bg-blue-900/10' 
            : 'border-gray-700 hover:border-blue-500 bg-gray-900'
        }`}
      >
        {isUploading ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-xl text-blue-400 font-medium">Uploading...</p>
          </div>
        ) : (
          <div>
            <div className="text-6xl mb-6">📹</div>
            <h3 className="text-2xl font-bold mb-2">Choose your video</h3>
            <p className="text-gray-400">Supports MP4, MOV, WebM, MKV, AVI</p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="video/*"
              className="hidden"
            />
          </div>
        )}
        
        {error && (
          <div className="mt-6 p-4 bg-red-900/20 border border-red-500 rounded-lg text-red-400">
            {error}
          </div>
        )}
      </div>

      {videoUrl && (
        <div className="mt-10 w-full max-w-4xl animate-fade-in">
          <div className="bg-gray-900 p-6 rounded-2xl shadow-2xl border border-gray-800">
            <h3 className="text-xl font-bold mb-4 text-blue-400">Upload Successful!</h3>
            <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4">
              <video controls className="w-full h-full" autoPlay>
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support video.
              </video>
            </div>
            <div className="flex gap-4">
              <a 
                href={videoUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg text-center transition"
              >
                Watch Full Screen
              </a>
              <button 
                onClick={() => setVideoUrl(null)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition"
              >
                Upload Another
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}