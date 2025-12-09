<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $query = Post::query()
            ->with(['tags', 'author'])
            ->when($request->string('search'), function ($q, $search) {
                $q->where(function ($inner) use ($search) {
                    $inner->where('title', 'like', "%{$search}%")
                        ->orWhere('body', 'like', "%{$search}%");
                });
            })
            ->when($request->string('status'), function ($q, $status) {
                $q->where('status', $status);
            })
            ->when($request->integer('tag'), function ($q, $tagId) {
                $q->whereHas('tags', fn ($t) => $t->where('tags.id', $tagId));
            })
            ->latest('published_at')
            ->latest();

        $posts = $query->paginate(10)->withQueryString();
        $tags = Tag::orderBy('name')->get(['id', 'name', 'slug']);

        return Inertia::render('Posts/Index', [
            'filters' => $request->only(['search', 'status', 'tag']),
            'posts' => $posts->through(fn (Post $post) => $this->transformPost($post)),
            'tags' => $tags,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Posts/Create', [
            'tags' => Tag::orderBy('name')->get(['id', 'name', 'slug']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePostRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $post = new Post();
        $this->fillPost($post, $data);
        $post->author_id = Auth::id() ?? $post->author_id;
        $post->save();

        $post->tags()->sync($data['tags'] ?? []);

        return redirect()->route('posts.edit', $post)->with('success', 'Post created.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Post $post): Response
    {
        $post->load(['tags', 'author']);

        return Inertia::render('Posts/Show', [
            'post' => $this->transformPost($post),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Post $post): Response
    {
        $post->load('tags');

        return Inertia::render('Posts/Edit', [
            'post' => $this->transformPost($post),
            'tags' => Tag::orderBy('name')->get(['id', 'name', 'slug']),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePostRequest $request, Post $post): RedirectResponse
    {
        $data = $request->validated();

        $this->fillPost($post, $data);
        $post->save();
        $post->tags()->sync($data['tags'] ?? []);

        return redirect()->route('posts.edit', $post)->with('success', 'Post updated.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Post $post): RedirectResponse
    {
        $post->delete();

        return redirect()->route('posts.index')->with('success', 'Post deleted.');
    }

    /**
     * Fill post model with validated data and handle slug/cover/published_at defaults.
     */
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

    /**
     * Transform a post model for Inertia/JSON consumption.
     */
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
                ? Storage::disk('public')->path($post->cover_image_path)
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
