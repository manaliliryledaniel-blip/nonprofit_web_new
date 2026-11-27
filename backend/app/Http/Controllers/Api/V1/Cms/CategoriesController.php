<?php

namespace App\Http\Controllers\Api\V1\Cms;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CategoriesController extends Controller
{
    public function adminIndex() { return CategoryResource::collection(Category::query()->withCount('posts')->orderBy('name')->get()); }
    public function index()
    {
        return CategoryResource::collection(Category::query()->orderBy('name')->get());
    }

    public function store(Request $request): CategoryResource
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['sometimes', 'nullable', 'string', 'max:140', 'alpha_dash', 'unique:categories,slug'],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ]);
        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['name']);

        return new CategoryResource(Category::create($validated));
    }

    public function update(Request $request, Category $category): CategoryResource
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'slug' => ['sometimes', 'required', 'string', 'max:140', 'alpha_dash', Rule::unique('categories', 'slug')->ignore($category->id)],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ]);
        if (isset($validated['name']) && !isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }
        $category->update($validated);

        return new CategoryResource($category);
    }

    public function destroy(Category $category): JsonResponse
    {
        if ($category->posts()->exists()) {
            return response()->json(['message' => 'Move or delete this category’s stories before deleting the category.'], 409);
        }
        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }
}
