import styles from "./page.module.css";

const team = [
  { name: "Rana", role: "Design" },
  { name: "Omar", role: "Engineering" },
];

// The same button as the home page, copied here.
function Button({ children }: { children: React.ReactNode }) {
  return <button className={styles.button}>{children}</button>;
}

export default function About() {
  return (
    <main>
      <section className={styles.story}>
        <h1>Our story</h1>
        <p>We started in 2019 with one client and one rule: keep it quiet.</p>
      </section>

      <section className={styles.team}>
        <h2>Team</h2>
        <ul>
          {team.map((person) => (
            <li key={person.name}>
              {person.name}, {person.role}
            </li>
          ))}
        </ul>
        <Button>Work with us</Button>
      </section>
    </main>
  );
}
