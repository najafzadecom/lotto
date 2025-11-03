import { fetchApi } from "./api";
import { toast } from "@/components/ui/use-toast";

// İstifadəçi tipi
export interface User {
  id: number;
  name: string;
  email: string;
  balance?: number;
}

// Qeydiyyat məlumatları tipi
export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

// Giriş məlumatları tipi
export interface LoginData {
  email: string;
  password: string;
}

// Autentifikasiya xidməti
export const authService = {
  // İstifadəçi qeydiyyatı
  register: async (data: RegisterData): Promise<boolean> => {
    try {
      const response = await fetchApi<{ token: string; user: User }>("/register", {
        method: "POST",
        body: JSON.stringify(data),
      });
      
      // Token və istifadəçi məlumatlarını saxlamaq
      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));
      
      toast({
        title: "Uğurlu qeydiyyat",
        description: "Hesabınız uğurla yaradıldı",
      });
      
      return true;
    } catch (error) {
      return false;
    }
  },
  
  // İstifadəçi girişi
  login: async (data: LoginData): Promise<boolean> => {
    try {
      const response = await fetchApi<{ token: string; user: User }>("/login", {
        method: "POST",
        body: JSON.stringify(data),
      });
      
      // Token və istifadəçi məlumatlarını saxlamaq
      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));
      
      toast({
        title: "Uğurlu giriş",
        description: "Hesabınıza uğurla daxil oldunuz",
      });
      
      return true;
    } catch (error) {
      return false;
    }
  },
  
  // Çıxış
  logout: (): void => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    
    toast({
      title: "Çıxış edildi",
      description: "Hesabınızdan uğurla çıxış edildi",
    });
  },
  
  // Cari istifadəçini əldə etmək
  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr) as User;
    } catch {
      return null;
    }
  },
  
  // İstifadəçinin giriş etdiyini yoxlamaq
  isLoggedIn: (): boolean => {
    return !!localStorage.getItem("token");
  },
  
  // İstifadəçi məlumatlarını yeniləmək
  refreshUserData: async (): Promise<User | null> => {
    if (!authService.isLoggedIn()) return null;
    
    try {
      const user = await fetchApi<User>("/user", {
        method: "GET",
      });
      
      localStorage.setItem("user", JSON.stringify(user));
      return user;
    } catch {
      return null;
    }
  },
};
