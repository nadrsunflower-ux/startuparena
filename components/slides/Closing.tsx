'use client';

import { motion } from 'framer-motion';
import { ExternalLink, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Character } from '@/components/ui/Avatar';
import { LogoMark } from '@/components/ui/Logo';
import { EASE, Reveal } from '@/components/ui/motion';
import { LINKS, TYPES, type CharCode, type TypeCode } from '@/lib/data';

const PARADE = (Object.keys(TYPES) as TypeCode[]).map((t, i) => `${t}-${i % 3 === 0 ? 'X' : 'A'}` as CharCode);

export default function Closing() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink text-white">
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="absolute -left-40 -top-40 h-[760px] w-[760px] rounded-full bg-arena/28 blur-[150px]" />
      <div className="absolute -bottom-60 right-0 h-[700px] w-[900px] rounded-full bg-yellow/10 blur-[160px]" />

      <div className="absolute left-[120px] top-[110px] w-[1080px]">
        <Reveal y={10}>
          <div className="flex items-center gap-4">
            <LogoMark size={46} />
            <span className="wordmark text-[40px]">Startup Arena</span>
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-[150px] text-[42px] font-bold leading-[1.35] tracking-[-0.02em] text-white/80">
            창업 교육에 AI가 붙어야 하는 시대입니다.
            <br />
            스타트업 아레나는 그 하루를
          </p>
        </Reveal>
        <Reveal delay={0.3}>
          <p className="mt-5 text-[88px] font-extrabold leading-[1.12] tracking-[-0.04em] text-yellow">사업계획이 남는 시스템</p>
          <p className="mt-4 text-[34px] font-semibold leading-[1.35] tracking-[-0.02em] text-white/75">
            으로 바꾸는 <b className="text-[40px] font-extrabold text-white">AI 기반 창업 캠프 운영 플랫폼</b>입니다.
          </p>
        </Reveal>
      </div>

      {/* 데모 QR */}
      <motion.div
        className="absolute right-[120px] top-[130px] w-[500px] rounded-[24px] bg-white p-8 text-ink shadow-deep"
        initial={{ opacity: 0, y: 30, rotate: 2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ delay: 0.45, duration: 0.8, ease: EASE }}
      >
        <p className="flex items-center gap-2 text-[17px] font-bold text-arena">
          <QrCode size={19} /> 지금 데모 캠프에 들어와 보세요
        </p>
        <div className="mt-5 flex items-center gap-6">
          <div className="rounded-2xl border-2 border-line p-3">
            <QRCodeSVG value={LINKS.demo} size={196} fgColor="#17150f" level="M" />
          </div>
          <div>
            <p className="text-[15px] text-muted">캠프 코드</p>
            <p className="wordmark mt-1 text-[34px] tracking-[0.04em]">NURI26</p>
            <p className="mt-4 text-[15px] leading-snug text-fg-2">
              휴대폰 카메라로 찍으면
              <br />
              입장 화면이 열려요
            </p>
          </div>
        </div>
        <div className="mt-6 space-y-2 border-t border-line pt-5 text-[15px]">
          <p className="flex items-center gap-2">
            <ExternalLink size={15} className="text-arena" />
            <span className="font-bold">데모</span>
            <span className="mono text-fg-2">{LINKS.demoShort}</span>
          </p>
          <p className="flex items-center gap-2">
            <ExternalLink size={15} className="text-arena" />
            <span className="font-bold">실서비스</span>
            <span className="mono text-fg-2">{LINKS.liveShort}</span>
          </p>
        </div>
      </motion.div>

      <Reveal delay={0.8} className="absolute right-[120px] top-[640px] w-[560px] text-right">
        <p className="text-[54px] font-extrabold tracking-[-0.02em]">감사합니다</p>
        <p className="mt-3 text-[21px] leading-snug text-white/60">고려대학교 일반대학원 첨단기술비즈니스학과</p>
        <p className="mt-1 text-[26px] font-bold tracking-[-0.01em] text-white/90">이학준, 유선화</p>
      </Reveal>

      {/* 캐릭터 퍼레이드 */}
      <div className="absolute inset-x-0 bottom-[14px] flex justify-center gap-1">
        {PARADE.map((c, i) => (
          <motion.div
            key={c}
            initial={{ y: 140, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1 + i * 0.05, type: 'spring', stiffness: 150, damping: 15 }}
          >
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 1.6 + (i % 4) * 0.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.12 }}>
              <Character code={c} size={104} />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
