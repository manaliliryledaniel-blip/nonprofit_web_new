<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdoptablePet extends Model
{
    protected $fillable = ['name', 'species', 'breed', 'age_label', 'gender', 'status', 'summary', 'story', 'image_url', 'is_featured'];
    protected function casts(): array { return ['is_featured' => 'boolean']; }
}
