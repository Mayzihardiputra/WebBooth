import { useId, type CSSProperties } from 'react';

/**
 * Ilustrasi strip foto (SVG murni, bukan foto stok). Dipakai di hero & galeri contoh.
 * Tiap frame berisi "pose" sederhana: latar warna + karakter geometris.
 */
export interface Scene {
  bg: string;
  skin: string;
  hair: string;
  pose: 'smile' | 'wink' | 'wow' | 'duo' | 'peace';
}

interface Props {
  scenes: Scene[];
  layout?: 'strip' | 'grid';
  frameColor?: string;
  dotted?: boolean;
  textColor?: string;
  caption?: string;
  className?: string;
  /** Teks alternatif. Kosongkan untuk ilustrasi dekoratif. */
  label?: string;
  style?: CSSProperties;
}

const FW = 120;
const FH = 90;

function Person({ x, y, s, skin, hair, pose }: { x: number; y: number; s: number; skin: string; hair: string; pose: Scene['pose'] }) {
  // (x, y) = pusat kepala, s = skala.
  const eye = 2.2 * s;
  return (
    <g>
      <path
        d={`M${x - 22 * s} ${y + 48 * s} C${x - 22 * s} ${y + 22 * s} ${x + 22 * s} ${y + 22 * s} ${x + 22 * s} ${y + 48 * s} Z`}
        fill={hair}
        opacity={0.9}
      />
      <circle cx={x} cy={y} r={15 * s} fill={skin} />
      <path d={`M${x - 15.5 * s} ${y - 1 * s} A${15.5 * s} ${15.5 * s} 0 0 1 ${x + 15.5 * s} ${y - 3 * s} C${x + 6 * s} ${y - 8 * s} ${x - 6 * s} ${y - 5 * s} ${x - 15.5 * s} ${y - 1 * s} Z`} fill={hair} />
      {pose === 'wink' ? (
        <path d={`M${x - 8 * s} ${y + 2 * s} h${5 * s}`} stroke="#1E1B3A" strokeWidth={2 * s} strokeLinecap="round" />
      ) : (
        <circle cx={x - 5.5 * s} cy={y + 2 * s} r={eye} fill="#1E1B3A" />
      )}
      <circle cx={x + 5.5 * s} cy={y + 2 * s} r={eye} fill="#1E1B3A" />
      {pose === 'wow' ? (
        <ellipse cx={x} cy={y + 9 * s} rx={2.6 * s} ry={3.2 * s} fill="#1E1B3A" />
      ) : (
        <path
          d={`M${x - 5 * s} ${y + 7.5 * s} Q${x} ${y + 12.5 * s} ${x + 5 * s} ${y + 7.5 * s}`}
          stroke="#1E1B3A"
          strokeWidth={2 * s}
          strokeLinecap="round"
          fill="none"
        />
      )}
      {pose === 'peace' && (
        <g fill={skin} stroke="#1E1B3A" strokeWidth={1.4 * s}>
          <rect x={x + 19 * s} y={y - 6 * s} width={4.5 * s} height={14 * s} rx={2.2 * s} transform={`rotate(-12 ${x + 21 * s} ${y + 8 * s})`} />
          <rect x={x + 24 * s} y={y - 5 * s} width={4.5 * s} height={13 * s} rx={2.2 * s} transform={`rotate(10 ${x + 26 * s} ${y + 8 * s})`} />
          <rect x={x + 18 * s} y={y + 5 * s} width={12 * s} height={10 * s} rx={4 * s} />
        </g>
      )}
    </g>
  );
}

function Frame({ scene, x, y, w, h, clipId }: { scene: Scene; x: number; y: number; w: number; h: number; clipId: string }) {
  const cx = x + w / 2;
  const cy = y + h * 0.48;
  const s = h / FH;
  return (
    <g clipPath={`url(#${clipId})`}>
      <rect x={x} y={y} width={w} height={h} fill={scene.bg} />
      <circle cx={x + w * 0.85} cy={y + h * 0.18} r={h * 0.09} fill="#FFFFFF" opacity={0.55} />
      {scene.pose === 'duo' ? (
        <>
          <Person x={cx - 20 * s} y={cy + 2 * s} s={s * 0.85} skin={scene.skin} hair={scene.hair} pose="smile" />
          <Person x={cx + 20 * s} y={cy} s={s * 0.85} skin="#C68A5E" hair="#1E1B3A" pose="wink" />
        </>
      ) : (
        <Person x={cx} y={cy} s={s} skin={scene.skin} hair={scene.hair} pose={scene.pose} />
      )}
    </g>
  );
}

export default function IllustratedStrip({
  scenes,
  layout = 'strip',
  frameColor = '#FFFFFF',
  dotted = false,
  textColor = '#1E1B3A',
  caption = 'WebBooth',
  className,
  label,
  style,
}: Props) {
  const uid = useId().replace(/:/g, '');
  const pad = 10;
  const gap = 7;
  const footer = 26;
  const cols = layout === 'grid' ? 2 : 1;
  const rows = Math.ceil(scenes.length / cols);
  const fw = layout === 'grid' ? 96 : FW;
  const fh = layout === 'grid' ? 96 : FH;
  const W = pad * 2 + cols * fw + (cols - 1) * gap;
  const H = pad * 2 + rows * fh + (rows - 1) * gap + footer;

  const frames = scenes.map((scene, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return { scene, x: pad + c * (fw + gap), y: pad + r * (fh + gap), id: `${uid}-f${i}` };
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        {frames.map((f) => (
          <clipPath id={f.id} key={f.id}>
            <rect x={f.x} y={f.y} width={fw} height={fh} rx={6} />
          </clipPath>
        ))}
        {dotted && (
          <pattern id={`${uid}-dots`} width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.6" fill="#FFC83D" opacity="0.45" />
          </pattern>
        )}
      </defs>
      <rect width={W} height={H} rx={12} fill={frameColor} />
      {dotted && <rect width={W} height={H} rx={12} fill={`url(#${uid}-dots)`} />}
      {frames.map((f) => (
        <Frame key={f.id} scene={f.scene} x={f.x} y={f.y} w={fw} h={fh} clipId={f.id} />
      ))}
      <text
        x={W / 2}
        y={H - pad - 6}
        textAnchor="middle"
        fontFamily="'Plus Jakarta Sans Variable', sans-serif"
        fontWeight={800}
        fontSize={11}
        fill={textColor}
      >
        {caption}
      </text>
    </svg>
  );
}

/** Kumpulan scene siap pakai untuk ilustrasi. */
export const SCENES = {
  sunny: { bg: '#FFC83D', skin: '#F3C9A6', hair: '#1E1B3A', pose: 'smile' },
  pinkWink: { bg: '#FF4F79', skin: '#FFD9B8', hair: '#2C2852', pose: 'wink' },
  skyWow: { bg: '#BFE3FF', skin: '#8D5A3B', hair: '#1E1B3A', pose: 'wow' },
  duo: { bg: '#FFE3EA', skin: '#F3C9A6', hair: '#FF4F79', pose: 'duo' },
  mintPeace: { bg: '#C8F2DC', skin: '#C68A5E', hair: '#1E1B3A', pose: 'peace' },
  navySmile: { bg: '#2C2852', skin: '#FFD9B8', hair: '#FFC83D', pose: 'smile' },
} satisfies Record<string, Scene>;
