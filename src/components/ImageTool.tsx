import { useState, useRef, useCallback, useEffect } from "react";
import GlassCard from "./GlassCard";
import {
  ImageIcon,
  Upload,
  Download,
  RefreshCw,
  X,
} from "lucide-react";
import { clsx } from "clsx";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function compressImage(
  file: File,
  quality: number
): Promise<{ blob: Blob; originalSize: number; compressedSize: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas not supported"));
        return;
      }

      let { width, height } = img;
      const maxDimension = 4096;
      if (width > maxDimension || height > maxDimension) {
        const ratio = Math.min(maxDimension / width, maxDimension / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Compression failed"));
            return;
          }
          resolve({
            blob,
            originalSize: file.size,
            compressedSize: blob.size,
          });
        },
        file.type || "image/png",
        quality / 100
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image load failed"));
    };

    img.src = url;
  });
}

export default function ImageTool() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState("");
  const [compressed, setCompressed] = useState<{
    blob: Blob;
    originalSize: number;
    compressedSize: number;
    preview: string;
  } | null>(null);
  const [quality, setQuality] = useState(80);
  const [isCompressing, setIsCompressing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (compressed?.preview) URL.revokeObjectURL(compressed.preview);
    };
  }, [originalPreview, compressed?.preview]);

  const handleFile = useCallback((file: File) => {
    const validTypes = ["image/png", "image/jpeg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setError("仅支持 PNG、JPG、WebP 格式");
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setError("文件大小不能超过 30MB");
      return;
    }
    setError("");
    setCompressed(null);
    setOriginalFile(file);
    setOriginalPreview(URL.createObjectURL(file));
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleCompress = useCallback(async () => {
    if (!originalFile) return;
    setIsCompressing(true);
    try {
      const result = await compressImage(originalFile, quality);
      const preview = URL.createObjectURL(result.blob);
      setCompressed({ ...result, preview });
    } catch {
      setError("图片压缩失败，请重试");
    } finally {
      setIsCompressing(false);
    }
  }, [originalFile, quality]);

  const handleDownload = useCallback(() => {
    if (!compressed || !originalFile) return;
    const ext = originalFile.name.split(".").pop() || "png";
    const name = originalFile.name.replace(`.${ext}`, `_compressed.${ext}`);
    const url = URL.createObjectURL(compressed.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }, [compressed, originalFile]);

  const handleReset = useCallback(() => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (compressed?.preview) URL.revokeObjectURL(compressed.preview);
    setOriginalFile(null);
    setOriginalPreview("");
    setCompressed(null);
    setError("");
  }, [originalPreview, compressed?.preview]);

  const savedPercent = compressed
    ? Math.round(
        ((compressed.originalSize - compressed.compressedSize) /
          compressed.originalSize) *
          100
      )
    : 0;

  return (
    <GlassCard variant="heavy" className="max-w-3xl mx-auto" delay={100}>
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-accent-pink/10">
          <ImageIcon size={20} className="text-accent-pink" />
        </div>
        <h3 className="font-display font-semibold text-lg text-white">
          图片压缩工具
        </h3>
      </div>

      {/* Upload Zone */}
      {!originalFile && (
        <div
          className={clsx(
            "drop-zone p-10 text-center cursor-pointer transition-all duration-300",
            dragOver && "drag-over"
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileInput}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-accent-pink/10 flex items-center justify-center">
              <Upload size={26} className="text-accent-pink" />
            </div>
            <p className="text-slate-300 font-medium">
              拖拽图片到此处或点击上传
            </p>
            <p className="text-slate-500 text-sm">
              支持 PNG / JPG / WebP，最大 30MB
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 text-red-400 text-sm p-3 rounded-lg bg-red-500/10 border border-red-500/20">
          {error}
        </div>
      )}

      {/* Image Tool Area */}
      {originalFile && (
        <div className="space-y-4 mt-4">
          {/* Quality Slider */}
          <div className="flex items-center gap-4 p-3 rounded-xl bg-black/30">
            <span className="text-sm text-slate-400 whitespace-nowrap">
              压缩质量
            </span>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => {
                setQuality(Number(e.target.value));
                setCompressed(null);
              }}
              className="flex-1"
            />
            <span className="text-sm font-mono text-accent-cyan w-10 text-right">
              {quality}%
            </span>
          </div>

          {/* Compress Button */}
          <button
            onClick={handleCompress}
            disabled={isCompressing}
            className="gradient-btn w-full py-2.5 rounded-xl font-medium text-white flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isCompressing ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <RefreshCw size={18} />
            )}
            {compressed ? "重新压缩" : isCompressing ? "压缩中..." : "开始压缩"}
          </button>

          {/* Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Original */}
            <div>
              <p className="text-xs text-slate-500 mb-2 flex items-center justify-between">
                <span>原始图片</span>
                <span className="font-mono">
                  {formatSize(originalFile.size)}
                </span>
              </p>
              <div className="rounded-xl overflow-hidden border border-white/5 bg-black/30 aspect-video flex items-center justify-center">
                <img
                  src={originalPreview}
                  alt="原始图片"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            </div>

            {/* Compressed */}
            <div>
              <p className="text-xs text-slate-500 mb-2 flex items-center justify-between">
                <span>压缩后</span>
                <span className="font-mono text-accent-cyan">
                  {compressed
                    ? `${formatSize(compressed.compressedSize)} (-${savedPercent}%)`
                    : "等待压缩..."}
                </span>
              </p>
              <div className="rounded-xl overflow-hidden border border-white/5 bg-black/30 aspect-video flex items-center justify-center">
                {compressed ? (
                  <img
                    src={compressed.preview}
                    alt="压缩后"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <span className="text-slate-600 text-sm">预览区域</span>
                )}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            {compressed && (
              <button
                onClick={handleDownload}
                className="gradient-btn flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white"
              >
                <Download size={16} />
                下载压缩图片
              </button>
            )}
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
            >
              <X size={16} />
              重新上传
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}