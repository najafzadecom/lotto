import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { resultsApi } from "@/lib/api";
import { authService } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";

interface Result {
  id: number;
  name: string;
  date: string;
  numbers: number[];
  myNumbers: number[];  // Backend API'si "myNumbers" adını kullanıyor, "my_numbers" değil
  matched: number;
  prize: string;
  status: "won" | "lost";
}

export default function Results() {
  const navigate = useNavigate();

  // İstifadəçinin giriş edib-etmədiyini yoxlamaq
  useEffect(() => {
    if (!authService.isLoggedIn()) {
      navigate("/login");
    }
  }, [navigate]);

  // Nəticələri əldə etmək üçün sorğu
  const { data: results, isLoading, error } = useQuery({
    queryKey: ['results'],
    queryFn: resultsApi.getUserResults,
  });

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Nəticələr
          </h1>
          <p className="text-muted-foreground">Keçmiş çekilişlərin nəticələri</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-2">Yüklənir...</span>
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-red-500">Nəticələr yüklənərkən xəta baş verdi.</p>
          </div>
        ) : results && results.length > 0 ? (
          <div className="space-y-4">
            {results.map((result: Result) => (
              <Card key={result.id} className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-primary" />
                      <span>{result.name}</span>
                    </div>
                    <Badge variant={result.status === "won" ? "default" : "secondary"}>
                      {result.status === "won" ? (
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Qazandınız
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          Uduzdunuz
                        </span>
                      )}
                    </Badge>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{result.date}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Qalibiyyətli nömrələr:</p>
                    <div className="flex flex-wrap gap-2">
                      {result.numbers.map((num) => (
                        <div
                          key={num}
                          className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center font-bold text-primary-foreground shadow-lg"
                        >
                          {num}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Sizin nömrələriniz:</p>
                    <div className="flex flex-wrap gap-2">
                      {result.myNumbers.map((num) => {
                        const isMatched = result.numbers.includes(num);
                        return (
                          <div
                            key={num}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${
                              isMatched
                                ? "bg-gradient-to-br from-accent to-accent/80 text-white shadow-lg"
                                : "bg-secondary/50 text-foreground"
                            }`}
                          >
                            {num}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <span className="text-sm text-muted-foreground">Düşən nömrələr:</span>
                    <span className="font-bold">{result.matched} / {result.numbers.length}</span>
                  </div>

                  {result.status === "won" && (
                    <div className="flex items-center justify-between p-3 rounded-lg bg-accent/20">
                      <span className="text-sm font-medium">Qazanc:</span>
                      <span className="text-xl font-bold text-accent">{result.prize}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-muted-foreground">Hələ heç bir nəticə yoxdur.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
