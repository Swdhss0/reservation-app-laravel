<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReservationRequest;
use App\Models\Reservation;
use Closure;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class ReservationController
{
    public function index(Request $request)
    {
        $query = Reservation::with('user', 'resource')->orderBy('starts_at');

        if ($request->boolean('mine')) {
            return $query->where('user_id', $request->user()->id)->where('ends_at', '>=', now())->get();
        }

        $range = $request->validate(['from' => ['required', 'date'], 'to' => ['required', 'date', 'after:from']]);

        return $query
            ->where('starts_at', '<', Carbon::parse($range['to'])->utc())
            ->where('ends_at', '>', Carbon::parse($range['from'])->utc())
            ->get();
    }

    public function store(ReservationRequest $request)
    {
        $reservation = $this->guardOverlap(fn () => Reservation::create([
            ...$request->payload(),
            'user_id' => $request->user()->id,
        ]));

        return response()->json($reservation, 201);
    }

    public function update(ReservationRequest $request, Reservation $reservation)
    {
        Gate::authorize('manage', $reservation);
        $this->guardOverlap(fn () => $reservation->update($request->payload()));

        return $reservation;
    }

    public function destroy(Reservation $reservation)
    {
        Gate::authorize('manage', $reservation);
        $reservation->delete();

        return response()->noContent();
    }

    private function guardOverlap(Closure $save): mixed
    {
        try {
            return $save();
        } catch (QueryException $e) {
            if ($e->getCode() === '23P01') {
                throw ValidationException::withMessages(['starts_at' => 'その時間帯はすでに予約されています。']);
            }

            throw $e;
        }
    }
}
