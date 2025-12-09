import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

type Tag = { id: number; name: string; slug: string };
type Post = {
    id: number;
    title: string;
    slug: string;
    excerpt?: string | null;
    status: 'draft' | 'published';
    published_at?: string | null;
    cover_image_url?: string | null;
    tags: Tag[];
};

type Paginated<T> = {
    data: T[];
    links?: { url: string | null; label: string; active: boolean }[];
};

type PageProps = {
    auth: { user?: { name: string } | null };
    posts: Paginated<Post>;
    tags: Tag[];
    filters: { search?: string; status?: string; tag?: number | null };
};

export default function Index() {
    const { auth, posts, tags, filters } = usePage().props as unknown as PageProps;
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [tag, setTag] = useState<number | ''>(filters.tag ?? '');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            route('posts.index'),
            {
                search: search || undefined,
                status: status || undefined,
                tag: tag || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const content = (
        <div className="py-6">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Blog</h1>
                {auth.user && (
                    <Link
                        href={route('posts.create')}
                        className="px-3 py-2 text-sm font-semibold text-white bg-indigo-600 rounded shadow hover:bg-indigo-700"
                    >
                        New Post
                    </Link>
                )}
            </div>

            <form
                onSubmit={submit}
                className="grid gap-3 p-4 mb-4 bg-white rounded border border-gray-200 sm:grid-cols-4"
            >
                <input
                    type="text"
                    className="px-3 py-2 text-sm rounded border"
                    placeholder="Search title/body"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select
                    className="px-3 py-2 text-sm rounded border"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="">Any status</option>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                </select>
                <select
                    className="px-3 py-2 text-sm rounded border"
                    value={tag}
                    onChange={(e) => setTag(e.target.value ? Number(e.target.value) : '')}
                >
                    <option value="">Any tag</option>
                    {tags.map((t) => (
                        <option key={t.id} value={t.id}>
                            {t.name}
                        </option>
                    ))}
                </select>
                <button
                    type="submit"
                    className="px-3 py-2 text-sm font-semibold text-white bg-gray-900 rounded shadow hover:bg-gray-800"
                >
                    Filter
                </button>
            </form>

            <div className="space-y-3">
                {posts.data.length === 0 && (
                    <div className="p-4 text-sm text-gray-600 bg-white rounded border border-gray-200">
                        No posts found.
                    </div>
                )}
                {posts.data.map((post) => (
                    <div key={post.id} className="p-4 bg-white rounded border border-gray-200 shadow-sm">
                        <div className="flex justify-between items-start">
                            <div>
                                <Link
                                    href={route('posts.show', post.slug)}
                                    className="text-lg font-semibold text-indigo-700 hover:underline"
                                >
                                    {post.title}
                                </Link>
                                <div className="text-sm text-gray-500">
                                    {post.status.toUpperCase()}
                                    {post.published_at ? ` • ${new Date(post.published_at).toLocaleDateString()}` : ''}
                                </div>
                            </div>
                            {post.cover_image_url && (
                                <img
                                    src={post.cover_image_url}
                                    alt={post.title}
                                    className="object-cover w-16 h-16 rounded"
                                />
                            )}
                        </div>
                        {post.excerpt && <p className="mt-2 text-sm text-gray-700">{post.excerpt}</p>}
                        {post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2 text-xs text-gray-600">
                                {post.tags.map((t) => (
                                    <span key={t.id} className="px-2 py-1 bg-gray-100 rounded-full">
                                        {t.name}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );

    if (auth.user) {
        return (
            <AuthenticatedLayout>
                <Head title="Posts" />
                {content}
            </AuthenticatedLayout>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <Head title="Posts" />
            <div className="px-4 py-6 mx-auto max-w-5xl">{content}</div>
        </div>
    );
}
