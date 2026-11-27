<?php

namespace App\Http\Controllers\Api\V1\Cms;

use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PostsController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'q' => ['sometimes', 'nullable', 'string', 'max:200'],
            'category' => ['sometimes', 'nullable', 'string', 'max:120'],
            'tag' => ['sometimes', 'nullable', 'string', 'max:120'],
            'featured' => ['sometimes', 'nullable', Rule::in(['true', 'false', '1', '0', 1, 0, true, false])],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);

        $posts = Post::published()
            ->with(['category', 'tags'])
            ->when($validated['q'] ?? null, fn ($query, $term) => $query->where(
                fn ($search) => $search->where('title', 'like', "%{$term}%")
                    ->orWhere('excerpt', 'like', "%{$term}%")
                    ->orWhere('content', 'like', "%{$term}%"),
            ))
            ->when($validated['category'] ?? null, fn ($query, $slug) => $query->whereHas('category', fn ($category) => $category->where('slug', $slug)))
            ->when($validated['tag'] ?? null, fn ($query, $slug) => $query->whereHas('tags', fn ($tag) => $tag->where('slug', $slug)))
            ->when(filter_var($validated['featured'] ?? false, FILTER_VALIDATE_BOOLEAN), fn ($query) => $query->where('is_featured', true))
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at')
            ->paginate($validated['per_page'] ?? 9);

        return PostResource::collection($posts);
    }

    public function show(string $slug): PostResource
    {
        $post = Post::published()->with(['category', 'tags'])->where('slug', $slug)->firstOrFail();
        $post->setRelation('relatedPosts', Post::published()
            ->with(['category', 'tags'])
            ->where('category_id', $post->category_id)
            ->where('id', '!=', $post->id)
            ->latest('published_at')
            ->limit(3)
            ->get());

        return new PostResource($post);
    }

    public function adminIndex()
    {
        return PostResource::collection(Post::with(['category', 'tags'])->latest()->paginate(25));
    }

    public function store(Request $request): PostResource
    {
        $validated = $this->validatePost($request);
        $tagNames = $validated['tag_names'] ?? [];
        unset($validated['tag_names']);

        if ($validated['status'] === 'published' && empty($validated['published_at'])) {
            $validated['published_at'] = now();
        }

        $post = Post::create($validated);
        $this->syncTags($post, $tagNames);

        return new PostResource($post->load(['category', 'tags']));
    }

    public function update(Request $request, Post $post): PostResource
    {
        $validated = $this->validatePost($request, $post);
        $tagNames = $validated['tag_names'] ?? null;
        unset($validated['tag_names']);

        if (($validated['status'] ?? $post->status) === 'published' && array_key_exists('status', $validated) && empty($validated['published_at'] ?? $post->published_at)) {
            $validated['published_at'] = now();
        }

        $post->update($validated);
        if ($tagNames !== null) {
            $this->syncTags($post, $tagNames);
        }

        return new PostResource($post->load(['category', 'tags']));
    }

    public function destroy(Post $post): JsonResponse
    {
        $post->delete();

        return response()->json(['message' => 'Story deleted.']);
    }

    private function validatePost(Request $request, ?Post $post = null): array
    {
        $required = $post ? 'sometimes' : 'required';

        return $request->validate([
            'category_id' => [$required, 'nullable', 'integer', 'exists:categories,id'],
            'author_name' => [$required, 'string', 'max:120'],
            'author_role' => [$required, 'string', 'max:120'],
            'title' => [$required, 'string', 'max:255'],
            'slug' => [$required, 'string', 'max:255', 'alpha_dash', Rule::unique('posts', 'slug')->ignore($post?->id)],
            'excerpt' => [$required, 'string', 'max:1000'],
            'content' => [$required, 'string', 'min:20'],
            'featured_image_url' => ['sometimes', 'nullable', 'url', 'max:2048'],
            'read_time_minutes' => ['sometimes', 'integer', 'min:1', 'max:120'],
            'is_featured' => ['sometimes', 'boolean'],
            'status' => [$required, Rule::in(['draft', 'published'])],
            'published_at' => ['sometimes', 'nullable', 'date'],
            'tag_names' => ['sometimes', 'array', 'max:20'],
            'tag_names.*' => ['string', 'max:80'],
        ]);
    }

    private function syncTags(Post $post, array $names): void
    {
        $tagIds = collect($names)->map(function (string $name): int {
            $slug = Str::slug($name);
            return Tag::firstOrCreate(['slug' => $slug], ['name' => $name])->id;
        })->all();

        $post->tags()->sync($tagIds);
    }
}
