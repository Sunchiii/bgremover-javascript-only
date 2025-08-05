'use client';

import React, { useRef, useState, useCallback } from 'react';

interface BackgroundRemoverProps {
  className?: string;
}

const BackgroundRemover: React.FC<BackgroundRemoverProps> = ({ className = '' }) => {
  const [originalImageData, setOriginalImageData] = useState<ImageData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showDownload, setShowDownload] = useState(false);
  
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);
  const resultCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [tolerance, setTolerance] = useState(30);
  const [smoothing, setSmoothing] = useState(2);

  const handleFile = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        const originalCanvas = originalCanvasRef.current;
        const resultCanvas = resultCanvasRef.current;
        
        if (!originalCanvas || !resultCanvas) return;

        const originalCtx = originalCanvas.getContext('2d');
        if (!originalCtx) return;

        // Resize canvas to fit image while maintaining aspect ratio
        const maxSize = 400;
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
        }
        
        originalCanvas.width = width;
        originalCanvas.height = height;
        resultCanvas.width = width;
        resultCanvas.height = height;
        
        originalCtx.drawImage(img, 0, 0, width, height);
        setOriginalImageData(originalCtx.getImageData(0, 0, width, height));
        
        // Clear result canvas
        const resultCtx = resultCanvas.getContext('2d');
        if (resultCtx) {
          resultCtx.clearRect(0, 0, width, height);
        }
        setShowDownload(false);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files);
  }, [handleFile]);

  const sampleBackgroundColors = (data: Uint8ClampedArray, width: number, height: number) => {
    const colors: Array<{r: number, g: number, b: number}> = [];
    const samplePoints = [
      [0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1],
      [Math.floor(width / 2), 0], [Math.floor(width / 2), height - 1],
      [0, Math.floor(height / 2)], [width - 1, Math.floor(height / 2)]
    ];
    
    for (const [x, y] of samplePoints) {
      const index = (y * width + x) * 4;
      colors.push({
        r: data[index],
        g: data[index + 1],
        b: data[index + 2]
      });
    }
    
    return colors;
  };

  const colorDistance = (r1: number, g1: number, b1: number, r2: number, g2: number, b2: number) => {
    return Math.sqrt(
      Math.pow(r1 - r2, 2) + 
      Math.pow(g1 - g2, 2) + 
      Math.pow(b1 - b2, 2)
    );
  };

  const smoothMask = (mask: Uint8Array, width: number, height: number, iterations: number) => {
    const temp = new Uint8Array(mask.length);
    
    for (let iter = 0; iter < iterations; iter++) {
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const index = y * width + x;
          let sum = 0;
          let count = 0;
          
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const neighborIndex = (y + dy) * width + (x + dx);
              sum += mask[neighborIndex];
              count++;
            }
          }
          
          temp[index] = sum / count > 127 ? 255 : 0;
        }
      }
      
      for (let i = 0; i < mask.length; i++) {
        mask[i] = temp[i];
      }
    }
  };

  const removeBackground = useCallback(() => {
    if (!originalImageData) {
      alert('Please upload an image first!');
      return;
    }

    setIsProcessing(true);
    setProgress(0);

    // Use setTimeout to allow UI to update
    setTimeout(() => {
      const originalCanvas = originalCanvasRef.current;
      const resultCanvas = resultCanvasRef.current;
      
      if (!originalCanvas || !resultCanvas) return;

      const originalCtx = originalCanvas.getContext('2d');
      const resultCtx = resultCanvas.getContext('2d');
      
      if (!originalCtx || !resultCtx) return;
      
      const width = originalCanvas.width;
      const height = originalCanvas.height;
      const imageData = originalCtx.getImageData(0, 0, width, height);
      const data = imageData.data;
      
      // Sample background colors from corners
      const bgColors = sampleBackgroundColors(data, width, height);
      
      setProgress(25);
      
      setTimeout(() => {
        // Create alpha mask
        const alphaMask = new Uint8Array(width * height);
        
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const pixelIndex = i / 4;
          
          let isBackground = false;
          for (const bgColor of bgColors) {
            if (colorDistance(r, g, b, bgColor.r, bgColor.g, bgColor.b) < tolerance) {
              isBackground = true;
              break;
            }
          }
          
          alphaMask[pixelIndex] = isBackground ? 0 : 255;
        }
        
        setProgress(60);
        
        setTimeout(() => {
          // Apply smoothing
          if (smoothing > 0) {
            smoothMask(alphaMask, width, height, smoothing);
          }
          
          setProgress(80);
          
          setTimeout(() => {
            // Apply mask to create result
            const resultData = new ImageData(new Uint8ClampedArray(data), width, height);
            
            for (let i = 0; i < resultData.data.length; i += 4) {
              const pixelIndex = i / 4;
              resultData.data[i + 3] = alphaMask[pixelIndex];
            }
            
            resultCtx.putImageData(resultData, 0, 0);
            
            setProgress(100);
            
            setTimeout(() => {
              setIsProcessing(false);
              setShowDownload(true);
            }, 500);
          }, 10);
        }, 10);
      }, 10);
    }, 10);
  }, [originalImageData, tolerance, smoothing]);

  const resetImage = useCallback(() => {
    if (originalImageData && originalCanvasRef.current) {
      const originalCtx = originalCanvasRef.current.getContext('2d');
      if (originalCtx) {
        originalCtx.putImageData(originalImageData, 0, 0);
      }
      
      if (resultCanvasRef.current) {
        const resultCtx = resultCanvasRef.current.getContext('2d');
        if (resultCtx) {
          resultCtx.clearRect(0, 0, resultCanvasRef.current.width, resultCanvasRef.current.height);
        }
      }
      setShowDownload(false);
    }
  }, [originalImageData]);

  const downloadImage = useCallback(() => {
    if (resultCanvasRef.current) {
      const link = document.createElement('a');
      link.download = 'background-removed.png';
      link.href = resultCanvasRef.current.toDataURL();
      link.click();
    }
  }, []);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className={`max-w-6xl mx-auto bg-white/95 rounded-3xl p-8 shadow-2xl ${className}`}>
      <h1 className="text-4xl font-bold text-center mb-8 bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
        🎨 Background Remover
      </h1>
      
      <div 
        className="border-3 border-dashed border-purple-500 rounded-2xl p-10 text-center mb-8 transition-all duration-300 cursor-pointer bg-purple-50 hover:border-pink-500 hover:bg-pink-50 hover:-translate-y-1"
        onClick={handleUploadClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="text-xl text-gray-600 mb-2">📁 Click to upload an image or drag & drop</div>
        <div className="text-gray-500 text-sm">Supports JPG, PNG, WebP</div>
        <input 
          type="file" 
          ref={fileInputRef}
          className="hidden" 
          accept="image/*"
          onChange={handleFileInputChange}
        />
      </div>

      <div className="flex flex-wrap gap-4 mb-8 justify-center items-center">
        <div className="flex items-center gap-3 bg-purple-100 px-4 py-3 rounded-2xl">
          <label className="font-semibold text-gray-700">Tolerance:</label>
          <input 
            type="range" 
            className="w-24 h-1.5 rounded bg-gray-300 appearance-none cursor-pointer slider"
            min="0" 
            max="100" 
            value={tolerance}
            onChange={(e) => setTolerance(parseInt(e.target.value))}
          />
          <span className="text-gray-700">{tolerance}</span>
        </div>
        
        <div className="flex items-center gap-3 bg-purple-100 px-4 py-3 rounded-2xl">
          <label className="font-semibold text-gray-700">Smooth:</label>
          <input 
            type="range" 
            className="w-24 h-1.5 rounded bg-gray-300 appearance-none cursor-pointer slider"
            min="0" 
            max="10" 
            value={smoothing}
            onChange={(e) => setSmoothing(parseInt(e.target.value))}
          />
          <span className="text-gray-700">{smoothing}</span>
        </div>
        
        <button 
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-none px-6 py-3 rounded-full cursor-pointer text-base transition-all duration-300 hover:-translate-y-1 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          onClick={removeBackground}
          disabled={isProcessing}
        >
          ✨ Remove Background
        </button>
        <button 
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-none px-6 py-3 rounded-full cursor-pointer text-base transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          onClick={resetImage}
        >
          🔄 Reset
        </button>
      </div>

      {isProcessing && (
        <div className="w-full h-2 bg-gray-200 rounded overflow-hidden mb-8">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="flex flex-wrap gap-5 justify-center mt-8">
        <div className="text-center bg-gray-800 p-4 rounded-2xl">
          <h3 className="mb-3 text-gray-300 text-lg">Original Image</h3>
          <canvas 
            ref={originalCanvasRef}
            className="max-w-[400px] max-h-[400px] border-2 border-gray-300 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
          />
        </div>
        
        <div className="text-center bg-gray-800 p-4 rounded-2xl">
          <h3 className="mb-3 text-gray-300 text-lg">Background Removed</h3>
          <canvas 
            ref={resultCanvasRef}
            className="max-w-[400px] max-h-[400px] border-2 border-gray-300 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
          />
        </div>
      </div>

      {showDownload && (
        <div className="text-center mt-8">
          <button 
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-none px-6 py-3 rounded-full cursor-pointer text-base transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            onClick={downloadImage}
          >
            💾 Download Result
          </button>
        </div>
      )}

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(45deg, #8b5cf6, #ec4899);
          cursor: pointer;
        }
        
        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(45deg, #8b5cf6, #ec4899);
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
};

export default BackgroundRemover; 