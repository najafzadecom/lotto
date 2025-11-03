import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ticket, Clock, Trophy, Loader2 } from "lucide-react";
import { ticketsApi } from "@/lib/api";
import { authService } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";

interface UserTicket {
  id: number;
  draw_name: string;
  draw_id: number;
  selected_numbers: number[];
  created_at: string;
  is_processed: boolean;
  end_time: string;
}

export default function MyTickets() {
  const navigate = useNavigate();

  // İstifadəçinin giriş edib-etmədiyini yoxlamaq
  useEffect(() => {
    if (!authService.isLoggedIn()) {
      navigate("/login");
    }
  }, [navigate]);

  // Biletləri əldə etmək üçün sorğu
  const { data: tickets, isLoading, error } = useQuery({
    queryKey: ['tickets'],
    queryFn: ticketsApi.getUserTickets,
  });

  // Qalan vaxtı hesablamaq üçün funksiya
  const formatTimeLeft = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const distance = end - now;

    if (distance < 0) {
      return "Başa çatıb";
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

    return `${days}g ${hours}s ${minutes}d`;
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Biletlərim
          </h1>
          <p className="text-muted-foreground">Aldığınız biletlər və statusları</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-2">Yüklənir...</span>
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-red-500">Biletlər yüklənərkən xəta baş verdi.</p>
          </div>
        ) : tickets && tickets.length > 0 ? (
          <div className="space-y-4">
            {tickets.map((ticket: UserTicket) => (
              <Card key={ticket.id} className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Ticket className="w-5 h-5 text-primary" />
                      <span>{ticket.draw_name}</span>
                    </div>
                    <Badge variant={ticket.is_processed ? "secondary" : "default"}>
                      {ticket.is_processed ? "Nəticələnib" : "Gözləyir"}
                    </Badge>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">Alınma tarixi: {new Date(ticket.created_at).toLocaleDateString()}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Seçilmiş nömrələr:</p>
                    <div className="flex flex-wrap gap-2">
                      {ticket.selected_numbers.map((num) => (
                        <div
                          key={num}
                          className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center font-bold text-primary-foreground shadow-lg"
                        >
                          {num}
                        </div>
                      ))}
                    </div>
                  </div>

                  {!ticket.is_processed && ticket.end_time && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
                      <Clock className="w-5 h-5 text-accent" />
                      <div>
                        <p className="text-xs text-muted-foreground">Çəkilişə qalan vaxt:</p>
                        <p className="text-sm font-semibold text-foreground">
                          {formatTimeLeft(ticket.end_time)}
                        </p>
                      </div>
                    </div>
                  )}

                  {ticket.is_processed && (
                    <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-accent" />
                        <span className="text-sm">Nəticələri görmək üçün</span>
                      </div>
                      <a 
                        href="/results" 
                        className="text-sm font-medium text-primary hover:underline"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate("/results");
                        }}
                      >
                        Nəticələr səhifəsinə keçin
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-muted-foreground">Hələ heç bir bilet almamısınız.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
