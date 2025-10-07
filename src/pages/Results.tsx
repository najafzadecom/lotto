import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, CheckCircle2, XCircle } from "lucide-react";

const mockResults = [
  {
    id: 1,
    name: "Gündəlik Şans",
    date: "2025-01-13",
    numbers: [5, 12, 23, 28, 31, 45],
    myNumbers: [5, 12, 23, 28, 31, 42],
    matched: 5,
    prize: "25 AZN",
    status: "won",
  },
  {
    id: 2,
    name: "Həftəlik Super Loto",
    date: "2025-01-10",
    numbers: [7, 15, 22, 31, 38, 44],
    myNumbers: [8, 16, 23, 32, 39, 45],
    matched: 0,
    prize: "-",
    status: "lost",
  },
  {
    id: 3,
    name: "Mega Jackpot",
    date: "2025-01-05",
    numbers: [3, 11, 19, 27, 35, 41],
    myNumbers: [3, 11, 20, 28, 36, 42],
    matched: 2,
    prize: "-",
    status: "lost",
  },
];

export default function Results() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Nəticələr
          </h1>
          <p className="text-muted-foreground">Keçmiş çekilişlərin nəticələri</p>
        </div>

        <div className="space-y-4">
          {mockResults.map((result) => (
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
                  <span className="font-bold">{result.matched} / 6</span>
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
      </div>
    </Layout>
  );
}
