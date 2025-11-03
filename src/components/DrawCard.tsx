import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

interface DrawCardProps {
  id: string;
  name: string;
  prize: string;
  endTime: Date;
  ticketPrice: string;
}

export default function DrawCard({ id, name, prize, endTime, ticketPrice }: DrawCardProps) {
  const { t } = useTranslation();
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = endTime.getTime() - now;

      if (distance < 0) {
        setTimeLeft(t("results.finished"));
        clearInterval(timer);
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${days}${t("results.timeFormat.days")} ${hours}${t("results.timeFormat.hours")} ${minutes}${t("results.timeFormat.minutes")} ${seconds}${t("results.timeFormat.seconds")}`);
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime, t]);

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm hover:border-primary/50 transition-all duration-300 group">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="text-xl font-bold">{name}</span>
          <Trophy className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{t("home.jackpot")}</p>
            <p className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {prize}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">{t("tickets.ticketPrice")}</p>
            <p className="text-lg font-semibold text-foreground">{ticketPrice}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
          <Clock className="w-5 h-5 text-accent" />
          <div>
            <p className="text-xs text-muted-foreground">{t("home.drawDate")}</p>
            <p className="text-sm font-semibold text-foreground">{timeLeft}</p>
          </div>
        </div>

        <Link to={`/draw/${id}`} className="block">
          <Button className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
            {t("home.buyTicket")}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
