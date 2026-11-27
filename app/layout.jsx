import { Manrope, Unbounded, Noto_Serif_JP } from 'next/font/google';
import './globals.css';
import './certificates.css';
import './gate.css';
import Gate from '@/components/Gate';
import { GATE_PASSWORD, GATE_KEY } from '@/lib/gate';

const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500'], variable: '--f-body', display: 'swap' });
const unbounded = Unbounded({ subsets: ['latin'], weight: ['400'], variable: '--f-display', display: 'swap' });
const serifJP = Noto_Serif_JP({ weight: ['500'], variable: '--f-jp', display: 'swap', preload: false });

export const metadata = {
  title: 'Vaishnavi Pal — CS student & web builder',
  description: 'Vaishnavi Pal is a first-year Computer Science student at Newton School of Technology who builds websites and explores AI.',
  icons: { icon: '/favicon.svg' },
};
export const viewport = { themeColor: '#e4e4e2', width: 'device-width', initialScale: 1 };

const introScript = `(function(){var e=document.documentElement,s=false;try{s=sessionStorage.getItem('vpIntroSeen')==='1'}catch(_){}var q=location.search.indexOf('intro')>-1;if((q||!s)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)e.classList.add('intro-on');e.classList.add('js');try{if(localStorage.getItem('${GATE_KEY}')==='${GATE_PASSWORD}')e.classList.add('unlocked')}catch(_){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${manrope.variable} ${unbounded.variable} ${serifJP.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <Gate />
        {children}
      </body>
    </html>
  );
}
