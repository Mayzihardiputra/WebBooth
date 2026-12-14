import { useState } from 'react';
import FrameTray from './FrameTray';
import Icon from './Icon';
import type { LayoutConfig } from '../config/layouts';
import type { Shot } from '../utils/image';

export interface EditorProps {
  shots: Shot[];
  layout: LayoutConfig;
  mirror: boolean;
  onMirrorChange: (v: boolean) => void;
  cameraUsable: boolean;
  onRetake: (index: number) => void;
  onReplace: (index: number) => void;
  onRestart: () => void;
  busy: boolean;
  notice: string | null;
}

/** Editor sementara (tahap 3): pilih frame lalu ulang atau ganti. */
export default function Editor({ shots, layout, mirror, cameraUsable, onRetake, onReplace, onRestart }: EditorProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const aspect = layout.frame.width / layout.frame.height;
  return (
    <section className="mx-auto max-w-xl">
      <h1 className="text-2xl">Hasil foto</h1>
      <FrameTray shots={shots} aspect={aspect} mirror={mirror} selectedIndex={selected} onSelect={setSelected} className="mt-4" />
      {selected !== null ? (
        <div className="mt-4 flex gap-3">
          {cameraUsable ? (
            <button type="button" className="btn-dark" onClick={() => onRetake(selected)}>
              <Icon name="retake" size={20} /> Ulang foto {selected + 1}
            </button>
          ) : null}
          <button type="button" className="btn-secondary" onClick={() => onReplace(selected)}>
            <Icon name="upload" size={20} /> Ganti
          </button>
        </div>
      ) : null}
      <button type="button" className="btn-primary mt-6" onClick={onRestart}>
        Foto Lagi
      </button>
    </section>
  );
}
