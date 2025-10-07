import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Shuffle } from "lucide-react";

interface NumberPickerProps {
  maxNumbers: number;
  selectedNumbers: number[];
  onNumberSelect: (numbers: number[]) => void;
  selectCount?: number;
}

export default function NumberPicker({ 
  maxNumbers, 
  selectedNumbers, 
  onNumberSelect,
  selectCount = 6 
}: NumberPickerProps) {
  const handleNumberClick = (num: number) => {
    if (selectedNumbers.includes(num)) {
      onNumberSelect(selectedNumbers.filter(n => n !== num));
    } else if (selectedNumbers.length < selectCount) {
      onNumberSelect([...selectedNumbers, num].sort((a, b) => a - b));
    }
  };

  const handleAutoSelect = () => {
    const numbers: number[] = [];
    while (numbers.length < selectCount) {
      const random = Math.floor(Math.random() * maxNumbers) + 1;
      if (!numbers.includes(random)) {
        numbers.push(random);
      }
    }
    onNumberSelect(numbers.sort((a, b) => a - b));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Seçildi: {selectedNumbers.length} / {selectCount}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAutoSelect}
          className="gap-2"
        >
          <Shuffle className="w-4 h-4" />
          Avtomatik seç
        </Button>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2">
        {Array.from({ length: maxNumbers }, (_, i) => i + 1).map((num) => {
          const isSelected = selectedNumbers.includes(num);
          return (
            <button
              key={num}
              onClick={() => handleNumberClick(num)}
              className={cn(
                "aspect-square rounded-lg font-bold text-sm transition-all duration-300",
                "border-2 hover:scale-110",
                isSelected
                  ? "bg-gradient-to-br from-primary to-accent text-primary-foreground border-primary shadow-lg scale-105"
                  : "bg-secondary/50 text-foreground border-border hover:border-primary/50"
              )}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}
