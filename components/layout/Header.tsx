import { Container } from "@/components/layout/Container";
import { PrimaryNav, type ServiceLink } from "@/components/layout/PrimaryNav";

export function Header({ services }: { services?: ServiceLink[] }) {
  return (
    <header className="relative z-40">
      <Container className="flex h-20 items-center justify-center gap-4">
        <PrimaryNav services={services} />
      </Container>
    </header>
  );
}
