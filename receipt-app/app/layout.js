export const metadata = {
  title: "Receipt Auto-Fill",
  description: "Extract receipt data with AI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, sans-serif", background: "#0f172a", color: "#f1f5f9", minHeight: "100vh" }}>
        {children}
      </body>
    </html>
  );
}
