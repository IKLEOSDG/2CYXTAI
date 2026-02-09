import "./globals.css";

export const metadata = {
  title: "COS修图AI网页",
  description: "支持普通COS/特摄COS预设的AI修图与建模平台"
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
