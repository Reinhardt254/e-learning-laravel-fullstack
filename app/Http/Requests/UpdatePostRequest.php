<?php

namespace App\Http\Requests;

class UpdatePostRequest extends StorePostRequest
{
    public function rules(): array
    {
        $postId = $this->route('post')?->id ?? null;

        return $this->baseRules($postId);
    }
}


