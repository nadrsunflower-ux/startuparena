import type { Metadata } from 'next';
import Presenter from '@/components/deck/Presenter';

export const metadata: Metadata = {
  title: '발표자 화면 — STARTUP ARENA IR',
};

export default function PresenterPage() {
  return <Presenter />;
}
