import { Inter } from 'next/font/google';
import './globals.css';
import Provider from './Provider'; // <-- 1. Importa el Provider

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Sistema de Reclamos',
  description: 'Sistema de Reclamos Vecinales de Villa Mercedes',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <Provider> {/* <-- 2. Envuelve a {children} */}
          {children}
        </Provider>
      </body>
    </html>
  );
}