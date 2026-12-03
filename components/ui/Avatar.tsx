import { charSrc, type CharCode } from '@/lib/data';

/** 캐릭터 이미지 (제품의 32종 캐릭터) */
export function Character({ code, size = 64, className = '', alt }: { code: CharCode; size?: number; className?: string; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={charSrc(code)}
      alt={alt ?? ''}
      width={size}
      height={size}
      draggable={false}
      className={`pointer-events-none select-none object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** 동그란 캐릭터 아바타 */
export function Avatar({
  code,
  size = 48,
  ring,
  bg = '#f6f5f1',
  className = '',
}: {
  code: CharCode;
  size?: number;
  ring?: string;
  bg?: string;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`}
      style={{ width: size, height: size, background: bg, boxShadow: ring ? `0 0 0 3px ${ring}` : undefined }}
    >
      <Character code={code} size={size * 0.92} className="translate-y-[6%]" />
    </span>
  );
}

/** 이름 첫 글자 동그라미 (팀 헤더의 접속 표시) */
export function Initial({ name, color, size = 34, online = true }: { name: string; color: string; size?: number; online?: boolean }) {
  return (
    <span className="relative inline-grid shrink-0 place-items-center rounded-full font-bold text-white ring-2 ring-white" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>
      {name.slice(0, 1)}
      {online && <span className="absolute -bottom-0.5 -right-0.5 h-[30%] w-[30%] rounded-full bg-success ring-2 ring-white" />}
    </span>
  );
}
