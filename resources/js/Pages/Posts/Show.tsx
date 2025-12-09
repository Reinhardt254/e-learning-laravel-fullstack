import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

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
    author?: { id: number; name: string; email: string } | null;
};

type PageProps = {
    auth: { user?: { name: string } | null };
    post: Post;
};

export default function Show() {
    const { post, auth } = usePage().props as unknown as PageProps;

    const bodyParagraphs = post.body.split('\n').filter(Boolean);

    const content = (
        <div className="py-6">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-3xl font-bold">{post.title}</h1>
                {auth.user && (
                    <Link
                        href={route('posts.edit', post.id)}
                        className="px-3 py-2 text-sm font-semibold text-white bg-indigo-600 rounded hover:bg-indigo-700"
                    >
                        Edit
                    </Link>
                )}
            </div>
            <div className="text-sm text-gray-600">
                {post.status.toUpperCase()}
                {post.published_at ? ` • ${new Date(post.published_at).toLocaleDateString()}` : ''}
                {post.author ? ` • ${post.author.name}` : ''}
            </div>
            {post.cover_image_url && (
                <img src={post.cover_image_url} alt={post.title} className="object-cover mt-4 w-full h-64 rounded" />
            )}
            {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3 text-xs text-gray-600">
                    {post.tags.map((t) => (
                        <span key={t.id} className="px-2 py-1 bg-gray-100 rounded-full">
                            {t.name}
                        </span>
                    ))}
                </div>
            )}
            <div className="mt-6 space-y-4 text-gray-800">
                {bodyParagraphs.map((para, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                        {para}
                    </p>
                ))}
            </div>
        </div>
    );

    if (auth.user) {
        return (
            <AuthenticatedLayout>
                <Head title={post.title} />
                {content}
            </AuthenticatedLayout>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <Head title={post.title} />
            <div className="px-4 py-6 mx-auto max-w-3xl">{content}</div>
        </div>
    );
}
