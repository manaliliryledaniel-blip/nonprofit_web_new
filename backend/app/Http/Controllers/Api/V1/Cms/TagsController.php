<?php

namespace App\Http\Controllers\Api\V1\Cms;

use App\Http\Controllers\Controller;
use App\Models\Tag;

class TagsController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Tag::query()->orderBy('name')->get(['id', 'name', 'slug']),
        ]);
    }
}
