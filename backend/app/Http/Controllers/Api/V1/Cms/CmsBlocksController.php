<?php

namespace App\Http\Controllers\Api\V1\Cms;

use App\Http\Controllers\Controller;
use App\Http\Resources\CmsBlockResource;
use App\Models\CmsBlock;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CmsBlocksController extends Controller
{
    public function index(Request $request)
    {
        $request->validate(['section' => ['sometimes', 'nullable', 'string', 'max:120']]);

        return CmsBlockResource::collection(CmsBlock::query()
            ->where('is_active', true)
            ->when($request->query('section'), fn ($query, $section) => $query->where('section', $section))
            ->orderBy('section')
            ->orderBy('sort_order')->orderBy('id')
            ->get());
    }

    public function adminIndex()
    {
        return CmsBlockResource::collection(CmsBlock::query()->orderBy('section')->orderBy('sort_order')->orderBy('id')->get());
    }

    public function store(Request $request): CmsBlockResource
    {
        $validated = $this->validateBlock($request);

        return new CmsBlockResource(CmsBlock::create($validated));
    }

    public function update(Request $request, CmsBlock $block): CmsBlockResource
    {
        $validated = $this->validateBlock($request, $block);
        $block->update($validated);

        return new CmsBlockResource($block);
    }

    public function destroy(CmsBlock $block): JsonResponse
    {
        $block->delete();

        return response()->json(['message' => 'Page block deleted.']);
    }

    private function validateBlock(Request $request, ?CmsBlock $block = null): array
    {
        return $request->validate([
            'key' => [$block ? 'sometimes' : 'required', 'string', 'max:120', Rule::unique('cms_blocks', 'key')->ignore($block?->id)],
            'section' => [$block ? 'sometimes' : 'required', 'string', 'max:120'],
            'title' => [$block ? 'sometimes' : 'required', 'string', 'max:255'],
            'body' => [$block ? 'sometimes' : 'required', 'string', 'max:10000'],
            'subtitle' => ['sometimes', 'nullable', 'string', 'max:255'],
            'image_url' => ['sometimes', 'nullable', 'url', 'max:2048'],
            'cta_text' => ['sometimes', 'nullable', 'string', 'max:120'],
            'cta_link' => ['sometimes', 'nullable', 'string', 'max:2048'],
            'media_url' => ['sometimes', 'nullable', 'url', 'max:2048'],
            'cta_label' => ['sometimes', 'nullable', 'string', 'max:120'],
            'cta_url' => ['sometimes', 'nullable', 'string', 'max:2048'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);
    }
}
