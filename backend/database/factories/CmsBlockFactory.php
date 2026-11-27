<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<\App\Models\CmsBlock> */
class CmsBlockFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->sentence(4);
        $key = Str::slug($title);

        return [
            'key' => $key.'-'.fake()->unique()->numberBetween(100, 9999),
            'section' => 'about',
            'title' => $title,
            'body' => 'A practical update from the Good Paws Rescue community.',
            'media_url' => null,
            'cta_label' => null,
            'cta_url' => null,
            'is_active' => true,
        ];
    }
}
