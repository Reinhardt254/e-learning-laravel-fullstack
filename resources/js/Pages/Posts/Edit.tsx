import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

type Tag = { id: number; name: string; slug: string };
type Post = {
    id: number;
    title: string;
    slug: string;
    excerpt?: string | null;
    body: string;
    status: 'draft' | 'published';
    published_at?: string | null;
    cover_image_url?: string | null;
    tags: Tag[];
};

type PageProps = {
    post: Post;
    tags: Tag[];
};

export default function Edit() {
    const { post, tags } = usePage().props as unknown as PageProps;

    const { data, setData, put, processing, errors } = useForm<{
        title: string;
        slug: string;
        excerpt: string;
        body: string;
        status: 'draft' | 'published';
        published_at: string;
        tags: number[];
        cover: File | null;
    }>({
        title: post.title,
        slug: post.slug ?? '',
        excerpt: post.excerpt ?? '',
        body: post.body,
        status: post.status,
        published_at: post.published_at ? post.published_at.slice(0, 16) : '',
        tags: post.tags.map((t) => t.id),
        cover: null,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('posts.update', post.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Edit ${post.title}`} />
            <div className="py-6">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-2xl font-bold">Edit Post</h1>
                    <div className="flex gap-2 items-center text-sm">
                        <a
                            href={route('posts.show', post.slug)}
                            className="text-indigo-600 hover:underline"
                        >
                            View
                        </a>
                    </div>
                </div>
                <form
                    onSubmit={submit}
                    className="p-4 space-y-4 bg-white rounded border border-gray-200 shadow"
                >
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Title
                        </label>
                        <input
                            className="px-3 py-2 mt-1 w-full rounded border"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            required
                        />
                        {errors.title && (
                            <p className="text-sm text-red-600">
                                {errors.title}
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Slug (optional)
                        </label>
                        <input
                            className="px-3 py-2 mt-1 w-full rounded border"
                            value={data.slug}
                            onChange={(e) => setData('slug', e.target.value)}
                        />
                        {errors.slug && (
                            <p className="text-sm text-red-600">
                                {errors.slug}
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Excerpt
                        </label>
                        <textarea
                            className="px-3 py-2 mt-1 w-full rounded border"
                            value={data.excerpt}
                            onChange={(e) => setData('excerpt', e.target.value)}
                            rows={2}
                        />
                        {errors.excerpt && (
                            <p className="text-sm text-red-600">
                                {errors.excerpt}
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Body
                        </label>
                        <textarea
                            className="px-3 py-2 mt-1 w-full rounded border"
                            value={data.body}
                            onChange={(e) => setData('body', e.target.value)}
                            rows={6}
                            required
                        />
                        {errors.body && (
                            <p className="text-sm text-red-600">
                                {errors.body}
                            </p>
                        )}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Status
                            </label>
                            <select
                                className="px-3 py-2 mt-1 w-full rounded border"
                                value={data.status}
                                onChange={(e) =>
                                    setData(
                                        'status',
                                        e.target.value as 'draft' | 'published',
                                    )
                                }
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                            {errors.status && (
                                <p className="text-sm text-red-600">
                                    {errors.status}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Published at (optional)
                            </label>
                            <input
                                type="datetime-local"
                                className="px-3 py-2 mt-1 w-full rounded border"
                                value={data.published_at}
                                onChange={(e) =>
                                    setData('published_at', e.target.value)
                                }
                            />
                            {errors.published_at && (
                                <p className="text-sm text-red-600">
                                    {errors.published_at}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Cover image
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                className="mt-1 w-full text-sm"
                                onChange={(e) =>
                                    setData(
                                        'cover',
                                        e.target.files?.[0] || null,
                                    )
                                }
                            />
                            {post.cover_image_url && (
                                <img
                                    src={post.cover_image_url}
                                    alt={post.title}
                                    className="object-cover mt-2 w-20 h-20 rounded"
                                />
                            )}
                            {errors.cover && (
                                <p className="text-sm text-red-600">
                                    {errors.cover}
                                </p>
                            )}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Tags
                        </label>
                        <div className="flex flex-wrap gap-3 mt-2">
                            {tags.map((tag) => {
                                const checked = data.tags.includes(tag.id);
                                return (
                                    <label
                                        key={tag.id}
                                        className="flex gap-2 items-center text-sm"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setData('tags', [
                                                        ...data.tags,
                                                        tag.id,
                                                    ]);
                                                } else {
                                                    setData(
                                                        'tags',
                                                        data.tags.filter(
                                                            (id) =>
                                                                id !== tag.id,
                                                        ),
                                                    );
                                                }
                                            }}
                                        />
                                        {tag.name}
                                    </label>
                                );
                            })}
                        </div>
                        {errors.tags && (
                            <p className="text-sm text-red-600">
                                {errors.tags}
                            </p>
                        )}
                    </div>
                    <div className="flex gap-2 justify-end">
                        <a
                            href={route('posts.index')}
                            className="px-4 py-2 text-sm rounded border border-gray-300"
                        >
                            Cancel
                        </a>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded hover:bg-indigo-700 disabled:opacity-50"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
