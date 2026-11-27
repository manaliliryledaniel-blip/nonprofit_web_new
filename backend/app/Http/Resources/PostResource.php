<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'author_name' => $this->author_name,
            'author_role' => $this->author_role,
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'content' => $this->content,
            'featured_image_url' => $this->featured_image_url,
            'read_time_minutes' => $this->read_time_minutes,
            'is_featured' => $this->is_featured,
            'status' => $this->status,
            'published_at' => $this->published_at,
            'category' => CategoryResource::make($this->whenLoaded('category')),
            'tags' => $this->whenLoaded('tags', fn () => $this->tags->map(fn ($tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
                'slug' => $tag->slug,
            ])->values()),
            'related_posts' => $this->when(
                $this->relationLoaded('relatedPosts'),
                fn () => $this->relatedPosts->map(fn ($post) => [
                    'id' => $post->id,
                    'category_id' => $post->category_id,
                    'author_name' => $post->author_name,
                    'author_role' => $post->author_role,
                    'title' => $post->title,
                    'slug' => $post->slug,
                    'excerpt' => $post->excerpt,
                    'content' => $post->excerpt,
                    'featured_image_url' => $post->featured_image_url,
                    'read_time_minutes' => $post->read_time_minutes,
                    'is_featured' => $post->is_featured,
                    'status' => $post->status,
                    'published_at' => $post->published_at,
                    'category' => $post->category ? ['id' => $post->category->id, 'name' => $post->category->name, 'slug' => $post->category->slug] : null,
                    'tags' => [],
                ])->values(),
            ),
        ];
    }
}
