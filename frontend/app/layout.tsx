import '@/app/globals.css';
import { Providers } from '@/components/layout/Providers';
export const metadata = {
  title: 'Поддержка · Loza365',
  description: 'Помощник владельца именной виноградной лозы',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
