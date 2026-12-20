import styles from "./shell.module.scss";

export function Callout({ children }: { children: React.ReactNode }) {
  return <aside className={styles.callout}>{children}</aside>;
}
