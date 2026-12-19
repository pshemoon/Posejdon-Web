import type { ReactNode } from 'react';
import './globals.css';
export const metadata = { title: 'POSEJDON | HydroMont', description: 'System zarządzania wymianą urządzeń pomiarowych' };
export default function Layout({children}:{children:ReactNode}) {return <html lang="pl"><body>{children}</body></html>;}
