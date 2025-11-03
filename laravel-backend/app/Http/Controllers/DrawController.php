<?php

namespace App\Http\Controllers;

use App\Models\Draw;
use Illuminate\Http\Request;

class DrawController extends Controller
{
    /**
     * Display a listing of active draws.
     */
    public function index()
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
            'draws' => $draws
        ]);
    }

    /**
     * Display the specified draw.
     */
    public function show(Draw $draw)
    {
        if (!$draw->is_active) {
            return response()->json([
                'message' => 'Çəkiliş aktiv deyil.'
            ], 404);
        }

        return response()->json([
            'draw' => [
                'id' => $draw->id,
                'name' => $draw->name,
                'prize' => $draw->formattedPrize(),
                'ticketPrice' => $draw->ticket_price,
                'endTime' => $draw->end_time,
                'timeLeft' => $draw->timeLeft(),
                'maxNumbers' => $draw->max_numbers,
                'numbersToSelect' => $draw->numbers_to_select,
                'isCompleted' => $draw->is_completed,
                'winningNumbers' => $draw->winning_numbers,
            ]
        ]);
    }

    /**
     * Admin method to create a new draw.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'prize' => 'required|numeric|min:0',
            'ticket_price' => 'required|numeric|min:0',
            'end_time' => 'required|date|after:now',
            'max_numbers' => 'required|integer|min:10',
            'numbers_to_select' => 'required|integer|min:1|max:10',
        ]);

        $draw = Draw::create([
            'name' => $request->name,
            'prize' => $request->prize,
            'ticket_price' => $request->ticket_price,
            'end_time' => $request->end_time,
            'max_numbers' => $request->max_numbers,
            'numbers_to_select' => $request->numbers_to_select,
            'is_active' => true,
            'is_completed' => false,
        ]);

        return response()->json([
            'message' => 'Çəkiliş uğurla yaradıldı!',
            'draw' => $draw
        ], 201);
    }

    /**
     * Admin method to update a draw.
     */
    public function update(Request $request, Draw $draw)
    {
        $request->validate([
            'name' => 'sometimes|string|max:255',
            'prize' => 'sometimes|numeric|min:0',
            'ticket_price' => 'sometimes|numeric|min:0',
            'end_time' => 'sometimes|date|after:now',
            'is_active' => 'sometimes|boolean',
        ]);

        $draw->update($request->all());

        return response()->json([
            'message' => 'Çəkiliş uğurla yeniləndi!',
            'draw' => $draw
        ]);
    }

    /**
     * Admin method to complete a draw and generate winning numbers.
     */
    public function complete(Draw $draw)
    {
        if ($draw->is_completed) {
            return response()->json([
                'message' => 'Çəkiliş artıq tamamlanıb.',
                'winning_numbers' => $draw->winning_numbers
            ]);
        }

        $winningNumbers = $draw->generateWinningNumbers();

        if (!$winningNumbers) {
            return response()->json([
                'message' => 'Çəkiliş hələ tamamlana bilməz.'
            ], 400);
        }

        return response()->json([
            'message' => 'Çəkiliş uğurla tamamlandı!',
            'winning_numbers' => $winningNumbers
        ]);
    }
}
