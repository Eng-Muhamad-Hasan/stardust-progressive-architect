import { Card } from "./_components/Card/Card";
import { Hero } from "./_components/Hero/Hero";

export default function Home() {
  return (
    <main>
      <Hero />
      <Card title="Plans" />
      <Card title="Pricing" />
    </main>
  );
}
