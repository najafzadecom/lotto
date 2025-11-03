<?php

namespace App\Http\Controllers;

use App\Models\Draw;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TicketController extends Controller
{
    /**
     * Display a listing of the user's tickets.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        
        $tickets = $user->tickets()
            ->with('draw')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($ticket) {
                return [
                    'id' => $ticket->id,
                    'draw' => [
                        'id' => $ticket->draw->id,
                        'name' => $ticket->draw->name,
                    ],
                    'selectedNumbers' => $ticket->selected_numbers,
                    'purchaseDate' => $ticket->created_at->format('Y-m-d'),
                    'isProcessed' => $ticket->is_processed,
                    'isWinner' => $ticket->is_winner,
                    'matchedNumbers' => $ticket->matched_numbers ?? 0,
                    'prize' => $ticket->formattedPrize(),
                ];
            });

        return response()->json([
            'tickets' => $tickets
        ]);
    }

    /**
     * Store a newly created ticket.
     */
    public function store(Request $request)
    {
        $request->validate([
            'draw_id' => 'required|exists:draws,id',
            'selected_numbers' => 'required|array',
        ]);

        $user = $request->user();
        $draw = Draw::findOrFail($request->draw_id);

        // Validate the draw is still open
        if (!$draw->isOpen()) {
            return response()->json([
                'message' => 'Çəkiliş artıq bağlanıb və ya aktiv deyil.'
            ], 400);
        }

        // Validate the selected numbers
        if (count($request->selected_numbers) != $draw->numbers_to_select) {
            return response()->json([
                'message' => $draw->numbers_to_select . ' nömrə seçilməlidir.'
            ], 400);
        }

        foreach ($request->selected_numbers as $number) {
            if (!is_numeric($number) || $number < 1 || $number > $draw->max_numbers) {
                return response()->json([
                    'message' => 'Seçilən nömrələr 1-dən ' . $draw->max_numbers . '-ə qədər olmalıdır.'
                ], 400);
            }
        }

        // Check if user has enough balance
        if ($user->balance < $draw->ticket_price) {
            return response()->json([
                'message' => 'Kifayət qədər balansınız yoxdur.'
            ], 400);
        }

        // Process the ticket purchase in a transaction
        try {
            DB::beginTransaction();

            // Create the ticket
            $ticket = Ticket::create([
                'user_id' => $user->id,
                'draw_id' => $draw->id,
                'selected_numbers' => $request->selected_numbers,
                'is_processed' => false,
                'is_winner' => false,
            ]);

            // Deduct from user's balance
            $user->deductFunds(
                $draw->ticket_price,
                $draw->name . ' - Bilet alışı',
                $ticket->id
            );

            DB::commit();

            return response()->json([
                'message' => 'Bilet uğurla alındı!',
                'ticket' => [
                    'id' => $ticket->id,
                    'draw' => [
                        'id' => $draw->id,
                        'name' => $draw->name,
                    ],
                    'selectedNumbers' => $ticket->selected_numbers,
                    'purchaseDate' => $ticket->created_at->format('Y-m-d'),
                ]
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'message' => 'Bilet alışı zamanı xəta baş verdi.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified ticket.
     */
    public function show(Request $request, Ticket $ticket)
    {
        // Check if the ticket belongs to the authenticated user
        if ($ticket->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Bu biletə giriş icazəniz yoxdur.'
            ], 403);
        }

        $ticket->load('draw');

        return response()->json([
            'ticket' => [
                'id' => $ticket->id,
                'draw' => [
                    'id' => $ticket->draw->id,
                    'name' => $ticket->draw->name,
                    'winningNumbers' => $ticket->draw->winning_numbers,
                    'isCompleted' => $ticket->draw->is_completed,
                ],
                'selectedNumbers' => $ticket->selected_numbers,
                'purchaseDate' => $ticket->created_at->format('Y-m-d'),
                'isProcessed' => $ticket->is_processed,
                'isWinner' => $ticket->is_winner,
                'matchedNumbers' => $ticket->matched_numbers ?? 0,
                'prize' => $ticket->formattedPrize(),
            ]
        ]);
    }
}
