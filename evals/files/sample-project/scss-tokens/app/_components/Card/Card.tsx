import styles from "./Card.module.scss";

export function Card({ title }: { title: string }) {
  return (
    <article className={styles.card}>
      <h2 className={styles.title}>{title}</h2>
      <span className={styles.badge}>New</span>
    </article>
  );
}
