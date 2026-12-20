"use client";

import { useState } from "react";
import styles from "./page.module.css";

const features = [
  { title: "Fast", text: "Pages load in under a second." },
  { title: "Accessible", text: "Every control works from the keyboard." },
  { title: "Themed", text: "Light and dark, from one set of tokens." },
];

function Button({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <button className={styles.button} onClick={onClick}>
      {children}
    </button>
  );
}

export default function Home() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <main>
      <section className={styles.hero}>
        <h1 className={styles.heroTitle}>Build calm websites</h1>
        <p className={styles.heroText}>A small studio for fast, quiet interfaces.</p>
        <Button>See our work</Button>
      </section>

      <section className={styles.features}>
        <h2>What you get</h2>
        <ul className={styles.featureList}>
          {features.map((feature) => (
            <li key={feature.title} className={styles.featureCard}>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.contact}>
        <h2>Say hello</h2>
        {sent ? (
          <p>Thanks, we will write back soon.</p>
        ) : (
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              if (email.includes("@")) setSent(true);
            }}
          >
            <input
              className={styles.input}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
            <Button>Send</Button>
          </form>
        )}
      </section>
    </main>
  );
}
