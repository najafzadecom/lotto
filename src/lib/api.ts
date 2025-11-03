import { toast } from "@/components/ui/use-toast";

// API bazasının URL-i
const API_URL = "http://localhost:8000/api/v1";
// Debug məqsədilə API URL-ni konsola yazdıraq
console.log("API URL:", API_URL);

// HTTP sorğuları üçün köməkçi funksiya
export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Token əldə etmək
  const token = localStorage.getItem("token");
  
  // Sorğu başlıqlarını hazırlamaq
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    // Sorğunu göndərmək
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // JSON cavabını əldə etmək
    const data = await response.json();

    // Uğursuz cavab üçün xəta atmaq
    if (!response.ok) {
      throw new Error(data.message || "Bir xəta baş verdi");
    }

    return data;
  } catch (error) {
    // Xətanı göstərmək
    const errorMessage = error instanceof Error ? error.message : "Bir xəta baş verdi";
    toast({
      title: "Xəta",
      description: errorMessage,
      variant: "destructive",
    });
    throw error;
  }
}

// Çəkilişlər API
export const drawsApi = {
  // Bütün aktiv çəkilişləri əldə etmək
  getActiveDraws: async () => {
    const response = await fetchApi<{success: boolean, draws: any[]}>("/draws");
    // API cavabını konsola yazdıraq (debug üçün)
    console.log("API cavabı:", response);
    // API cavabı draws massivi içərisindədir
    return response.draws;
  },
  
  // Konkret çəkiliş detallarını əldə etmək
  getDrawDetails: async (id: string) => {
    const response = await fetchApi<{success: boolean, draw: any}>(`/draws/${id}`);
    return response.draw;
  },
};

// Biletlər API
export const ticketsApi = {
  // İstifadəçinin biletlərini əldə etmək
  getUserTickets: async () => {
    try {
      const response = await fetchApi<{success: boolean, tickets: any[]}>("/tickets");
      console.log("İstifadəçi biletləri:", response);
      return response.tickets || [];
    } catch (error) {
      console.error("Biletlər əldə edilərkən xəta:", error);
      throw error;
    }
  },
  
  // Bilet almaq
  buyTicket: async (data: { draw_id: number; numbers: number[] }) => {
    try {
      // ID-nin tipini və dəyərini yoxlayaq
      console.log("API-yə göndərilən draw_id:", data.draw_id, "Tip:", typeof data.draw_id);
      
      // API-yə göndərilən məlumatları uyğunlaşdıraq
      const requestData = {
        draw_id: data.draw_id,
        selected_numbers: data.numbers
      };
      
      console.log("Bilet alış məlumatları:", JSON.stringify(requestData));
      
      // Xəta ayıqlama üçün tam sorğu URL-ni göstərək
      console.log("Bilet alış sorğusu:", `${API_URL}/tickets`);
      
      // Authorization header-inin olub-olmadığını yoxlayaq
      const token = localStorage.getItem("token");
      console.log("Token mövcuddur:", !!token);
      
      // Xüsusi sorğu göndərək
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };
      
      console.log("Sorğu başlıqları:", headers);
      
      // Birbaşa fetch istifadə edək
      const response = await fetch(`${API_URL}/tickets`, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(requestData),
      });
      
      // Xəta halında cavabı oxuyaq
      const responseText = await response.text();
      
      try {
        // JSON formatına çevirməyə çalışaq
        const responseData = JSON.parse(responseText);
        console.log("Bilet alış cavabı:", responseData);
        
        if (!response.ok) {
          throw new Error(responseData.message || "Bilet alışı zamanı xəta baş verdi");
        }
        
        return responseData;
      } catch (jsonError) {
        console.error("JSON parse xətası:", jsonError);
        console.log("Xam cavab:", responseText);
        throw new Error("Cavab JSON formatında deyil");
      }
    } catch (error) {
      console.error("Bilet alış xətası:", error);
      throw error;
    }
  },
};

// Nəticələr API
export const resultsApi = {
  // İstifadəçinin nəticələrini əldə etmək
  getUserResults: async () => {
    const response = await fetchApi<{success: boolean, results: any[]}>("/results");
    console.log("Nəticələr API cavabı:", response);
    return response.results;
  },
};

// Pul kisəsi API
export const walletApi = {
  // Pul kisəsi məlumatlarını əldə etmək
  getWalletInfo: async () => {
    const response = await fetchApi<{success: boolean, balance: number, transactions: any[]}>("/wallet");
    console.log("Cüzdan API cavabı:", response);
    return {
      balance: response.balance,
      transactions: response.transactions || []
    };
  },
  
  // Pul əlavə etmək
  depositFunds: async (data: { amount: number }) => {
    const response = await fetchApi<{success: boolean, balance: number}>("/wallet/deposit", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response;
  },
};
