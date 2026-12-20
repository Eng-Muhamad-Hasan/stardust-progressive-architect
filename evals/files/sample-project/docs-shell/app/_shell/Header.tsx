import Link from "next/link";
import { ThemeButton } from "./ThemeButton";
import styles from "./shell.module.scss";

export function Header() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>Docs</Link>
      <ThemeButton />
    </header>
  );
}
