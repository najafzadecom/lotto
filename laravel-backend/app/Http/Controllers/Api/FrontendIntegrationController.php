<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Draw;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class FrontendIntegrationController extends Controller
{
    /**
     * React frontend ilə inteqrasiya üçün API
     * Bu controller React frontend-dən gələn istəkləri qarşılayır
     */

    /**
     * İstifadəçi qeydiyyatı
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Qeydiyyat xətası',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'balance' => 50, // İlkin balans
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Qeydiyyat uğurla tamamlandı!',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'balance' => $user->balance,
            ],
            'token' => $token,
        ]);
    }

    /**
     * İstifadəçi girişi
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Giriş xətası',
                'errors' => $validator->errors()
            ], 422);
        }

        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json([
                'success' => false,
                'message' => 'Email və ya şifrə yanlışdır.'
            ], 401);
        }

        $user = User::where('email', $request->email)->first();
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Uğurla daxil oldunuz!',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'balance' => $user->balance,
            ],
            'token' => $token,
        ]);
    }

    /**
     * Aktiv çəkilişləri əldə et
     */
    public function getActiveDraws()
    {
        $draws = Draw::where('is_active', true)
            ->where('is_completed', false)
            ->where('end_time', '>', now())
            ->get()
            ->map(function ($draw) {
                return [
                    'id' => $draw->id,
                    'name' => $draw->name,
                    'prize' => $draw->formattedPrize(),
                    'ticketPrice' => $draw->formattedTicketPrice(),
                    'endTime' => $draw->end_time,
                    'timeLeft' => $draw->timeLeft(),
                ];
            });

        return response()->json([
            'success' => true,
            'draws' => $draws
        ]);
    }

    /**
     * Çəkiliş detallarını əldə et
     */
    public function getDrawDetails($id)
    {
        $draw = Draw::find($id);
        
        if (!$draw || !$draw->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Çəkiliş tapılmadı.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'draw' => [
                'id' => $draw->id,
                'name' => $draw->name,
                'prize' => $draw->formattedPrize(),
                'price' => $draw->ticket_price,
                'maxNumbers' => $draw->max_numbers,
                'numbersToSelect' => $draw->numbers_to_select,
            ]
        ]);
    }

    /**
     * Bilet al
     */
    public function buyTicket(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'draw_id' => 'required|exists:draws,id',
            'selected_numbers' => 'required|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Bilet alışı xətası',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $draw = Draw::find($request->draw_id);

        if (!$draw->isOpen()) {
            return response()->json([
                'success' => false,
                'message' => 'Çəkiliş artıq bağlanıb və ya aktiv deyil.'
            ], 400);
        }

        if (count($request->selected_numbers) != $draw->numbers_to_select) {
            return response()->json([
                'success' => false,
                'message' => $draw->numbers_to_select . ' nömrə seçilməlidir.'
            ], 400);
        }

        if ($user->balance < $draw->ticket_price) {
            return response()->json([
                'success' => false,
                'message' => 'Kifayət qədər balansınız yoxdur.'
            ], 400);
        }

        $ticket = Ticket::create([
            'user_id' => $user->id,
            'draw_id' => $draw->id,
            'selected_numbers' => $request->selected_numbers,
            'is_processed' => false,
            'is_winner' => false,
        ]);

        $user->deductFunds(
            $draw->ticket_price,
            $draw->name . ' - Bilet alışı',
            $ticket->id
        );

        return response()->json([
            'success' => true,
            'message' => 'Bilet uğurla alındı!',
            'ticket' => [
                'id' => $ticket->id,
                'draw_name' => $draw->name,
                'selected_numbers' => $ticket->selected_numbers,
            ],
            'balance' => $user->balance,
        ]);
    }

    /**
     * İstifadəçinin nəticələrini əldə et
     */
    public function getUserResults(Request $request)
    {
        $user = $request->user();
        
        $results = Ticket::where('user_id', $user->id)
            ->where('is_processed', true)
            ->with('draw')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($ticket) {
                return [
                    'id' => $ticket->id,
                    'name' => $ticket->draw->name,
                    'date' => $ticket->updated_at->format('Y-m-d'),
                    'numbers' => $ticket->draw->winning_numbers,
                    'myNumbers' => $ticket->selected_numbers,
                    'matched' => $ticket->matched_numbers ?? 0,
                    'prize' => $ticket->formattedPrize(),
                    'status' => $ticket->is_winner ? 'won' : 'lost',
                ];
            });

        return response()->json([
            'success' => true,
            'results' => $results
        ]);
    }

    /**
     * İstifadəçinin cüzdan məlumatlarını əldə et
     */
    public function getWalletInfo(Request $request)
    {
        $user = $request->user();
        
        $transactions = $user->transactions()
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'type' => $transaction->type,
                    'amount' => $transaction->formattedAmount(),
                    'date' => $transaction->created_at->format('Y-m-d'),
                    'description' => $transaction->description,
                ];
            });

        return response()->json([
            'success' => true,
            'balance' => $user->balance,
            'formattedBalance' => number_format($user->balance, 2) . ' AZN',
            'transactions' => $transactions
        ]);
    }

    /**
     * Balans artır
     */
    public function depositFunds(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'amount' => 'required|numeric|min:1',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Balans artırma xətası',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $amount = $request->amount;
        
        $newBalance = $user->addFunds($amount);

        return response()->json([
            'success' => true,
            'message' => 'Balans uğurla artırıldı!',
            'balance' => $newBalance,
            'formattedBalance' => number_format($newBalance, 2) . ' AZN',
        ]);
    }
}
