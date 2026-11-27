<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<\App\Models\Post> */
class PostFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->sentence(6);

        return [
            'category_id' => Category::factory(),
            'author_name' => fake()->name(),
            'author_role' => 'Rescue volunteer',
            'title' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(100, 9999),
            'excerpt' => 'A field update from our rescue team about care, connection, and a fresh start.',
            'content' => fake()->paragraphs(4, true),
            'featured_image_url' => 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=85',
            'read_time_minutes' => 3,
            'is_featured' => false,
            'status' => 'published',
            'published_at' => now(),
        ];
    }
}
