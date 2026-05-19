import { Container } from "@/components/ui";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-coffee-100/60 to-white">
      <Container className="py-8">{children}</Container>
    </div>
  );
}

