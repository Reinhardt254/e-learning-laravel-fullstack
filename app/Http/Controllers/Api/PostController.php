<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PostController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Post::with(['tags', 'author'])
            ->when($request->string('search'), function ($q, $search) {
                $q->where(function ($inner) use ($search) {
                    $inner->where('title', 'like', "%{$search}%")
                        ->orWhere('body', 'like', "%{$search}%");
                });
            })
            ->when($request->string('status'), fn ($q, $status) => $q->where('status', $status))
            ->when($request->integer('tag'), fn ($q, $tagId) => $q->whereHas('tags', fn ($t) => $t->where('tags.id', $tagId)))
            ->latest('published_at')
            ->latest();

        $posts = $query->paginate(10)->withQueryString();

        return response()->json([
            'data' => $posts->through(fn (Post $post) => $this->transformPost($post)),
            'meta' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'per_page' => $posts->perPage(),
                'total' => $posts->total(),
            ],
        ]);
    }

    public function show(Post $post): JsonResponse
    {
        $post->load(['tags', 'author']);

        return response()->json($this->transformPost($post));
    }

    public function store(StorePostRequest $request): JsonResponse
    {
        $data = $request->validated();

        $post = new Post();
        $this->fillPost($post, $data);
        // Fallback to current user or a default user id 1 for API calls without auth
        $post->author_id = Auth::id() ?? ($data['author_id'] ?? 1);
        $post->save();
        $post->tags()->sync($data['tags'] ?? []);

        return response()->json($this->transformPost($post->load(['tags', 'author'])), 201);
    }

    public function update(UpdatePostRequest $request, Post $post): JsonResponse
    {
        $data = $request->validated();

        $this->fillPost($post, $data);
        $post->save();
        $post->tags()->sync($data['tags'] ?? []);

        return response()->json($this->transformPost($post->load(['tags', 'author'])));
    }

    public function destroy(Post $post): JsonResponse
    {
        $post->delete();

        return response()->json(null, 204);
    }

    protected function fillPost(Post $post, array $data): void
    {
        $post->fill([
            'title' => $data['title'],
            'slug' => $data['slug'] ?: Str::slug($data['title']),
            'excerpt' => $data['excerpt'] ?? null,
            'body' => $data['body'],
            'status' => $data['status'],
            'published_at' => $data['published_at'] ?? null,
        ]);

        if ($post->status === 'published' && $post->published_at === null) {
            $post->published_at = now();
        }

        if (isset($data['cover'])) {
            $path = $data['cover']->store('covers', 'public');
            $post->cover_image_path = $path;
        }
    }

    protected function transformPost(Post $post): array
    {
        return [
            'id' => $post->id,
            'title' => $post->title,
            'slug' => $post->slug,
            'excerpt' => $post->excerpt,
            'body' => $post->body,
            'status' => $post->status,
            'published_at' => $post->published_at,
            'cover_image_url' => $post->cover_image_path
                ? asset('storage/'.$post->cover_image_path)
                : null,
            'author' => $post->author?->only(['id', 'name', 'email']),
            'tags' => $post->tags->map(fn (Tag $tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
                'slug' => $tag->slug,
            ]),
        ];
    }
}


