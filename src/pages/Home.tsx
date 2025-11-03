import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import DrawCard from "@/components/DrawCard";
import { drawsApi } from "@/lib/api";
import { authService } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";


interface Draw {
  id: string;
  name: string;
  prize: string;
  endTime: string;  // API-dən gələn məlumat
  ticketPrice: string; // API-dən gələn məlumat
  timeLeft?: string;
}

export default function Home() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Çəkilişləri əldə etmək üçün sorğu
  const { data: draws, isLoading, error } = useQuery({
    queryKey: ['draws'],
    queryFn: drawsApi.getActiveDraws,
  });

  useEffect(() => {
    // İstifadəçinin giriş edib-etmədiyini yoxlamaq
    if (!authService.isLoggedIn()) {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {t("home.upcomingDraws")}
          </h1>
          <p className="text-muted-foreground">
            Şansınızı sınayın və böyük mükafatlar qazanın!
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-10">
            <p>Yüklənir...</p>
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-red-500">{t("errors.serverError")}</p>
          </div>
        ) : draws && draws.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {draws.map((draw: Draw) => (
              <DrawCard 
                key={draw.id} 
                id={draw.id}
                name={draw.name}
                prize={draw.prize}
                endTime={new Date(draw.endTime)}
                ticketPrice={draw.ticketPrice}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p>Hazırda aktiv çəkiliş yoxdur.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
