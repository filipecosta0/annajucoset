import React, { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { readProductImage } from '../../lib/images';
import { labelClass } from './ui';

interface ImagePickerProps {
  label: string;
  hint: string;
  images: string[];
  multiple?: boolean;
  max?: number;
  onChange: (images: string[]) => void;
}

export const ImagePicker: React.FC<ImagePickerProps> = ({
  label,
  hint,
  images,
  multiple = false,
  max = 6,
  onChange,
}) => {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const takeFiles = async (files: FileList | File[]) => {
    const list = [...files].filter((file) => file.type.startsWith('image/'));
    if (list.length === 0) {
      setError('Selecione arquivos de imagem.');
      return;
    }
    const room = multiple ? max - images.length : 1;
    if (room <= 0) {
      setError(`Limite de ${max} fotos.`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const encoded = await Promise.all(list.slice(0, room).map((file) => readProductImage(file)));
      onChange(multiple ? [...images, ...encoded].slice(0, max) : encoded.slice(0, 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar a imagem.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <label
        className="flex cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed border-[#C5A059]/70 bg-[#FAFAFA] px-4 py-6 text-center transition hover:border-[#C81E1E] hover:bg-white"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (event.dataTransfer.files.length > 0) void takeFiles(event.dataTransfer.files);
        }}
      >
        <ImagePlus className="h-5 w-5 text-[#C5A059]" />
        <span className="mt-2 text-sm text-[#2B2B2B]">
          {busy ? 'Preparando fotos…' : 'Clique ou arraste as imagens'}
        </span>
        <span className="mt-1 text-xs text-[#6E6E6E]">{hint}</span>
        <input
          type="file"
          accept="image/*"
          multiple={multiple}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) void takeFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </label>
      {error && <p className="mt-2 text-xs text-[#C81E1E]">{error}</p>}
      {images.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {images.map((src, index) => (
            <div
              key={`${index}-${src.slice(0, 32)}`}
              className="relative h-20 w-16 overflow-hidden rounded-[8px] border border-[#EAE6DF] bg-[#FAFAFA]"
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Remover foto"
                onClick={() => onChange(images.filter((_, imageIndex) => imageIndex !== index))}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/95 text-[#2B2B2B] shadow-sm cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
