import Link from "next/link";
import styles from "./shell.module.scss";

const pages = [
  { href: "/", title: "Home" },
  { href: "/guide", title: "Guide" },
];

export function Nav() {
  return (
    <nav className={styles.nav}>
      {pages.map((page) => (
        <Link key={page.href} href={page.href} className={styles.navLink}>
          {page.title}
        </Link>
      ))}
    </nav>
  );
}
