<?php

namespace App\Http\Controllers;

use App\Models\Resource;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ResourceController
{
    public function index()
    {
        return Resource::orderBy('type', 'desc')->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        return response()->json(Resource::create($this->validated($request)), 201);
    }

    public function update(Request $request, Resource $resource)
    {
        $resource->update($this->validated($request, $resource));

        return $resource;
    }

    private function validated(Request $request, ?Resource $resource = null): array
    {
        abort_unless($request->user()->is_admin, 403);

        return $request->validate([
            'name' => ['required', 'string', 'max:50', Rule::unique('resources')->ignore($resource)],
            'type' => ['required', Rule::in(['room', 'equipment'])],
            'is_active' => ['sometimes', 'boolean'],
        ]);
    }
}
