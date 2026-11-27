<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('posts', function (Blueprint $table): void {
            $table->foreignId('category_id')->nullable()->change();
        });
        Schema::table('cms_blocks', function (Blueprint $table): void {
            $table->string('subtitle')->nullable();
            $table->text('image_url')->nullable();
            $table->string('cta_text')->nullable();
            $table->string('cta_link')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
        });
        Schema::create('adoptable_pets', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('species', 16)->default('other');
            $table->string('breed')->nullable();
            $table->string('age_label')->nullable();
            $table->string('gender')->nullable();
            $table->string('status', 16)->default('available')->index();
            $table->text('summary')->nullable();
            $table->longText('story')->nullable();
            $table->text('image_url')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('adoptable_pets');
        Schema::table('cms_blocks', function (Blueprint $table): void {
            $table->dropColumn(['subtitle', 'image_url', 'cta_text', 'cta_link', 'sort_order']);
        });
        Schema::table('posts', function (Blueprint $table): void {
            $table->foreignId('category_id')->nullable(false)->change();
        });
    }
};
