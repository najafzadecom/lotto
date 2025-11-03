import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet as WalletIcon, Plus, ArrowUpRight, ArrowDownRight, Loader2 } from "lucide-react";
import { walletApi } from "@/lib/api";
import { authService } from "@/lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


interface Transaction {
  id: number;
  type: string;
  amount: string;
  date: string;
  description: string;
}

interface WalletInfo {
  balance: number;
  transactions: Transaction[];
}

export default function Wallet() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDepositDialogOpen, setIsDepositDialogOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");

  // İstifadəçinin giriş edib-etmədiyini yoxlamaq
  useEffect(() => {
    if (!authService.isLoggedIn()) {
      navigate("/login");
    }
  }, [navigate]);

  // Pul kisəsi məlumatlarını əldə etmək üçün sorğu
  const { data: walletInfo, isLoading, error } = useQuery({
    queryKey: ['wallet'],
    queryFn: walletApi.getWalletInfo,
  });

  // Pul əlavə etmək üçün mutasiya
  const depositMutation = useMutation({
    mutationFn: (amount: number) => walletApi.depositFunds({ amount }),
    onSuccess: () => {
      toast.success("Balans uğurla artırıldı!");
      setIsDepositDialogOpen(false);
      setDepositAmount("");
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: () => {
      toast.error("Balans artırılarkən xəta baş verdi");
    }
  });

  const handleDeposit = () => {
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Düzgün məbləğ daxil edin");
      return;
    }
    
    depositMutation.mutate(amount);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Cüzdan
          </h1>
          <p className="text-muted-foreground">Balansınızı idarə edin</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-2">Yüklənir...</span>
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-red-500">Pul kisəsi məlumatları yüklənərkən xəta baş verdi.</p>
          </div>
        ) : walletInfo ? (
          <>
            <Card className="border-primary/30 bg-gradient-to-br from-card via-card to-secondary/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-muted-foreground">
                  <WalletIcon className="w-5 h-5" />
                  Cari balans
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  {walletInfo.balance} AZN
                </div>
                <Button 
                  className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity gap-2"
                  onClick={() => setIsDepositDialogOpen(true)}
                >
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
                {walletInfo.transactions && walletInfo.transactions.length > 0 ? (
                  <div className="space-y-3">
                    {walletInfo.transactions.map((transaction) => (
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
                ) : (
                  <div className="text-center py-10">
                    <p className="text-muted-foreground">Əməliyyat tarixçəsi boşdur</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>

      <Dialog open={isDepositDialogOpen} onOpenChange={setIsDepositDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Balans artırma</DialogTitle>
            <DialogDescription>
              Hesabınıza əlavə etmək istədiyiniz məbləği daxil edin
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Məbləğ (AZN)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDepositDialogOpen(false)}>
              Ləğv et
            </Button>
            <Button 
              onClick={handleDeposit}
              disabled={depositMutation.isPending}
              className="bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
            >
              {depositMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Gözləyin...
                </>
              ) : (
                "Təsdiq et"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
