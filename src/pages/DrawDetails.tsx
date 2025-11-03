import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import NumberPicker from "@/components/NumberPicker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Trophy, Ticket, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { drawsApi, ticketsApi } from "@/lib/api";
import { authService } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";


interface Draw {
  id: string;
  name: string;
  prize: string;
  price: string;  // API-dən gələn məlumat
  maxNumbers: number;  // API-dən gələn məlumat
  numbersToSelect: number;  // API-dən gələn məlumat
}

export default function DrawDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  
  // İstifadəçinin giriş edib-etmədiyini yoxlamaq
  useEffect(() => {
    if (!authService.isLoggedIn()) {
      navigate("/login");
    }
  }, [navigate]);
  
  // Çəkiliş məlumatlarını əldə etmək üçün sorğu
  const { data: draw, isLoading, error } = useQuery({
    queryKey: ['draw', id],
    queryFn: () => drawsApi.getDrawDetails(id || ""),
    enabled: !!id,
  });
  
  // Bilet almaq üçün mutasiya
  const buyTicketMutation = useMutation({
    mutationFn: (data: { draw_id: number; numbers: number[] }) => 
      ticketsApi.buyTicket(data),
    onSuccess: (response) => {
      console.log("Bilet alışı uğurlu oldu:", response);
      toast.success("Bilet uğurla alındı! 🎉");
      setTimeout(() => navigate("/"), 1500);
    },
    onError: (error) => {
      console.error("Bilet alışı xətası:", error);
      toast.error("Bilet alınarkən xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.");
    }
  });

  const handleBuyTicket = () => {
    if (!draw) return;
    
    const selectCount = draw.numbersToSelect || 6;
    
    if (selectedNumbers.length !== selectCount) {
      toast.error(`${selectCount} nömrə seçin`);
      return;
    }
    
    // ID-ni konsola yazdıraq
    console.log("Çəkiliş ID:", draw.id, "Tip:", typeof draw.id);
    
    // ID-ni number tipinə çevirək
    const drawId = typeof draw.id === 'string' ? parseInt(draw.id, 10) : draw.id;
    
    console.log("Çevrilmiş ID:", drawId, "Tip:", typeof drawId);
    
    buyTicketMutation.mutate({
      draw_id: drawId,
      numbers: selectedNumbers
    });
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

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-2">Yüklənir...</span>
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-red-500">Çəkiliş məlumatları yüklənərkən xəta baş verdi.</p>
          </div>
        ) : draw ? (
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
                <h2 className="text-lg font-semibold mb-4">
                  {draw.numbersToSelect || 6} nömrə seçin (1-{draw.maxNumbers || 49})
                </h2>
                <NumberPicker
                  maxNumbers={draw.maxNumbers || 49}
                  selectedNumbers={selectedNumbers}
                  onNumberSelect={setSelectedNumbers}
                  selectCount={draw.numbersToSelect || 6}
                />
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleBuyTicket}
                  disabled={selectedNumbers.length !== (draw.numbersToSelect || 6) || buyTicketMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {buyTicketMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Gözləyin...
                    </>
                  ) : (
                    <>Bilet Al - {draw.price}</>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="text-center py-10">
            <p>Çəkiliş tapılmadı.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
