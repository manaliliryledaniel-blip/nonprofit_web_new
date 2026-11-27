<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('cms:health', function (): void {
    $this->comment('Good Paws CMS API is ready.');
})->purpose('Check the CMS API command registration');
