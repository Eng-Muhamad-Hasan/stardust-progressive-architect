"use client";

import styles from "./shell.module.scss";

export function ThemeButton() {
  return (
    <button
      type="button"
      className={styles.themeButton}
      onClick={() => document.documentElement.classList.toggle("dark")}
    >
      Theme
    </button>
  );
}
