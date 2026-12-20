import { Button } from "../Button/Button";
import styles from "./Hero.module.scss";

export function Hero() {
  return (
    <section className={styles.hero}>
      <h1 className={styles.title}>Ship faster</h1>
      <Button>Start</Button>
    </section>
  );
}
