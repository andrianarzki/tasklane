import { redirect } from 'next/navigation';
import { HOME } from '@/lib/safe-next';

export default function Home() {
  redirect(HOME);
}
