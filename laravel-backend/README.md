# Lucky Flutter Dash - Laravel Backend

Bu repo Lucky Flutter Dash layihəsinin Laravel ilə yazılmış backend hissəsidir.

## Qurulma

1. Repo-nu klonlayın
2. Asılılıqları quraşdırın:
```bash
composer install
```
3. .env faylını yaradın:
```bash
cp .env.example .env
```
4. Tətbiq açarını yaradın:
```bash
php artisan key:generate
```
5. Miqrasiyaları işə salın:
```bash
php artisan migrate
```
6. Seed data-nı əlavə edin:
```bash
php artisan db:seed
```
7. Serveri işə salın:
```bash
php artisan serve
```

## API Endpoints

### Authentication
- `POST /api/register` - İstifadəçi qeydiyyatı
  - Body: `name`, `email`, `password`, `password_confirmation`
- `POST /api/login` - İstifadəçi girişi
  - Body: `email`, `password`
- `GET /api/user` - Cari istifadəçi məlumatı
- `POST /api/logout` - Çıxış

### Çəkilişlər
- `GET /api/draws` - Bütün aktiv çəkilişləri əldə edin
- `GET /api/draws/{id}` - Çəkiliş detallarını əldə edin

### Biletlər
- `POST /api/tickets` - Bilet alın
  - Body: `draw_id`, `selected_numbers`
- `GET /api/tickets` - İstifadəçinin biletlərini əldə edin
- `GET /api/tickets/{id}` - Bilet detallarını əldə edin

### Nəticələr
- `GET /api/results` - İstifadəçinin çəkiliş nəticələrini əldə edin
- `GET /api/results/public` - Ümumi çəkiliş nəticələrini əldə edin
- `GET /api/results/draw/{id}` - Çəkiliş nəticəsini statistika ilə əldə edin
- `GET /api/results/ticket/{id}` - Bilet nəticəsini əldə edin

### Cüzdan
- `GET /api/wallet` - Cüzdan balansını əldə edin
- `POST /api/wallet/deposit` - Balans artırın
  - Body: `amount`
- `GET /api/transactions` - Əməliyyat tarixçəsini əldə edin
- `GET /api/wallet/statistics` - Cüzdan statistikasını əldə edin

### Admin
- `POST /api/admin/draws` - Yeni çəkiliş yaradın
- `PUT /api/admin/draws/{id}` - Çəkilişi yeniləyin
- `POST /api/admin/draws/{id}/complete` - Çəkilişi tamamlayın və qalibiyyətli nömrələri yaradın

## Frontend İnteqrasiyası üçün API

React frontend ilə inteqrasiya üçün sadələşdirilmiş API endpoints:

### Authentication
- `POST /api/v1/register` - İstifadəçi qeydiyyatı
  - Body: `name`, `email`, `password`
- `POST /api/v1/login` - İstifadəçi girişi
  - Body: `email`, `password`

### Çəkilişlər
- `GET /api/v1/draws` - Aktiv çəkilişləri əldə edin
- `GET /api/v1/draws/{id}` - Çəkiliş detallarını əldə edin

### Biletlər
- `POST /api/v1/tickets` - Bilet alın (auth lazımdır)
  - Body: `draw_id`, `selected_numbers`

### Nəticələr
- `GET /api/v1/results` - İstifadəçinin nəticələrini əldə edin (auth lazımdır)

### Cüzdan
- `GET /api/v1/wallet` - Cüzdan məlumatlarını əldə edin (auth lazımdır)
- `POST /api/v1/wallet/deposit` - Balans artırın (auth lazımdır)
  - Body: `amount`

## Test İstifadəçisi

Seed data ilə yaradılan test istifadəçisi:
- Email: `test@example.com`
- Şifrə: `password`
- Balans: 100 AZN