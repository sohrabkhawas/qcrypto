import CodexFooter from '@/components/CodexFooter';
import CodexHeader from '@/components/CodexHeader';

export default function CodexLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CodexHeader />
      <main>{children}</main>
      <CodexFooter />
    </>
  );
}
