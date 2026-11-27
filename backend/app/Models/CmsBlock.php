<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CmsBlock extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'section',
        'title',
        'body',
        'media_url',
        'cta_label',
        'cta_url',
        'is_active',
        'subtitle', 'image_url', 'cta_text', 'cta_link', 'sort_order',
    ];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
