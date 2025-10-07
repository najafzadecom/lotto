import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import DrawCard from "@/components/DrawCard";

const mockDraws = [
  {
    id: "1",
    name: "Həftəlik Super Loto",
    prize: "50,000 AZN",
    endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    ticketPrice: "5 AZN",
  },
  {
    id: "2",
    name: "Mega Jackpot",
    prize: "100,000 AZN",
    endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    ticketPrice: "10 AZN",
  },
  {
    id: "3",
    name: "Gündəlik Şans",
    prize: "10,000 AZN",
    endTime: new Date(Date.now() + 12 * 60 * 60 * 1000),
    ticketPrice: "2 AZN",
  },
];

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated");
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Aktiv Çekilişlər
          </h1>
          <p className="text-muted-foreground">
            Şansınızı sınayın və böyük mükafatlar qazanın!
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mockDraws.map((draw) => (
            <DrawCard key={draw.id} {...draw} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
