import { Footer } from "./_shell/Footer";
import { Header } from "./_shell/Header";
import { Nav } from "./_shell/Nav";
import styles from "./_shell/shell.module.scss";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={styles.body}>
        <Header />
        <div className={styles.columns}>
          <Nav />
          <main className={styles.main}>{children}</main>
        </div>
        <Footer />
      </body>
    </html>
  );
}
