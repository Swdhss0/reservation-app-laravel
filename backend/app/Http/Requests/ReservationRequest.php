<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class ReservationRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'resource_id' => ['required', Rule::exists('resources', 'id')->where('is_active', true)],
            'title' => ['required', 'string', 'max:100'],
            'starts_at' => ['required', 'date', 'after:now'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
        ];
    }

    public function messages(): array
    {
        return [
            'starts_at.after' => '開始日時は現在より後にしてください。',
            'ends_at.after' => '終了日時は開始日時より後にしてください。',
        ];
    }

    public function payload(): array
    {
        return [
            ...$this->validated(),
            'starts_at' => Carbon::parse($this->validated('starts_at'))->utc(),
            'ends_at' => Carbon::parse($this->validated('ends_at'))->utc(),
        ];
    }
}
