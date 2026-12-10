import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NeuroScope — Neural Network Visual Debugger',
  description:
    'Client-side real-time neural network debugger and educational math laboratory with forward propagation, analytical backpropagation, and live oscilloscopes.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#141415] text-[#ededed] font-sans antialiased h-screen w-screen overflow-hidden">
        {children}
      </body>
    </html>
  );
}
