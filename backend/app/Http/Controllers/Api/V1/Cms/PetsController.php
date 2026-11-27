<?php

namespace App\Http\Controllers\Api\V1\Cms;

use App\Http\Controllers\Controller;
use App\Models\AdoptablePet;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PetsController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate(['species' => ['sometimes', Rule::in(['dog', 'cat', 'other'])], 'status' => ['sometimes', Rule::in(['available', 'pending', 'adopted'])], 'featured' => ['sometimes', 'boolean']]);
        return AdoptablePet::query()->when(!$request->has('status'), fn ($q) => $q->where('status', 'available'))
            ->when($filters['species'] ?? null, fn ($q, $v) => $q->where('species', $v))
            ->when($filters['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->when($request->boolean('featured'), fn ($q) => $q->where('is_featured', true))
            ->orderByDesc('is_featured')->orderBy('name')->paginate(12);
    }
    public function adminIndex() { return AdoptablePet::orderBy('name')->paginate(100); }
    public function store(Request $request) { return AdoptablePet::create($this->validated($request)); }
    public function update(Request $request, AdoptablePet $pet) { $pet->update($this->validated($request, true)); return $pet->refresh(); }
    public function destroy(AdoptablePet $pet) { $pet->delete(); return response()->json(['message' => 'Pet deleted.']); }
    private function validated(Request $request, bool $partial = false): array
    {
        $required = $partial ? 'sometimes' : 'required';
        return $request->validate(['name' => [$required, 'string', 'max:120'], 'species' => [$required, Rule::in(['dog', 'cat', 'other'])], 'breed' => ['nullable', 'string', 'max:120'], 'age_label' => ['nullable', 'string', 'max:80'], 'gender' => ['nullable', 'string', 'max:40'], 'status' => [$required, Rule::in(['available', 'pending', 'adopted'])], 'summary' => ['nullable', 'string', 'max:1000'], 'story' => ['nullable', 'string'], 'image_url' => ['nullable', 'url', 'max:2048'], 'is_featured' => ['sometimes', 'boolean']]);
    }
}
