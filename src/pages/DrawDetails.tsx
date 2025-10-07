import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import NumberPicker from "@/components/NumberPicker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Trophy, Ticket } from "lucide-react";
import { toast } from "sonner";

const mockDrawData: Record<string, any> = {
  "1": { name: "Həftəlik Super Loto", prize: "50,000 AZN", price: "5 AZN", maxNumbers: 49 },
  "2": { name: "Mega Jackpot", prize: "100,000 AZN", price: "10 AZN", maxNumbers: 49 },
  "3": { name: "Gündəlik Şans", prize: "10,000 AZN", price: "2 AZN", maxNumbers: 36 },
};

export default function DrawDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  
  const draw = mockDrawData[id || "1"];

  const handleBuyTicket = () => {
    if (selectedNumbers.length !== 6) {
      toast.error("6 nömrə seçin");
      return;
    }
    
    toast.success("Bilet uğurla alındı! 🎉");
    setTimeout(() => navigate("/"), 1500);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Geri
        </Button>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Trophy className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">{draw.name}</h1>
                <p className="text-sm text-muted-foreground">Mükafat: {draw.prize}</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-lg bg-secondary/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-accent" />
                  <span className="text-sm text-muted-foreground">Bilet qiyməti:</span>
                </div>
                <span className="text-xl font-bold text-foreground">{draw.price}</span>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-4">6 nömrə seçin (1-{draw.maxNumbers})</h2>
              <NumberPicker
                maxNumbers={draw.maxNumbers}
                selectedNumbers={selectedNumbers}
                onNumberSelect={setSelectedNumbers}
                selectCount={6}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleBuyTicket}
                disabled={selectedNumbers.length !== 6}
                className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                Bilet Al - {draw.price}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
