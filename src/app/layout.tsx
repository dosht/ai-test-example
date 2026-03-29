export const metadata = {
  title: "Todo App",
  description: "Simple todo app for testing",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 600, margin: "40px auto", padding: "0 20px" }}>
        {children}
      </body>
    </html>
  );
}
