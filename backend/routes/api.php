<?php

use App\Http\Controllers\Api\V1\Cms\CategoriesController;
use App\Http\Controllers\Api\V1\Cms\CmsBlocksController;
use App\Http\Controllers\Api\V1\Cms\PostsController;
use App\Http\Controllers\Api\V1\Cms\TagsController;
use App\Http\Controllers\Api\V1\Cms\PetsController;
use App\Http\Controllers\Api\V1\Cms\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('cms')->group(function (): void {
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/posts', [PostsController::class, 'index']);
    Route::get('/posts/{slug}', [PostsController::class, 'show'])->where('slug', '[A-Za-z0-9_-]+');
    Route::get('/categories', [CategoriesController::class, 'index']);
    Route::get('/tags', [TagsController::class, 'index']);
    Route::get('/blocks', [CmsBlocksController::class, 'index']);
    Route::get('/pets', [PetsController::class, 'index']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/admin/posts', [PostsController::class, 'adminIndex']);
        Route::get('/admin/categories', [CategoriesController::class, 'adminIndex']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/posts', [PostsController::class, 'store']);
        Route::put('/posts/{post}', [PostsController::class, 'update']);
        Route::patch('/posts/{post}', [PostsController::class, 'update']);
        Route::delete('/posts/{post}', [PostsController::class, 'destroy']);

        Route::post('/categories', [CategoriesController::class, 'store']);
        Route::put('/categories/{category}', [CategoriesController::class, 'update']);
        Route::patch('/categories/{category}', [CategoriesController::class, 'update']);
        Route::delete('/categories/{category}', [CategoriesController::class, 'destroy']);

        Route::get('/admin/blocks', [CmsBlocksController::class, 'adminIndex']);
        Route::post('/blocks', [CmsBlocksController::class, 'store']);
        Route::put('/blocks/{block}', [CmsBlocksController::class, 'update']);
        Route::patch('/blocks/{block}', [CmsBlocksController::class, 'update']);
        Route::delete('/blocks/{block}', [CmsBlocksController::class, 'destroy']);
        Route::get('/admin/pets', [PetsController::class, 'adminIndex']);
        Route::post('/admin/pets', [PetsController::class, 'store']);
        Route::put('/admin/pets/{pet}', [PetsController::class, 'update']);
        Route::delete('/admin/pets/{pet}', [PetsController::class, 'destroy']);
    });
});

// Backwards-compatible routes for the earlier frontend build.
Route::prefix('v1/cms')->group(function (): void {
    Route::get('/posts', [PostsController::class, 'index']);
    Route::get('/posts/{slug}', [PostsController::class, 'show'])->where('slug', '[A-Za-z0-9_-]+');
    Route::get('/categories', [CategoriesController::class, 'index']);
    Route::get('/tags', [TagsController::class, 'index']);
    Route::get('/blocks', [CmsBlocksController::class, 'index']);
});
