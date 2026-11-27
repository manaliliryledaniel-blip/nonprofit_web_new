<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CmsBlockResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'key' => $this->key,
            'section' => $this->section,
            'title' => $this->title,
            'body' => $this->body,
            'subtitle' => $this->subtitle,
            'image_url' => $this->image_url ?: $this->media_url,
            'media_url' => $this->media_url ?: $this->image_url,
            'cta_text' => $this->cta_text ?: $this->cta_label,
            'cta_label' => $this->cta_label ?: $this->cta_text,
            'cta_link' => $this->cta_link ?: $this->cta_url,
            'cta_url' => $this->cta_url ?: $this->cta_link,
            'is_active' => $this->is_active,
            'sort_order' => $this->sort_order,
        ];
    }
}
