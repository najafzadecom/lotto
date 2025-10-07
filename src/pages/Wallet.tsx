import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet as WalletIcon, Plus, ArrowUpRight, ArrowDownRight } from "lucide-react";

const mockTransactions = [
  { id: 1, type: "deposit", amount: "50 AZN", date: "2025-01-15", description: "Balans artırma" },
  { id: 2, type: "purchase", amount: "-5 AZN", date: "2025-01-14", description: "Həftəlik Super Loto" },
  { id: 3, type: "win", amount: "+25 AZN", date: "2025-01-13", description: "Gündəlik Şans - Qazanc" },
  { id: 4, type: "purchase", amount: "-10 AZN", date: "2025-01-12", description: "Mega Jackpot" },
];

export default function Wallet() {
  const [balance] = useState(100);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Cüzdan
          </h1>
          <p className="text-muted-foreground">Balansınızı idarə edin</p>
        </div>

        <Card className="border-primary/30 bg-gradient-to-br from-card via-card to-secondary/30 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-muted-foreground">
              <WalletIcon className="w-5 h-5" />
              Cari balans
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {balance} AZN
            </div>
            <Button className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity gap-2">
              <Plus className="w-5 h-5" />
              Balans artır
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Əməliyyat tarixçəsi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 hover:bg-secondary/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      transaction.type === "deposit" ? "bg-accent/20" :
                      transaction.type === "win" ? "bg-primary/20" :
                      "bg-destructive/20"
                    }`}>
                      {transaction.type === "deposit" || transaction.type === "win" ? (
                        <ArrowDownRight className={`w-5 h-5 ${
                          transaction.type === "win" ? "text-primary" : "text-accent"
                        }`} />
                      ) : (
                        <ArrowUpRight className="w-5 h-5 text-destructive" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">{transaction.date}</p>
                    </div>
                  </div>
                  <span className={`font-bold ${
                    transaction.type === "purchase" ? "text-destructive" : "text-accent"
                  }`}>
                    {transaction.amount}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
